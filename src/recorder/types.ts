export interface StreamInfo {
  streamerName: string
  streamTitle: string
}

export interface RecordResult {
  id: string
  startedAt: number
  endedAt: number
  streamInfo: StreamInfo
}
