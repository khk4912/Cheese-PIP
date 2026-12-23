import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useOptions } from './useOptions'

import type { Recorder } from '@/recorder/base'
import { MediaRecorderSession } from '@/recorder/mediarecorder'

type RecordingStatus = 'recording' | 'stopped'

export function useRecord() {
  const [status, setStatus] = useState<RecordingStatus>('stopped')

  const recorderSessionRef = useRef<Recorder | null>(null)

  const { options } = useOptions()
  const { fastRec, highFrameRateRec } = options

  const start = async () => {
    const video = document.querySelector<HTMLVideoElement>(
      '.webplayer-internal-video:not(.knife-preview .webplayer-internal-video)'
    )
    if (!video) return

    const session = new MediaRecorderSession({
      video,
      frameRate: highFrameRateRec ? 60 : 30,
      onEnded: () => {
        if (recorderSessionRef.current === session) void stop()
      },
    })
    recorderSessionRef.current = session

    try {
      await session.start()
      if (recorderSessionRef.current === session) setStatus('recording')
    } catch (error) {
      if (recorderSessionRef.current !== session) return
      recorderSessionRef.current = null

      console.error(error)
    }
  }

  const stop = async () => {
    const session = recorderSessionRef.current
    if (!session) return

    recorderSessionRef.current = null
    setStatus('stopped')

    try {
      const result = await session.stop()
      console.log('Recording stopped:', result)
      // await save(result, fastRec)
    } catch (error) {
      console.error(error)
    }
  }

  const toggle = () => {
    if (recorderSessionRef.current) void stop()
    else void start()
  }

  const onUnmount = useEffectEvent(() => {
    void stop()
  })

  useEffect(() => {
    return () => {
      onUnmount()
    }
  }, [])

  return {
    status,
    toggle,
  }
}
