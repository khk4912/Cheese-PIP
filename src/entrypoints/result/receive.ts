import { recordingSourceKey, type RecordingMessage, type RecordingSource } from '@/types/message'
import type { RecordingResult } from '@/types/record_session'

export async function receiveRecording(): Promise<RecordingResult> {
  const params = new URLSearchParams(location.search)
  const id = params.get('id')

  const tabId = Number(params.get('tabId') ?? NaN)
  const frameId = Number(params.get('frameId') ?? NaN)

  if (!id || !Number.isInteger(tabId) || tabId < 0 || !Number.isInteger(frameId) || frameId < 0) {
    throw new Error('녹화 결과 주소가 올바르지 않아요.')
  }

  const result = await browser.tabs
    .sendMessage(tabId, { type: 'recording:get', id } satisfies RecordingMessage, { frameId })
    .catch(() => {
      throw new Error('녹화 결과를 가져오는 중에 오류가 발생했어요.')
    })
  if (!(result?.blob instanceof Blob) || !result.blob.size) {
    throw new Error('녹화 결과가 올바르지 않아요.')
  }

  await retainRecording({ id, tabId, frameId }).catch(console.warn)
  return result
}

async function retainRecording(source: RecordingSource) {
  const resultTab = await browser.tabs.getCurrent()
  if (resultTab?.id === undefined) return

  await browser.storage.session.set({ [recordingSourceKey(resultTab.id)]: source })
  await browser.tabs.sendMessage(
    source.tabId,
    { type: 'recording:received', id: source.id } satisfies RecordingMessage,
    { frameId: source.frameId }
  )
}
