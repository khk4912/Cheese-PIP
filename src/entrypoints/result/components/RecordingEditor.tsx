import { useId, type FormEvent } from 'react'
import type { EditJob } from '@/types/conversion'
import { useRange } from '../editor/useRange'
import { DownloadButton, ResultButton } from './ResultButton'
import { ResultDialog } from './ResultDialog'
import { RecordingPreview } from './RecordingPreview'
import './RecordingEditor.css'

export interface EditorProps {
  duration: number
  url: string
  error: string
  onClose: () => void
  onSubmit: (job: EditJob) => void
}

type Props = EditorProps & { mode: EditJob['mode'] }

export function RecordingEditor({ mode, duration, url, error, onClose, onSubmit }: Props) {
  const titleId = useId()
  const trim = mode === 'trim'
  const className = trim ? 'recording-editor editor-trim' : 'recording-editor'

  const { from, to, valid, intervalInput, times, cutCount, createCuts } = useRange(duration, {
    split: !trim,
    quick: true,
  })
  const ready = trim ? valid : cutCount > 0

  function description() {
    if (!duration) return null
    if (trim) return valid ? null : '시작과 종료 시간을 확인해 주세요.'

    if (duration <= 1) return '1초보다 긴 영상부터 분할할 수 있어요.'
    if (!ready) return '영상 길이보다 짧은 정수로 입력해 주세요.'

    return `파일 ${cutCount + 1}개가 생성돼요. (여러 파일 다운로드를 허용해주세요)`
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (ready) onSubmit({ mode, start: from, end: to, cuts: createCuts() })
  }

  return (
    <ResultDialog className={className} titleId={titleId} onCancel={onClose}>
      <form onSubmit={submit}>
        <header>
          <h2 id={titleId}>{trim ? '자르고 다운로드' : '분할 다운로드'}</h2>
          <span>{duration ? `전체 ${duration.toFixed(2)}초` : !error && '길이 확인 중'}</span>
        </header>
        {trim ? (
          <>
            <RecordingPreview url={url} title="자르기 미리보기" />
            <div className="editor-range">{times}</div>
          </>
        ) : (
          <label>분할 간격 (초){intervalInput}</label>
        )}
        <div className="editor-status">
          {error ? <p role="alert">{error}</p> : <output>{description()}</output>}
        </div>
        <footer>
          <ResultButton onClick={onClose}>취소</ResultButton>
          <DownloadButton disabled={!ready} />
        </footer>
      </form>
    </ResultDialog>
  )
}
