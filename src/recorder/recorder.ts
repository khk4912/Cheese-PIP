import type { RecordResult } from './types'

export interface RecorderOptions {
  video: HTMLVideoElement
  fastRec: boolean
  frameRate?: number
}

export interface Recorder {
  start(): void
  stop(): Promise<RecordResult>
}
