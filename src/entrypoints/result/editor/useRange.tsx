import { useState, type ChangeEvent } from 'react'

export const roundTime = (n: number) => Number(n.toFixed(3))

type Options = { split: boolean; quick?: boolean }

export function useRange(duration: number, { split, quick = false }: Options) {
  const initial = { start: '0', end: undefined, interval: '' }
  const [fields, setFields] = useState<{ start: string; end?: string; interval: string }>(initial)

  const from = Number(fields.start)
  const to = Number(fields.end ?? duration)
  const valid = fields.start !== '' && from >= 0 && from < to && to <= duration

  const seconds = Number(fields.interval)
  const length = quick ? duration : roundTime(to - from)
  const validInterval = Number.isInteger(seconds) && seconds >= 1 && seconds < length
  const cutCount = split && valid && validInterval ? Math.ceil(length / seconds) - 1 : 0

  function createCuts() {
    return Array.from({ length: cutCount }, (_, i) => roundTime(from + seconds * (i + 1)))
  }

  function bind(key: keyof typeof fields) {
    return {
      type: 'number',
      required: true,
      disabled: quick && !duration,
      value: fields[key] ?? (quick && !duration ? '' : duration),
      onChange: (event: ChangeEvent<HTMLInputElement>) =>
        setFields({ ...fields, [key]: event.target.value }),
    }
  }

  const times = (['start', 'end'] as const).map(key => (
    <label className={quick ? 'editor-field' : 'studio-time'} key={key}>
      {key === 'start' ? '시작' : '종료'}
      {quick && ' (초)'}
      <input
        {...bind(key)}
        min={0}
        max={duration}
        step={0.001}
        placeholder={quick ? '—' : undefined}
      />
    </label>
  ))

  const intervalInput = (
    <input
      {...bind('interval')}
      min={1}
      max={quick ? Math.ceil(duration) - 1 : undefined}
      aria-label="분할 간격 (초)"
      placeholder={quick ? '예) 60' : '간격 (초)'}
    />
  )

  function onTrim(edge: 'start' | 'end', time: number) {
    const range = valid ? fields : { ...initial, interval: fields.interval }
    setFields({ ...range, [edge]: String(time) })
  }

  const resetRange = () => setFields(initial)

  return { from, to, valid, times, intervalInput, cutCount, createCuts, onTrim, resetRange }
}
