import { useEffect, useState } from 'react'
import type { ConversionJob, ConversionRequest, ConversionResponse } from '@/types/conversion'
import type { RecordingResult } from '@/types/record_session'
import { downloadBlob } from '@/utils/download'

export const formats = {
  copy: 'MP4',
  compatible: 'MP4 (호환성)',
  gif: 'GIF',
  webp: 'WebP',
  trim: '자르기',
  split: '분할',
} as const

export function useConversion({ blob, fileName }: RecordingResult) {
  const [job, setJob] = useState<ConversionJob | null>(null)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)

  const [strip, setStrip] = useState('')
  useEffect(
    () => () => {
      if (strip) URL.revokeObjectURL(strip)
    },
    [strip]
  )
  const [error, setError] = useState('')

  useEffect(() => {
    if (!job) return
    const { mode } = job
    const fail = () => {
      if (mode === 'duration') setError('영상 길이를 확인할 수 없어요.')
      else if (mode === 'copy')
        setError('MP4 변환에 실패했어요. MP4 (호환성)로 다시 시도해 주세요.')
      else setError(`${formats[mode]} 작업에 실패했어요. 원본을 다운로드해 주세요.`)
      setJob(null)
    }

    let worker: Worker | undefined
    try {
      worker = new Worker(browser.runtime.getURL('/convert.js'))
      worker.onerror = fail
      worker.onmessageerror = fail
      worker.onmessage = ({ data }: MessageEvent<ConversionResponse>) => {
        switch (data.type) {
          case 'thumbnails':
            setStrip(URL.createObjectURL(data.blob))
            break
          case 'duration':
            setDuration(data.seconds)
            break
          case 'progress':
            setProgress(data.percent)
            break
          case 'file':
            downloadBlob(data.blob, fileName.replace(/\.(webm|mp4)$/i, '') + data.suffix)
            break
          case 'complete':
            setJob(null)
            break
          case 'error':
            fail()
        }
      }
      worker.postMessage({ blob, ...job } satisfies ConversionRequest)
    } catch (cause) {
      console.error(cause)
      fail()
    }

    return () => worker?.terminate()
  }, [blob, fileName, job])

  function convert(next: ConversionJob | null) {
    setError('')
    setProgress(0)
    setJob(next)
  }

  return { mode: job?.mode, duration, strip, progress, error, convert }
}
