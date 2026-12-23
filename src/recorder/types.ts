import type { StreamInfo } from '@/types/record'

export interface RecordResult {
  startedAt: number
  endedAt: number
  blob: Blob
  streamInfo: StreamInfo
}
