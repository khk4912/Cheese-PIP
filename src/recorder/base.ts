import type { RecordResult } from './types'

export interface RecorderOptions {
  video: HTMLVideoElement
  frameRate: number
}

export interface Recorder {
  start(): Promise<void>
  stop(): Promise<RecordResult>
}
