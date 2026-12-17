import { recordingPortName, type RecordingMessage } from '@/types/message'
import type { RecordingResult } from '@/types/record_session'
import { downloadBlob } from './download'

type RecordingPort = ReturnType<typeof browser.tabs.connect>
interface RecordingEntry {
  result: RecordingResult
  ports: Set<RecordingPort>
  timer?: number
}

const results = new Map<string, RecordingEntry>()
const initialTimeout = 5 * 60_000
const reconnectTimeout = 60_000

function release(id: string) {
  const entry = results.get(id)
  if (!entry) return

  results.delete(id)
  window.clearTimeout(entry.timer)
  for (const port of entry.ports) port.disconnect()
}

export async function openRecordingResult(result: RecordingResult) {
  const id = crypto.randomUUID()
  const timer = window.setTimeout(() => release(id), initialTimeout)

  results.set(id, { result, timer, ports: new Set() })

  try {
    const opened = await browser.runtime.sendMessage({
      type: 'recording:open',
      id,
      probe: new Blob(),
    } satisfies RecordingMessage)
    if (opened === true) return
  } catch (error) {
    console.error(error)
  }

  // fallback 로직
  release(id)
  downloadBlob(result.blob, result.fileName)
}

export function registerRecordingResults() {
  const resultPage = browser.runtime.getURL('/result.html')
  const listener = (port: RecordingPort) => {
    if (port.name !== recordingPortName) return

    const sender = port.sender
    if (sender?.id !== browser.runtime.id || !sender?.url?.startsWith(resultPage + '?')) {
      port.disconnect()
      return
    }

    const id = new URL(sender.url).searchParams.get('id')
    const entry = id && results.get(id)
    if (!entry) {
      port.disconnect()
      return
    }

    try {
      port.postMessage(entry.result)
    } catch (error) {
      port.disconnect()
      console.error(error)
      return
    }

    window.clearTimeout(entry.timer)
    entry.timer = undefined
    entry.ports.add(port)

    port.onDisconnect.addListener(() => {
      if (!entry.ports.delete(port) || entry.ports.size || !results.has(id)) return
      entry.timer = window.setTimeout(() => release(id), reconnectTimeout)
    })
  }

  browser.runtime.onConnect.addListener(listener)

  return () => {
    browser.runtime.onConnect.removeListener(listener)
    for (const id of results.keys()) release(id)
  }
}
