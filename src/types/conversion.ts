export type EditJob =
  | { mode: 'trim'; start: number; end: number }
  | { mode: 'split'; interval: number }
export type ConversionJob = { mode: 'duration' } | EditJob
export type ConversionRequest = ConversionJob & { blob: Blob }

export type ConversionResponse =
  | { type: 'duration'; seconds: number }
  | { type: 'progress'; percent: number }
  | { type: 'file'; blob: Blob; suffix: string }
  | { type: 'complete' }
  | { type: 'error' }
