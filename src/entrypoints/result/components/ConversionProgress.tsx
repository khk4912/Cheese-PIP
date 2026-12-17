import { X } from 'lucide-react'
import { useId } from 'react'
import { ResultDialog } from './ResultDialog'
import './ConversionProgress.css'

interface ConversionProgressProps {
  progress: number
  onCancel: () => void
}

export function ConversionProgress({ progress, onCancel }: ConversionProgressProps) {
  const titleId = useId()
  const percent = Math.max(0, Math.min(100, Math.floor(progress)))

  return (
    <ResultDialog className="conversion-progress" titleId={titleId} onCancel={onCancel}>
      <header>
        <div
          style={{
            display: 'flex',
            width: '100%',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <strong id={titleId}>변환 중</strong>
          <span aria-hidden="true">{percent}%</span>
        </div>

        <button type="button" aria-label="변환 취소" title="변환 취소" onClick={onCancel}>
          <X size={16} aria-hidden="true" />
        </button>
      </header>
      <progress aria-labelledby={titleId} max={100} value={percent} />
    </ResultDialog>
  )
}
