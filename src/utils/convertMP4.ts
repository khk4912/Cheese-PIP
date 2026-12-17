import {
  BlobSource,
  type CropRectangle,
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
  trim?: { start: number; end: number },
  crop?: CropRectangle,
  muted = false
) {
  const target = new BufferTarget()
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: false }), target })
  const conversion = await Conversion.init({
    input,
    output,
    trim,
    ...(mode === 'edit' && { copy: false as const, video: { crop }, audio: { discard: muted } }),
    ...(mode === 'copy' && { copy: { mode: 'forced' as const, shiftTolerance: Infinity } }),
    ...(mode === 'compatible' && { video: { codec: 'avc' }, audio: { codec: 'aac' } }),
  })

  if (
    !conversion.isValid ||
    conversion.discardedTracks.some(
      ({ track, reason }) => !(muted && track.isAudioTrack() && reason === 'discarded_by_user')
    ) ||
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
  const { start, end, crop, cuts } = job
  const boundaries = [start, ...cuts, end]
  if (
    !(start >= 0 && end <= duration) ||
    boundaries.some((t, i) => !Number.isFinite(t) || (i > 0 && t <= boundaries[i - 1]!))
  ) {
    throw new Error('Invalid edit range')
  }

  const range =
    start === 0 && end === duration && (crop || cuts.length) ? '' : `_trim_${start}-${end}`
  const suffix = (job.muted ? '_muted' : '') + (crop ? '_crop' : '') + range
  for (let i = 0; i < boundaries.length - 1; i++) {
    const from = boundaries[i]!
    const to = boundaries[i + 1]!
    const blob = await convertMp4(
      input,
      'edit',
      value => onProgress((from - start + value * (to - from)) / (end - start)),
      { start: offset + from, end: offset + to },
      crop,
      job.muted
    )
    save(blob, `${suffix}${cuts.length ? '_' + i : ''}.mp4`)
  }
}
