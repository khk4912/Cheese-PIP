import type { ConversionRequest, ConversionResponse } from '@/types/conversion'
import { editRecording, openRecording, recordingBounds } from '@/utils/convertMP4'

export default defineUnlistedScript(() => {
  const send = (message: ConversionResponse) => self.postMessage(message)
  self.onmessage = async ({ data }: MessageEvent<ConversionRequest>) => {
    let previous = 0
    const onProgress = (value: number) => {
      const percent = Math.min(99, Math.floor(value * 100))
      if (percent <= previous) return
      previous = percent
      send({ type: 'progress', percent })
    }
    try {
      const { blob, mode } = data
      const save = (blob: Blob, suffix: string) => send({ type: 'file', blob, suffix })
      const input = openRecording(blob)
      try {
        if (mode === 'duration') {
          const { duration } = await recordingBounds(input)
          send({ type: 'duration', seconds: duration })
        } else {
          await editRecording(input, data, onProgress, save)
        }
      } finally {
        input.dispose()
      }
      send({ type: 'complete' })
    } catch (error) {
      console.error(error)
      send({ type: 'error' })
    }
  }
})
