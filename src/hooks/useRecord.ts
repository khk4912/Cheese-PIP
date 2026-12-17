import { useCallback, useEffect, useRef, useState } from 'react'
import { useOptions } from './useOptions'
import type { RecordingSession } from '@/types/record_session'

type RecordingStatus = 'recording' | 'stopped'

export function useRecord() {
  const [status, setStatus] = useState<RecordingStatus>('stopped')

  const sessionRef = useRef<RecordingSession | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const { options } = useOptions()
  const { fastRec, highFrameRateRec } = options

  const startRecording = useCallback(function _startRecord() {
    const video = document.querySelector<HTMLVideoElement>(
      'video.webplayer-internal-video:not(.knife-preview video)'
    )

    if (!video) return

    setStatus('recording')
    videoRef.current = video
  }, [])

  const stopRecording = useCallback(function _stopRecord() {
    videoRef.current?.removeEventListener('ended', _stopRecord)
    videoRef.current = null

    setStatus('stopped')

    const recorder = sessionRef.current
    if (recorder?.status === 'recording') {
      void recorder.stop().catch(console.error)
    }
  }, [])

  // Unmounting Cleanup
  useEffect(() => {
    return () => {
      videoRef.current?.removeEventListener('ended', stopRecording)
      void sessionRef.current?.dispose()

      sessionRef.current = null
      videoRef.current = null
    }
  }, [stopRecording])

  const toggle = () => {
    if (status === 'recording') {
      stopRecording()
      return
    }

    startRecording()
  }

  return {
    status,
    fastRec,
    highFrameRateRec,
    videoRef,
    sessionRef,
    toggle,
  }
}
