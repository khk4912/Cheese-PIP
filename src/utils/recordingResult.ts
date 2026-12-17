import type { RecordingMessage } from '@/types/message'
import type { RecordingResult } from '@/types/record_session'
import { downloadBlob } from './download'

const results = new Map<string, { result: RecordingResult; timer?: number }>()
const ttl = 5 * 60_000

function release(id: string) {
  const entry = results.get(id)
  if (!entry) return

  window.clearTimeout(entry.timer)
  results.delete(id)
}

export async function openRecordingResult(result: RecordingResult) {
  const id = crypto.randomUUID()
  const timer = window.setTimeout(() => release(id), ttl)

  results.set(id, { result, timer })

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
  const listener: Parameters<typeof browser.runtime.onMessage.addListener>[0] = (
    message: RecordingMessage,
    sender,
    respond
  ) => {
    if (sender.id !== browser.runtime.id) return
    if (message?.type === 'recording:release') {
      if (sender.tab) return
      release(message.id)
      respond(true)
      return
    }

    if (!sender.url?.startsWith(resultPage + '?')) return

    const entry = results.get(message.id)
    if (message.type === 'recording:get') {
      respond(entry?.result ?? null)
    } else if (message.type === 'recording:received') {
      if (entry) {
        window.clearTimeout(entry.timer)
        entry.timer = undefined
      }
      respond(Boolean(entry))
    }
  }

  browser.runtime.onMessage.addListener(listener)

  return () => {
    browser.runtime.onMessage.removeListener(listener)
    for (const id of results.keys()) release(id)
  }
}
