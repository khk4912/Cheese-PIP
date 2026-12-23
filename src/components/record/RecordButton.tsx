import { useOptions } from '@/hooks/useOptions'

import { CheeseButtonBase } from '../CheeseButtonBase'
import { useShortcut } from '@/hooks/useShortcut'
import RecordIcon from '@/assets/static/rec.svg?react'

const RecordingColor = '#ff6161'

interface RecordButtonProps {
  isRecording: boolean
  onClick: () => void
}

export function RecordButton({ isRecording, onClick }: RecordButtonProps) {
  const { keyBindings } = useOptions()
  const { rec: recKey } = keyBindings

  useShortcut(recKey, onClick)

  return (
    <CheeseButtonBase
      title={`${isRecording ? '녹화 중지' : '녹화'} (${recKey})`}
      className="cheese-pip-record-button"
      onClick={onClick}
      icon={<RecordIcon fill={isRecording ? RecordingColor : 'currentColor'} />}
    />
  )
}
