import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import './Timeline.css'

interface TimelineProps {
  videoRef: RefObject<HTMLVideoElement | null>
  strip: string
  duration: number
  start: number
  end: number
  cuts: number[]
  onTrim: (edge: 'start' | 'end', seconds: number) => void
}

export function Timeline({ videoRef, strip, duration, start, end, cuts, onTrim }: TimelineProps) {
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)

  const drag = useRef<'start' | 'end' | 'seek' | null>(null)
  const percent = (t: number) => `${(100 * t) / duration}%`

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let frame = 0
    const sync = () => {
      setPosition(Math.min(duration, video.currentTime))
      if (!video.paused && video.currentTime >= end) {
        video.pause()
        video.currentTime = end
      }
    }
    const tick = () => {
      sync()
      if (!video.paused) frame = requestAnimationFrame(tick)
    }
    const play = () => {
      setPlaying(true)
      cancelAnimationFrame(frame)
      tick()
    }
    const pause = () => {
      setPlaying(false)
      setPosition(Math.min(duration, video.currentTime))
      cancelAnimationFrame(frame)
    }
    video.addEventListener('play', play)
    video.addEventListener('pause', pause)
    video.addEventListener('seeked', sync)
    if (!video.paused) play()
    return () => {
      cancelAnimationFrame(frame)
      video.removeEventListener('play', play)
      video.removeEventListener('pause', pause)
      video.removeEventListener('seeked', sync)
    }
  }, [videoRef, duration, end])

  function toggle() {
    const video = videoRef.current
    if (!video) return
    if (!video.paused) return video.pause()
    if (video.currentTime < start || video.currentTime >= end) video.currentTime = start
    void video.play().catch(() => setPlaying(false))
  }

  function seek(time: number) {
    const video = videoRef.current
    if (!video) return
    video.pause()
    video.currentTime = time
    setPosition(time)
  }

  function update(event: PointerEvent<HTMLDivElement>) {
    const action = drag.current
    if (!action || !event.currentTarget.hasPointerCapture(event.pointerId)) return

    const rect = event.currentTarget.getBoundingClientRect()
    const time = duration * Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
    const limited =
      action === 'start'
        ? Math.min(time, end - 0.001)
        : action === 'end'
          ? Math.max(time, start + 0.001)
          : time
    const value = Number(limited.toFixed(3))

    if (action !== 'seek') onTrim(action, value)
    seek(value)
  }

  const time = (t: number) => new Date(t * 1000).toISOString().slice(duration >= 3600 ? 11 : 14, 22)
  return (
    <section className="edit-timeline" aria-label="타임라인">
      <div className="timeline-clock">
        <div>
          <button
            type="button"
            title="시작점으로"
            aria-label="시작점으로"
            onClick={() => seek(start)}
          >
            <SkipBack />
          </button>
          <button
            type="button"
            aria-label={playing ? '일시 정지' : '선택 구간 재생'}
            onClick={toggle}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            type="button"
            title="종료점으로"
            aria-label="종료점으로"
            onClick={() => seek(end)}
          >
            <SkipForward />
          </button>
        </div>
        <span>
          {time(position)} <em>/ {time(duration)}</em>
        </span>
      </div>
      <div className="timeline-viewport">
        <div className="timeline-ruler">
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index}>{Number(((duration * index) / 4).toFixed(2))}s</span>
          ))}
        </div>
        <div
          className="timeline-track"
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return
            const edge = (event.target as HTMLElement).dataset.edge
            drag.current = edge === 'start' || edge === 'end' ? edge : 'seek'
            event.currentTarget.setPointerCapture(event.pointerId)
            if (drag.current === 'seek') update(event)
          }}
          onPointerMove={update}
          onLostPointerCapture={() => {
            drag.current = null
          }}
        >
          {strip && <img src={strip} alt="" draggable={false} />}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(to right,#090b0ecc ${percent(start)},transparent ${percent(start)} ${percent(end)},#090b0ecc ${percent(end)})`,
            }}
          />
          <div
            className="timeline-range"
            style={{ left: percent(start), right: percent(duration - end) }}
          />
          {cuts.map(time => (
            <i key={time} style={{ left: percent(time) }} />
          ))}
          <b style={{ left: percent(position) }} />
          <div className="timeline-edge" data-edge="start" style={{ left: percent(start) }} />
          <div className="timeline-edge" data-edge="end" style={{ left: percent(end) }} />
          <input
            type="range"
            aria-label="재생 위치"
            min={0}
            max={duration}
            step={0.001}
            value={position}
            onChange={event => seek(event.target.valueAsNumber)}
          />
        </div>
      </div>
    </section>
  )
}
