export type RecordingMessage =
  | { type: 'recording:open'; id: string; probe: Blob }
  | { type: 'recording:get'; id: string }
  | { type: 'recording:received'; id: string }
  | { type: 'recording:release'; id: string }

export interface RecordingSource {
  id: string
  tabId: number
  frameId: number
}

export const recordingSourceKey = (resultTabId: number) => `recording:source:${resultTabId}`
