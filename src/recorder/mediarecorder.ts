import { getStreamInfo } from '@/utils/stream_info'
import type { RecordResult } from './types'
import type { Recorder, RecorderOptions } from './base'
import { insertSink, type Sink } from './sink'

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
    let sink: Sink | undefined

    try {
      const streamInfo = getStreamInfo(this.video.ownerDocument)
      await stream.getVideoTracks()[0]?.applyConstraints({
        frameRate: { max: this.frameRate },
      })

      const id = crypto.randomUUID()
      const activeSink = await insertSink(id)
      sink = activeSink

      const recorder = new MediaRecorder(stream) // TODO: preferMP4 존중
      const startedAt = performance.now()
      let hasData = false

      const result = new Promise<RecordResult>((resolve, reject) => {
        recorder.ondataavailable = ({ data }) => {
          if (!data.size) return
          hasData = true
          activeSink.write(data)
        }
        recorder.onerror = event => console.error(event)
        recorder.onstop = async () => {
          const endedAt = performance.now()
          releaseTracks()
          this.onEnded()

          try {
            await activeSink.close()
            if (!hasData) throw new Error('No data was recorded.')
            resolve({ id, streamInfo, startedAt, endedAt })
          } catch (error) {
            reject(error)
          }
        }
      })

      recorder.start(1000)
      return { recorder, result }
    } catch (error) {
      releaseTracks()
      void sink?.close().catch(console.error)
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
