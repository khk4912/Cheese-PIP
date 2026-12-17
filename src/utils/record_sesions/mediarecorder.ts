import { sanitizeFileName } from '@/utils/download'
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
  #recordingPromise?: Promise<RecordingResult>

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

  get finished(): Promise<RecordingResult> {
    if (!this.#recordingPromise) throw new Error('Recording has not started')
    return this.#recordingPromise
  }

  #waitForResult(recorder: MediaRecorder, startedAt: number): Promise<RecordingResult> {
    return new Promise((resolve, reject) => {
      const chunks: Blob[] = []
      let failure: Error | undefined
      const controller = new AbortController()
      const { signal } = controller
      const video = this.#video
      const tracks = recorder.stream.getTracks()
      const path = location.pathname
      const source = video.currentSrc
      const requestStop = () => this.#requestStop()

      video.addEventListener('ended', requestStop, { signal })
      video.addEventListener('emptied', requestStop, { signal })
      recorder.stream.addEventListener('removetrack', requestStop, { signal })
      for (const track of tracks) {
        track.addEventListener('ended', requestStop, { signal })
      }

      const timer = window.setInterval(() => {
        if (!video.isConnected || location.pathname !== path || video.currentSrc !== source) {
          requestStop()
        }
      }, 500)

      recorder.ondataavailable = event => {
        if (event.data.size > 0) chunks.push(event.data)
      }

      recorder.onerror = event => {
        this.status = 'stopping'
        failure =
          'error' in event && event.error instanceof Error
            ? event.error
            : new Error('Recording failed')
      }

      recorder.onstop = () => {
        window.clearInterval(timer)
        controller.abort()
        recorder.ondataavailable = null
        recorder.onstop = null
        recorder.onerror = null
        tracks.forEach(track => track.stop())
        this.#mediaRecorder = undefined

        if (!chunks.length) {
          this.status = 'failed'
          reject(failure ?? new Error('No recording data'))
          return
        }

        if (failure) console.warn(failure)
        const blob = new Blob(chunks, { type: chunks[0]?.type || recorder.mimeType })
        const { streamInfo } = this.#options
        const extension = (blob.type || recorder.mimeType).startsWith('video/mp4') ? 'mp4' : 'webm'

        this.status = 'stopped'
        const durationMs = Date.now() - startedAt

        resolve({
          blob,
          streamInfo,
          durationMs,
          fileName: sanitizeFileName(
            `${streamInfo.streamerName}_${(durationMs / 1000).toFixed(2)}s.${extension}`
          ),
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

  async stop(): Promise<void> {
    this.#requestStop()
  }

  async dispose(): Promise<void> {
    this.#requestStop()
    await this.#recordingPromise
  }

  get mediaRecorder() {
    return this.#mediaRecorder
  }
}
