import { getStreamInfo } from '@/utils/stream_info'
import type { RecordResult } from './types'
import type { Recorder, RecorderOptions } from './base'

export class MediaRecorderSession implements Recorder {
  private readonly video: HTMLVideoElement
  private readonly frameRate: number
  private readonly onEnded: () => void

  private recordSession?: Promise<{
    recorder: MediaRecorder
    result: Promise<RecordResult>
  }>

  constructor({ video, frameRate, onEnded }: RecorderOptions) {
    this.video = video
    this.frameRate = frameRate
    this.onEnded = onEnded
  }

  async start() {
    if (this.recordSession) throw new Error('Recording has already been started.')

    this.recordSession = this.createSession()

    try {
      await this.recordSession
    } catch (error) {
      this.recordSession = undefined
      throw error
    }
  }

  private async createSession() {
    const source = this.video.srcObject
    const stream =
      source && 'getVideoTracks' in source
        ? source.clone()
        : (this.video.captureStream?.() ?? this.video.mozCaptureStream?.())

    if (!stream) {
      throw new DOMException(
        'This browser does not support MediaRecorder API.',
        'NotSupportedError'
      )
    }

    const releaseTracks = () => stream.getTracks().forEach(track => track.stop())

    try {
      const streamInfo = getStreamInfo(this.video.ownerDocument)
      await stream.getVideoTracks()[0]?.applyConstraints({
        frameRate: { max: this.frameRate },
      })

      const recorder = new MediaRecorder(stream)
      const chunks: Blob[] = []
      const startedAt = performance.now()

      const result = new Promise<RecordResult>((resolve, reject) => {
        recorder.ondataavailable = ({ data }) => {
          if (data.size) chunks.push(data)
        }
        recorder.onerror = event => console.error(event)
        recorder.onstop = () => {
          releaseTracks()

          if (chunks.length) {
            resolve({
              blob: new Blob(chunks, { type: 'video/webm' }),
              streamInfo,
              startedAt,
              endedAt: performance.now(),
            })
          } else {
            reject(new Error('No data was recorded.'))
          }

          this.onEnded()
        }
      })

      recorder.start()
      return { recorder, result }
    } catch (error) {
      releaseTracks()
      throw error
    }
  }

  async stop() {
    if (!this.recordSession) throw new Error('Recording has not been started.')

    try {
      const { recorder, result } = await this.recordSession
      if (recorder.state !== 'inactive') recorder.stop()

      return await result
    } finally {
      this.recordSession = undefined
    }
  }
}
