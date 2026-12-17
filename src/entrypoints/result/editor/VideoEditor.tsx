import { useId, useRef, useState } from 'react'
import {
  ArrowLeft,
  Crop,
  Download,
  RotateCcw,
  Scissors,
  Split,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import type { CropRectangle } from 'mediabunny'
import type { EditJob } from '@/types/conversion'
import { ResultButton } from '../components/ResultButton'
import { ResultDialog } from '../components/ResultDialog'
import { CropPreview } from './CropPreview'
import { Timeline } from './Timeline'
import './VideoEditor.css'

interface VideoEditorProps {
  url: string
  strip: string
  duration: number
  error: string
  onClose: () => void
  onSubmit: (job: EditJob) => void
}

const ratios = [
  [16, 9],
  [9, 16],
  [1, 1],
  [4, 3],
] as const
const even = (n: number) => Math.floor(n / 2) * 2

export function VideoEditor({ url, strip, duration, error, onClose, onSubmit }: VideoEditorProps) {
  const id = useId()
  const videoRef = useRef<HTMLVideoElement>(null)

  const [size, setSize] = useState({ width: 0, height: 0 })
  const [crop, setCrop] = useState<CropRectangle | null>(null)
  const [start, setStart] = useState('0')
  const [end, setEnd] = useState<string>()
  const [split, setSplit] = useState('none')
  const [interval, setIntervalSeconds] = useState('')
  const [markers, setMarkers] = useState<number[]>([])
  const [muted, setMuted] = useState(false)

  const from = Number(start)
  const to = Number(end ?? duration)
  const valid = start !== '' && from >= 0 && from < to && to <= duration

  const length = Number((to - from).toFixed(3))
  const seconds = Number(interval)

  const repeat = valid && Number.isInteger(seconds) && seconds >= 1 && seconds < length
  const cuts =
    split === 'manual'
      ? markers.filter(t => t > from && t < to)
      : split === 'interval' && repeat
        ? Array.from({ length: Math.ceil(length / seconds) - 1 }, (_, i) =>
            Number((from + seconds * (i + 1)).toFixed(3))
          )
        : []

  const ready = valid && (split === 'none' || cuts.length > 0)
  const current = () => Math.min(duration, Number((videoRef.current?.currentTime ?? 0).toFixed(3)))

  const dimensions = crop ?? size

  function preset(a: number, b: number) {
    const unit = even(Math.min(size.width / a, size.height / b))
    if (!unit) return
    const width = a * unit,
      height = b * unit
    setCrop({
      width,
      height,
      left: even((size.width - width) / 2),
      top: even((size.height - height) / 2),
    })
  }

  function reset() {
    setStart('0')
    setEnd(undefined)
    setCrop(null)
    setMuted(false)
    setSplit('none')
    setIntervalSeconds('')
    setMarkers([])
    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.currentTime = 0
    }
  }

  function timeField(label: string, value: string, change: (value: string) => void) {
    return (
      <div className="studio-time">
        <label>
          {label}
          <input
            type="number"
            required
            min={0}
            step={0.001}
            max={duration}
            value={value}
            onChange={event => change(event.target.value)}
          />
        </label>
      </div>
    )
  }

  function message() {
    if (!duration) return '영상 길이 확인 중'
    if (!valid) return '시작과 종료 시간을 확인해 주세요.'
    if (split === 'manual' && !cuts.length) return '재생선을 옮겨 분할점을 추가하세요.'
    if (split === 'interval' && !repeat) return '구간보다 짧은 정수로 입력하세요.'
    if (cuts.length) return `MP4 ${cuts.length + 1}개 · 여러 파일 다운로드를 허용해 주세요.`
    return null
  }

  return (
    <ResultDialog className="video-editor" titleId={id} onCancel={onClose}>
      <form
        onSubmit={event => {
          event.preventDefault()
          if (!ready) return
          videoRef.current?.pause()
          onSubmit({
            mode: cuts.length ? 'split' : 'trim',
            start: from,
            end: to,
            crop: crop ?? undefined,
            muted,
            cuts,
          })
        }}
      >
        <header className="studio-header">
          <button
            type="button"
            className="studio-back"
            onClick={onClose}
            aria-label="녹화 결과로 돌아가기"
          >
            <ArrowLeft />
          </button>
          <h2 id={id}>영상 편집</h2>
          <button type="button" className="studio-reset" aria-label="전체 초기화" onClick={reset}>
            <RotateCcw /> <span>초기화</span>
          </button>
          <ResultButton icon={<Download />} variant="primary" type="submit" disabled={!ready}>
            다운로드
          </ResultButton>
        </header>
        <div className="studio-canvas">
          <CropPreview
            url={url}
            videoRef={videoRef}
            crop={crop}
            muted={muted}
            onSize={(width, height) => setSize({ width, height })}
            onChange={setCrop}
          />
        </div>
        <aside className="studio-inspector">
          <section>
            <h3>
              <Scissors />
              구간
            </h3>
            <div className="studio-times">
              {timeField('시작', start, setStart)}
              {timeField('종료', end ?? String(duration), setEnd)}
            </div>
            {!valid && !error && <output>{message()}</output>}
          </section>
          <section>
            <h3>
              <Crop />
              크롭{' '}
              <small>
                {dimensions.width} × {dimensions.height}
              </small>
            </h3>
            <div className="studio-ratios">
              <button type="button" aria-pressed={!crop} onClick={() => setCrop(null)}>
                원본
              </button>
              {ratios.map(([a, b]) => (
                <button
                  type="button"
                  key={a + ':' + b}
                  onClick={() => preset(a, b)}
                  aria-pressed={!!crop && crop.width * b === crop.height * a}
                >
                  {a}:{b}
                </button>
              ))}
            </div>
            <p>
              {crop
                ? '영역을 옮기거나 모서리를 드래그하세요.'
                : '영상 위를 드래그해 직접 선택할 수 있어요.'}
            </p>
          </section>
          <section>
            <h3>
              <Split />
              분할
            </h3>
            <div className="split-options">
              <select
                aria-label="분할 방식"
                value={split}
                onChange={event => setSplit(event.target.value)}
              >
                <option value="none">분할 안 함</option>
                <option value="interval">일정 간격</option>
                <option value="manual">직접 지정</option>
              </select>
              {split === 'interval' && (
                <input
                  type="number"
                  min={1}
                  step={1}
                  placeholder="간격 (초)"
                  aria-label="분할 간격 (초)"
                  value={interval}
                  onChange={event => setIntervalSeconds(event.target.value)}
                />
              )}
              {split === 'manual' && (
                <button
                  type="button"
                  onClick={() => {
                    const t = current()
                    if (t > from && t < to && !markers.includes(t))
                      setMarkers([...markers, t].sort((a, b) => a - b))
                  }}
                >
                  + 분할점 추가
                </button>
              )}
            </div>
            {split === 'manual' && cuts.length > 0 && (
              <div className="split-markers">
                {cuts.map(t => (
                  <button
                    type="button"
                    key={t}
                    aria-label={`${t.toFixed(2)}초 분할점 삭제`}
                    onClick={() => setMarkers(markers.filter(m => m !== t))}
                  >
                    {t.toFixed(2)}초 <X />
                  </button>
                ))}
              </div>
            )}
            {split !== 'none' && valid && <output>{message()}</output>}
          </section>
          <section>
            <h3>
              {muted ? <VolumeX /> : <Volume2 />}오디오
              <button
                type="button"
                role="switch"
                aria-label="원본 소리 포함"
                aria-checked={!muted}
                onClick={() => setMuted(!muted)}
              >
                <i />
              </button>
            </h3>
          </section>

          {error && <p role="alert">{error}</p>}
        </aside>
        {duration > 0 && (
          <Timeline
            videoRef={videoRef}
            duration={duration}
            strip={strip}
            start={valid ? from : 0}
            end={valid ? to : duration}
            cuts={cuts}
            onTrim={(edge, time) => {
              if (!valid) {
                setStart('0')
                setEnd(undefined)
              }
              if (edge === 'start') setStart(String(time))
              else setEnd(String(time))
            }}
          />
        )}
      </form>
    </ResultDialog>
  )
}
