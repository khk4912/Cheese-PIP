import type { RecordResult } from './types'

export interface RecorderOptions {
  video: HTMLVideoElement
  frameRate: number
  onEnded: () => void
}

export interface Recorder {
  start(): Promise<void>
  stop(): Promise<RecordResult>
}
