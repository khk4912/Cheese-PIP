import { getStreamInfo } from '@/utils/stream_info'
import type { RecordResult } from './types'
import type { Recorder, RecorderOptions } from './recorder'

export class MediaRecorderSession implements Recorder {
  private readonly video: HTMLVideoElement
  private recordSession?: {
    recorder: MediaRecorder
    result: Promise<RecordResult>
  }

  constructor({ video }: RecorderOptions) {
    this.video = video
  }

  start() {
    const stream = this.video.captureStream?.() ?? this.video.mozCaptureStream?.()
    if (!stream) {
      throw new DOMException(
        'This browser does not support MediaRecorder API.',
        'NotSupportedError'
      )
    }

    const recorder = new MediaRecorder(stream)
    const chunks: Blob[] = []

    const startedAt = performance.now()

    recorder.ondataavailable = ({ data }) => {
      if (data.size) chunks.push(data)
    }
    recorder.start()

    const resultPromise = new Promise<RecordResult>((resolve, reject) => {
      recorder.ondataavailable = ({ data }) => {
        if (data.size) chunks.push(data)
      }
      recorder.onerror = reject
      recorder.onstop = () => {
        resolve({
          blob: new Blob(chunks, { type: 'video/webm' }),
          streamInfo: getStreamInfo(this.video.ownerDocument),
          startedAt,
          endedAt: performance.now(),
        })
      }
    })
    this.recordSession = { recorder, result: resultPromise }
  }

  async stop() {
    if (!this.recordSession) {
      throw new Error('Recording has not been started.')
    }

    const { recorder, result } = this.recordSession

    try {
      if (recorder.state !== 'inactive') recorder.stop()
      return await result
    } finally {
      this.recordSession = undefined
    }
  }
}
