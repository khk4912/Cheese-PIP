import { useEffect, useState } from 'react'
import { Portal } from '../Portal'

const secondsFormat = (seconds: number) => {
  const mm = Math.floor(seconds / 60)
  const ss = seconds % 60
  return `${mm.toString().padStart(2, '0')}:${ss.toString().padStart(2, '0')}`
}

export function RecordOverlay() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(prev => prev + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <Portal id="cheese-pip-record-overlay" target=".header_info" position="prepend">
      <div className="pointer-events-none absolute top-10 left-10 z-9999 flex h-full w-fit items-center justify-center gap-1 rounded-lg bg-black/50 px-2 py-0.5">
        <div className="size-1 animate-[pulse_1s_ease-in-out_infinite] rounded-full bg-red-500" />
        <p className="m-0 text-sm text-white tabular-nums">{secondsFormat(seconds)}</p>
      </div>
    </Portal>
  )
}
