import { recordingPortName } from '@/types/message'
import type { RecordingResult } from '@/types/record_session'

export async function receiveRecording(): Promise<RecordingResult> {
  const params = new URLSearchParams(location.search)
  const id = params.get('id')

  const tabId = Number(params.get('tabId') ?? NaN)
  const frameId = Number(params.get('frameId') ?? NaN)

  if (!id || !Number.isInteger(tabId) || tabId < 0 || !Number.isInteger(frameId) || frameId < 0) {
    throw new Error('녹화 결과 주소가 올바르지 않아요.')
  }

  return new Promise<RecordingResult>((resolve, reject) => {
    const port = browser.tabs.connect(tabId, { name: recordingPortName, frameId })
    const disconnected = () => {
      if (browser.runtime.lastError) console.warn(browser.runtime.lastError.message)
      reject(new Error('녹화 결과를 가져오는 중에 오류가 발생했어요.'))
    }

    const receive = (result: RecordingResult) => {
      port.onMessage.removeListener(receive)
      port.onDisconnect.removeListener(disconnected)

      if (!(result?.blob instanceof Blob) || !result.blob.size) {
        port.disconnect()
        reject(new Error('녹화 결과가 올바르지 않아요.'))
        return
      }

      window.addEventListener(
        'pagehide',
        event => {
          port.disconnect()
          if (event.persisted) {
            window.addEventListener('pageshow', () => void receiveRecording().catch(console.warn), {
              once: true,
            })
          }
        },
        { once: true }
      )
      resolve(result)
    }

    port.onDisconnect.addListener(disconnected)
    port.onMessage.addListener(receive)
  })
}
