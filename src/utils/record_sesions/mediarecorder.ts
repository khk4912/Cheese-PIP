import type {
  RecordingSession,
  RecordingResult,
  RecordingStatus,
  RecordingOptions,
} from '@/types/record_session'

function getRecordingMimeType(preferMP4: boolean) {
  const mp4 = 'video/mp4;codecs=avc1,mp4a.40.2'
  if (preferMP4 && MediaRecorder.isTypeSupported(mp4)) return mp4

  const webm = 'video/webm;codecs=vp9'
  return MediaRecorder.isTypeSupported(webm) ? webm : 'video/webm'
}

export class MediaRecorderSession implements RecordingSession {
  #video: HTMLVideoElement
  #options: RecordingOptions

  #mediaRecorder?: MediaRecorder
  #recordingPromise?: Promise<RecordingResult | Error>

  status: RecordingStatus = 'idle'

  constructor(video: HTMLVideoElement, options: RecordingOptions) {
    this.#video = video
    this.#options = options
  }

  async start(): Promise<void> {
    if (this.status !== 'idle') {
      throw new Error(`Cannot start recording session when status is ${this.status}`)
    }

    this.status = 'starting'
    let stream: MediaStream | undefined

    try {
      stream = this.#video.captureStream()
      const recorder = new MediaRecorder(stream, {
        mimeType: getRecordingMimeType(this.#options.preferMP4),
        videoBitsPerSecond: this.#options.videoBitsPerSecond,
      })

      const startedAt = Date.now()
      recorder.start()

      this.#mediaRecorder = recorder
      this.#recordingPromise = this.#waitForResult(recorder, startedAt)

      this.status = 'recording'
    } catch (error) {
      stream?.getTracks().forEach(track => track.stop())
      this.status = 'failed'
      throw error
    }
  }

  #waitForResult(recorder: MediaRecorder, startedAt: number): Promise<RecordingResult | Error> {
    return new Promise(resolve => {
      let blob: Blob | undefined

      const cleanup = () => {
        recorder.ondataavailable = null
        recorder.onstop = null
        recorder.onerror = null

        recorder.stream.getTracks().forEach(track => track.stop())
      }

      recorder.ondataavailable = event => {
        if (event.data.size > 0) blob = event.data
      }

      recorder.onerror = event => {
        cleanup()
        this.status = 'failed'
        resolve(
          'error' in event && event.error instanceof Error
            ? event.error
            : new Error('Recording failed')
        )
      }

      recorder.onstop = () => {
        cleanup()
        if (!blob) {
          this.status = 'failed'
          resolve(new Error('No recording data'))
          return
        }

        const { streamInfo } = this.#options
        const extension = (blob.type || recorder.mimeType).startsWith('video/mp4') ? 'mp4' : 'webm'

        this.status = 'stopped'
        resolve({
          blob,
          streamInfo,
          durationMs: Date.now() - startedAt,
          fileName: `${streamInfo.streamerName}_${startedAt}.${extension}`,
        })
      }
    })
  }

  #requestStop() {
    const recorder = this.#mediaRecorder
    if (!recorder || this.status !== 'recording') return

    this.status = 'stopping'
    if (recorder.state !== 'inactive') recorder.stop()
  }

  async stop(): Promise<RecordingResult> {
    if (!this.#recordingPromise) throw new Error('Recording has not started')

    this.#requestStop()
    const result = await this.#recordingPromise

    if (result instanceof Error) throw result
    return result
  }

  async dispose(): Promise<void> {
    if (!this.#recordingPromise) return
    this.#requestStop()

    await this.#recordingPromise

    this.#mediaRecorder = undefined
    this.#recordingPromise = undefined
  }

  get mediaRecorder() {
    return this.#mediaRecorder
  }
}
