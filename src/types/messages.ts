export type SinkInit = { type: 'init'; id: string }

export type SinkRequest = { type: 'write'; data: ArrayBuffer } | { type: 'close' }

export type SinkResponse =
  | { type: 'ready' }
  | { type: 'closed'; size: number }
  | { type: 'error'; message: string }

export type SinkMessage = SinkInit | SinkRequest | SinkResponse
