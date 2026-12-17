import { recordingSourceKey, type RecordingMessage, type RecordingSource } from '@/types/message'

async function releaseRecording(resultTabId: number) {
  const key = recordingSourceKey(resultTabId)
  const stored = await browser.storage.session.get(key)
  const source = stored[key] as RecordingSource | undefined
  if (!source) return

  try {
    await browser.tabs.sendMessage(
      source.tabId,
      { type: 'recording:release', id: source.id } satisfies RecordingMessage,
      { frameId: source.frameId }
    )
  } finally {
    await browser.storage.session.remove(key)
  }
}

export default defineBackground(() => {
  browser.tabs.onRemoved.addListener(tabId => {
    void releaseRecording(tabId).catch(console.warn)
  })

  browser.runtime.onMessage.addListener((message: RecordingMessage, sender, respond) => {
    if (message?.type !== 'recording:open') return

    const tabId = sender.tab?.id
    if (tabId === undefined || !(message.probe instanceof Blob)) {
      respond(false)
      return
    }

    const url = new URL(browser.runtime.getURL('/result.html'))
    url.searchParams.set('id', message.id)
    url.searchParams.set('tabId', String(tabId))
    url.searchParams.set('frameId', String(sender.frameId ?? 0))

    browser.tabs.create({ url: url.href }).then(
      () => respond(true),
      () => respond(false)
    )
    return true
  })
})
