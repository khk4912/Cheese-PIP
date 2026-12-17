import { useEffect, useRef, useState } from 'react'
import { useOptions } from './useOptions'
import type { RecordingSession } from '@/types/record_session'
import { MediaRecorderSession } from '@/utils/record_sesions/mediarecorder'
import { openRecordingResult } from '@/utils/recordingResult'
import { downloadBlob } from '@/utils/download'

type RecordingStatus = 'recording' | 'stopped'

export function useRecord() {
  const [status, setStatus] = useState<RecordingStatus>('stopped')
  const sessionRef = useRef<RecordingSession | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const { options } = useOptions()
  const { fastRec, highFrameRateRec, videoBitsPerSecond, preferMP4 } = options

  const startRecording = async () => {
    if (sessionRef.current) return

    const video = document.querySelector<HTMLVideoElement>(
      'video.webplayer-internal-video:not(.knife-preview video)'
    )
    if (!video) return

    const session = new MediaRecorderSession(video, {
      streamInfo: getStreamInfo(document),
      videoBitsPerSecond,
      preferMP4,
      highFPS: highFrameRateRec,
    })
    sessionRef.current = session

    try {
      await session.start()
      if (sessionRef.current === session) {
        videoRef.current = video
        setStatus('recording')
      }

      const result = await session.finished
      if (fastRec) {
        downloadBlob(result.blob, result.fileName)
      } else {
        await openRecordingResult(result)
      }
    } finally {
      if (sessionRef.current === session) {
        sessionRef.current = null
        videoRef.current = null
        setStatus('stopped')
      }
    }
  }

  useEffect(() => {
    return () => {
      const session = sessionRef.current
      sessionRef.current = null
      videoRef.current = null
      void session?.dispose().catch(console.error)
    }
  }, [])

  const toggle = () => {
    const session = sessionRef.current
    if (session) {
      void session.stop().catch(console.error)
      return
    }

    void startRecording().catch(console.error)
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
