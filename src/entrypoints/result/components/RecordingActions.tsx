import type { RefObject } from 'react'
import { Download } from 'lucide-react'
import type { RecordingResult } from '@/types/record_session'
import { ResultButton } from './ResultButton'
import './RecordingActions.css'

interface RecordingActionsProps {
  videoRef: RefObject<HTMLVideoElement | null>
  url: string
  result: RecordingResult
}

export function RecordingActions({ url, result }: RecordingActionsProps) {
  return (
    <div className="result-actions">
      <ResultButton icon={<Download />} href={url} download={result.fileName}>
        다운로드
      </ResultButton>
    </div>
  )
}
