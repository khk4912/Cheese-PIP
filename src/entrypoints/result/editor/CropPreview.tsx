import type { CropRectangle as Crop } from 'mediabunny'
import { useRef, useState, type PointerEvent, type RefObject } from 'react'
import './CropPreview.css'

interface CropPreviewProps {
  url: string
  muted: boolean
  onSize: (width: number, height: number) => void
  videoRef: RefObject<HTMLVideoElement | null>
  crop: Crop | null
  onChange: (crop: Crop | null) => void
}

const corners = ['nw', 'ne', 'sw', 'se'] as const
const even = (value: number) => Math.floor(value / 2) * 2
const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max))

export function CropPreview({ url, videoRef, crop, onChange, muted, onSize }: CropPreviewProps) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [failed, setFailed] = useState(false)
  const drag = useRef<{ x: number; y: number; move?: Crop } | null>(null)

  function point(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    return {
      x: even(clamp((event.clientX - bounds.left) / bounds.width, 1) * size.width),
      y: even(clamp((event.clientY - bounds.top) / bounds.height, 1) * size.height),
    }
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || !size.width) return
    event.currentTarget.setPointerCapture(event.pointerId)
    videoRef.current?.pause()
    const handle = (event.target as HTMLElement).dataset.handle
    if (crop && handle && handle !== 'move') {
      drag.current = {
        x: crop.left + (handle.includes('w') ? crop.width : 0),
        y: crop.top + (handle.includes('n') ? crop.height : 0),
      }
    } else {
      drag.current = { ...point(event), move: handle === 'move' && crop ? crop : undefined }
    }
  }

  function update(event: PointerEvent<HTMLDivElement>) {
    const origin = drag.current
    if (!origin || !event.currentTarget.hasPointerCapture(event.pointerId)) return
    const { x, y } = point(event)
    const { move } = origin
    if (move) {
      onChange({
        ...move,
        left: clamp(move.left + x - origin.x, even(size.width) - move.width),
        top: clamp(move.top + y - origin.y, even(size.height) - move.height),
      })
      return
    }
    const width = Math.abs(x - origin.x)
    const height = Math.abs(y - origin.y)
    if (width >= 16 && height >= 16)
      onChange({ left: Math.min(x, origin.x), top: Math.min(y, origin.y), width, height })
  }

  if (failed) return <p role="alert">미리보기를 재생할 수 없어요.</p>
  return (
    <div className="crop-preview">
      <div
        className="crop-stage"
        style={
          size.width ? { width: `min(100%, ${(100 * size.width) / size.height}cqh)` } : undefined
        }
        onPointerDown={start}
        onPointerMove={update}
        onLostPointerCapture={() => {
          drag.current = null
        }}
      >
        <video
          ref={videoRef}
          src={url}
          playsInline
          muted={muted}
          aria-label="편집 미리보기"
          onResize={({ currentTarget: video }) => {
            onSize(video.videoWidth, video.videoHeight)
            setSize({ width: video.videoWidth, height: video.videoHeight })
            onChange(null)
          }}
          onError={() => {
            setFailed(true)
            onChange(null)
          }}
        />
        {crop && (
          <div
            className="crop-box"
            data-handle="move"
            style={{
              left: `${(crop.left / size.width) * 100}%`,
              top: `${(crop.top / size.height) * 100}%`,
              width: `${(crop.width / size.width) * 100}%`,
              height: `${(crop.height / size.height) * 100}%`,
            }}
          >
            {corners.map(corner => (
              <i key={corner} data-handle={corner} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
