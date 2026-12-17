import { useState, useRef, useId } from 'react'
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
  const videoRef = useRef<HTMLVideoElement>(null)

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
    if (!duration) return '영상 길이 확인 중'
    if (trim)
      return valid
        ? `선택 구간 ${Number((to - from).toFixed(3))}초 · MP4`
        : '시작과 종료 시간을 확인해 주세요.'

    if (duration <= 1) return '1초보다 긴 영상부터 분할할 수 있어요.'
    if (!valid) return '영상 길이보다 짧은 정수로 입력해 주세요.'

    return `파일 ${count}개가 생성돼요. (여러 파일 다운로드를 허용해주세요)`
  }

  function timeField(label: string, value: string, setValue: (value: string) => void) {
    return (
      <div className="editor-field">
        <label>
          {label} (초)
          <input
            type="number"
            min="0"
            max={duration}
            step="0.001"
            required
            value={value}
            onChange={event => setValue(event.target.value)}
          />
        </label>

        <button
          type="button"
          aria-label={`현재 위치를 ${label} 시간으로 설정`}
          onClick={() =>
            setValue(
              String(Math.min(duration, Number((videoRef.current?.currentTime ?? 0).toFixed(3))))
            )
          }
        >
          현재 위치
        </button>
      </div>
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
              trim ? { mode: 'trim', start: from, end: to } : { mode: 'split', interval: seconds }
            )
        }}
      >
        <header>
          <h2 id={titleId}>{trim ? '자르고 다운로드' : '분할 다운로드'}</h2>
          {duration > 0 && <span>전체 {duration.toFixed(2)}초</span>}
        </header>
        {trim && <RecordingPreview videoRef={videoRef} url={url} title="자르기 미리보기" />}
        {duration > 0 &&
          (trim ? (
            <div className="editor-range">
              {timeField('시작', start, setStart)}
              {timeField('종료', end ?? String(duration), setEnd)}
            </div>
          ) : (
            <label>
              분할 간격 (초)
              <input
                type="number"
                required
                min="1"
                max={Math.ceil(duration) - 1}
                step="1"
                placeholder="예) 60"
                value={interval}
                onChange={event => setIntervalSeconds(event.target.value)}
              />
            </label>
          ))}
        {error ? <p role="alert">{error}</p> : <output>{description()}</output>}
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
