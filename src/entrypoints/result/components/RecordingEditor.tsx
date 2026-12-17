import { useState, useId } from 'react'
import { Download } from 'lucide-react'
import type { EditJob } from '@/types/conversion'
import { ResultButton } from './ResultButton'
import { ResultDialog } from './ResultDialog'
import { RecordingPreview } from './RecordingPreview'
import './RecordingEditor.css'

interface EditorProps {
  mode: EditJob['mode']
  duration: number
  url: string
  error: string
  onClose: () => void
  onSubmit: (job: EditJob) => void
}

export function RecordingEditor({ mode, duration, url, error, onClose, onSubmit }: EditorProps) {
  const titleId = useId()

  const [start, setStart] = useState('0')
  const [end, setEnd] = useState<string>()
  const [interval, setIntervalSeconds] = useState('')

  const trim = mode === 'trim'

  const from = Number(start)
  const to = Number(end ?? duration)
  const seconds = Number(interval)

  const valid = trim
    ? start !== '' && from >= 0 && from < to && to <= duration
    : Number.isInteger(seconds) && seconds >= 1 && seconds < duration
  const count = valid && !trim ? Math.ceil(duration / seconds) : 0

  function description() {
    if (!duration) return null
    if (trim) return valid ? null : '시작과 종료 시간을 확인해 주세요.'

    if (duration <= 1) return '1초보다 긴 영상부터 분할할 수 있어요.'
    if (!valid) return '영상 길이보다 짧은 정수로 입력해 주세요.'

    return `파일 ${count}개가 생성돼요. (여러 파일 다운로드를 허용해주세요)`
  }

  const hint = description()

  function timeField(label: string, value: string, setValue: (value: string) => void) {
    return (
      <label className="editor-field">
        {label} (초)
        <input
          type="number"
          min="0"
          max={duration}
          step="0.001"
          required
          disabled={!duration}
          placeholder="—"
          value={value}
          onChange={event => setValue(event.target.value)}
        />
      </label>
    )
  }

  return (
    <ResultDialog
      className={trim ? 'recording-editor editor-trim' : 'recording-editor'}
      titleId={titleId}
      onCancel={onClose}
    >
      <form
        onSubmit={event => {
          event.preventDefault()
          if (valid)
            onSubmit(
              trim
                ? { mode: 'trim', start: from, end: to, cuts: [] }
                : {
                    mode: 'split',
                    start: 0,
                    end: duration,
                    cuts: Array.from({ length: count - 1 }, (_, index) => (index + 1) * seconds),
                  }
            )
        }}
      >
        <header>
          <h2 id={titleId}>{trim ? '자르고 다운로드' : '분할 다운로드'}</h2>
          <span>{duration ? `전체 ${duration.toFixed(2)}초` : !error && '길이 확인 중'}</span>
        </header>
        {trim && <RecordingPreview url={url} title="자르기 미리보기" />}
        {trim ? (
          <div className="editor-range">
            {timeField('시작', start, setStart)}
            {timeField('종료', end ?? (duration ? String(duration) : ''), setEnd)}
          </div>
        ) : (
          <label>
            분할 간격 (초)
            <input
              type="number"
              required
              min="1"
              disabled={!duration}
              max={Math.ceil(duration) - 1}
              step="1"
              placeholder="예) 60"
              value={interval}
              onChange={event => setIntervalSeconds(event.target.value)}
            />
          </label>
        )}
        <div className="editor-status">
          {error ? <p role="alert">{error}</p> : <output>{hint}</output>}
        </div>
        <footer>
          <ResultButton onClick={onClose}>취소</ResultButton>
          <ResultButton icon={<Download />} variant="primary" type="submit" disabled={!valid}>
            다운로드
          </ResultButton>
        </footer>
      </form>
    </ResultDialog>
  )
}
