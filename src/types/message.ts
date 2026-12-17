export type RecordingMessage =
  | { type: 'recording:open'; id: string; probe: Blob }
  | { type: 'recording:get'; id: string }
  | { type: 'recording:release'; id: string }
