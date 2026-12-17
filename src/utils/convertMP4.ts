import {
  BlobSource,
  BufferTarget,
  Conversion,
  Input,
  MP4,
  Mp4OutputFormat,
  Output,
  WEBM,
} from 'mediabunny'
import type { EditJob } from '@/types/conversion'

export type MP4Mode = 'copy' | 'compatible'
type Progress = (progress: number) => void

export function openRecording(blob: Blob) {
  return new Input({ source: new BlobSource(blob), formats: [WEBM, MP4] })
}

export async function recordingBounds(input: Input) {
  const video = await input.getPrimaryVideoTrack()
  if (!video) throw new Error('Missing video track')
  const offset = Math.max(0, await video.getFirstTimestamp())
  const duration = Math.round(((await video.computeDuration()) - offset) * 1000) / 1000
  if (!Number.isFinite(duration) || duration <= 0) throw new Error('Invalid video duration')
  return { offset, duration }
}

export async function convertMp4(
  input: Input,
  mode: MP4Mode | 'edit',
  onProgress: Progress,
  trim?: { start: number; end: number }
) {
  const target = new BufferTarget()
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: false }), target })
  const conversion = await Conversion.init({
    input,
    output,
    trim,
    ...(mode === 'edit' && { copy: false as const }),
    ...(mode === 'copy' && { copy: { mode: 'forced' as const, shiftTolerance: Infinity } }),
    ...(mode === 'compatible' && { video: { codec: 'avc' }, audio: { codec: 'aac' } }),
  })

  if (
    !conversion.isValid ||
    conversion.discardedTracks.length ||
    !conversion.utilizedTracks.some(track => track.isVideoTrack())
  ) {
    throw new Error('Cannot preserve all recording tracks')
  }

  conversion.onProgress = onProgress
  await conversion.execute()
  if (!target.buffer?.byteLength) throw new Error('Empty MP4 output')
  return new Blob([target.buffer], { type: 'video/mp4' })
}

export async function editRecording(
  input: Input,
  job: EditJob,
  onProgress: Progress,
  save: (blob: Blob, suffix: string) => void
) {
  const { offset, duration } = await recordingBounds(input)
  if (job.mode === 'trim') {
    const { start, end } = job
    if (!(start >= 0 && start < end && end <= duration)) throw new Error('Invalid trim range')
    const blob = await convertMp4(input, 'edit', onProgress, {
      start: offset + start,
      end: offset + end,
    })
    save(blob, `_trim_${start}-${end}.mp4`)
    return
  }

  const { interval } = job
  if (!(interval >= 1 && interval < duration)) throw new Error('Invalid interval')
  const count = Math.ceil(duration / interval)
  for (let i = 0; i < count; i++) {
    const start = i * interval
    const end = Math.min(start + interval, duration)
    const blob = await convertMp4(
      input,
      'edit',
      value => onProgress((start + value * (end - start)) / duration),
      { start: offset + start, end: offset + end }
    )
    save(blob, `_${i}.mp4`)
  }
}
