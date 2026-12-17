import { BlobSource, CanvasSink, Input, MP4, WEBM, type InputVideoTrack } from 'mediabunny'
import { applyPalette, GIFEncoder, quantize } from 'gifenc'
import { AnimatedWebP } from './animatedWebP'

type Progress = (fraction: number) => void

export async function convertAnimation(blob: Blob, format: 'gif' | 'webp', onProgress: Progress) {
  const input = new Input({ source: new BlobSource(blob), formats: [WEBM, MP4] })
  try {
    const track = await input.getPrimaryVideoTrack()
    if (!track || !(await track.canDecode())) throw new Error('Cannot decode video')

    const start = await track.getFirstTimestamp()
    const end = await track.computeDuration()
    if (!Number.isFinite(end) || end <= start) throw new Error('Invalid video duration')

    const frames = { track, start, end, onProgress }
    return await (format === 'gif' ? encodeGif(frames) : encodeWebP(frames))
  } finally {
    input.dispose()
  }
}

interface Frames {
  track: InputVideoTrack
  start: number
  end: number
  onProgress: Progress
}

async function encodeGif({ track, start, end, onProgress }: Frames) {
  const fps = 30
  const sink = new CanvasSink(track, { width: 320, poolSize: 2 })
  const gif = GIFEncoder()

  function* timestamps() {
    for (let i = 0; start + i / fps < end; i++) yield start + i / fps
  }

  let count = 0
  for await (const frame of sink.canvasesAtTimestamps(timestamps())) {
    if (!frame) continue

    const { canvas } = frame
    if (!(canvas instanceof OffscreenCanvas)) throw new Error('Expected OffscreenCanvas')

    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Cannot read video frame')

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    const palette = quantize(data, 256)
    const delay = (Math.round(((count + 1) * 100) / fps) - Math.round((count * 100) / fps)) * 10

    gif.writeFrame(applyPalette(data, palette), canvas.width, canvas.height, { palette, delay })

    count++
    onProgress(count / fps / (end - start))
  }
  if (!count) throw new Error('No GIF frames')

  gif.finish()
  return new Blob([gif.bytesView()], { type: 'image/gif' })
}

async function encodeWebP({ track, start, end, onProgress }: Frames) {
  const sink = new CanvasSink(track, { poolSize: 2 })
  const webp = new AnimatedWebP()

  for await (const { canvas, timestamp } of sink.canvases()) {
    if (!(canvas instanceof OffscreenCanvas)) throw new Error('Expected OffscreenCanvas')
    await webp.addFrame(canvas, Math.round((timestamp - start) * 1000))

    onProgress((timestamp - start) / (end - start))
  }
  return webp.finish(Math.round((end - start) * 1000))
}
