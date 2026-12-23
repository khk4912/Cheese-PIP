import { useOptions } from '@/hooks/useOptions'
import { useRecord } from '@/hooks/useRecord'
import { Portal } from './Portal'
import { RecordButton } from './record/RecordButton'
import { RecordOverlay } from './record/RecordOverlay'
import { ScreenshotButton } from './screenshot/ScreenshotButton'
import { PipButton } from './pip/PipButton'

export function PlayerButtonsRenderer() {
  const { options, isReady } = useOptions()
  const { toggle, status } = useRecord()

  const isRecording = status === 'recording'

  if (!isReady || !(options.rec || options.screenshot || options.pip)) {
    return null
  }

  return (
    <>
      <Portal
        id="cheese-pip-player-buttons"
        target=".pzp-pc__bottom-buttons-right"
        position="prepend"
      >
        {options.rec && <RecordButton isRecording={isRecording} onClick={toggle} />}
        {options.screenshot && <ScreenshotButton />}
        {options.pip && <PipButton />}
      </Portal>

      {options.rec && isRecording && <RecordOverlay />}
    </>
  )
}
