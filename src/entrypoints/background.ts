import type { RecordingMessage } from '@/types/message'

export default defineBackground(() => {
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
