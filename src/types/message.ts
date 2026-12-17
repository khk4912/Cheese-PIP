export type RecordingMessage = { type: 'recording:open'; id: string; probe: Blob }

export const recordingPortName = 'recording:result'
