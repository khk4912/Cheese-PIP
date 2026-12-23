import { useEffect, useRef, useState } from 'react'
import { useOptions } from './useOptions'

type RecordingStatus = 'recording' | 'stopped'

export function useRecord() {
  const [status, setStatus] = useState<RecordingStatus>('stopped')

  const recorderRef = useRef<MediaRecorder | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const { options } = useOptions()
  const { fastRec, highFrameRateRec } = options

  useEffect(() => {
    return () => {
      const recorder = recorderRef.current
      if (recorder && recorder.state !== 'inactive') {
        recorder.stop()
      }
      recorderRef.current = null
    }
  }, [])

  const toggle = () => {
    setStatus(prev => {
      switch (prev) {
        case 'stopped':
          // Start recording
          return 'recording'
        case 'recording':
          // Stop recording
          return 'stopped'
      }
    })
  }

  return {
    status,
    fastRec,
    highFrameRateRec,
    videoRef,
    recorderRef,
    toggle,
  }
}
