import type { StreamInfo } from './record_info'

export type RecordingStatus = 'idle' | 'starting' | 'recording' | 'stopping' | 'stopped' | 'failed'

export type RecordingEvent =
  | { type: 'status'; status: Exclude<RecordingStatus, 'failed'> }
  | { type: 'status'; status: 'failed'; error: Error }

export interface RecordingOptions {
  streamInfo: StreamInfo
  videoBitsPerSecond: number
  preferMP4: boolean
  highFPS: boolean
}

export interface RecordingResult {
  blob: Blob
  fileName: string
  streamInfo: StreamInfo
  durationMs: number
}

export interface RecordingSession {
  readonly status: RecordingStatus
  readonly finished: Promise<RecordingResult>
  start(): Promise<void>
  stop(): Promise<void>
  dispose(): Promise<void>
}
