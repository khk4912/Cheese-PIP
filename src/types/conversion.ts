import type { CropRectangle } from 'mediabunny'
import type { MP4Mode } from '@/utils/convertMP4'

export type ConversionMode = MP4Mode | 'gif' | 'webp'
export interface EditJob {
  mode: 'trim' | 'split'
  start: number
  end: number
  muted?: boolean
  crop?: CropRectangle
  cuts: number[]
}
export type ConversionJob =
  | { mode: ConversionMode }
  | { mode: 'duration'; thumbnails: boolean }
  | EditJob
export type ConversionRequest = ConversionJob & { blob: Blob }

export type ConversionResponse =
  | { type: 'thumbnails'; blob: Blob }
  | { type: 'duration'; seconds: number }
  | { type: 'progress'; percent: number }
  | { type: 'file'; blob: Blob; suffix: string }
  | { type: 'complete' }
  | { type: 'error' }
