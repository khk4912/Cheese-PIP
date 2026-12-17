import { CanvasSink, type Input } from 'mediabunny'
import type { ConversionRequest, ConversionResponse } from '@/types/conversion'
import { convertAnimation } from '@/utils/convertAnimation'
import { convertMp4, editRecording, openRecording, recordingBounds } from '@/utils/convertMP4'

export default defineUnlistedScript(() => {
  const send = (message: ConversionResponse) => self.postMessage(message)
  self.onmessage = async ({ data }: MessageEvent<ConversionRequest>) => {
    let previous = 0
    const onProgress = (value: number) => {
      const percent = Math.min(99, Math.floor(value * 100))
      if (percent <= previous) return
      previous = percent
      send({ type: 'progress', percent })
    }
    try {
      const { blob, mode } = data
      const save = (blob: Blob, suffix: string) => send({ type: 'file', blob, suffix })
      if (mode === 'gif' || mode === 'webp') {
        save(await convertAnimation(blob, mode, onProgress), `.${mode}`)
      } else {
        const input = openRecording(blob)
        try {
          if (mode === 'duration') {
            const { duration, offset } = await recordingBounds(input)
            send({ type: 'duration', seconds: duration })
            if (data.thumbnails)
              try {
                const strip = await thumbnails(input, offset, duration)
                if (strip) send({ type: 'thumbnails', blob: strip })
              } catch (error) {
                console.warn(error)
              }
          } else if (mode === 'trim' || mode === 'split') {
            await editRecording(input, data, onProgress, save)
          } else {
            save(await convertMp4(input, mode, onProgress), '.mp4')
          }
        } finally {
          input.dispose()
        }
      }
      send({ type: 'complete' })
    } catch (error) {
      console.error(error)
      send({ type: 'error' })
    }
  }
})

async function thumbnails(input: Input, offset: number, duration: number) {
  const video = await input.getPrimaryVideoTrack()
  if (!video || !(await video.canDecode())) return
  const count = 10
  const strip = new OffscreenCanvas(count * 128, 72)
  const ctx = strip.getContext('2d')
  if (!ctx) return
  const sink = new CanvasSink(video, { width: 128, height: 72, fit: 'cover', poolSize: 1 })
  const times = Array.from({ length: count }, (_, i) => offset + (duration * (i + 0.5)) / count)
  let index = 0
  for await (const frame of sink.canvasesAtTimestamps(times)) {
    if (frame) ctx.drawImage(frame.canvas, index * 128, 0)
    index++
  }
  return strip.convertToBlob({ type: 'image/jpeg', quality: 0.8 })
}
