import type { ConversionRequest, ConversionResponse } from '@/types/conversion'
import { convertAnimation } from '@/utils/convertAnimation'
import { convertMp4, editRecording, openRecording, recordingBounds } from '@/utils/convertMP4'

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
      if (mode === 'gif' || mode === 'webp') {
        save(await convertAnimation(blob, mode, onProgress), `.${mode}`)
      } else {
        const input = openRecording(blob)
        try {
          if (mode === 'duration') {
            const { duration } = await recordingBounds(input)
            send({ type: 'duration', seconds: duration })
          } else if (mode === 'trim' || mode === 'split') {
            await editRecording(input, data, onProgress, save)
          } else {
            save(await convertMp4(input, mode, onProgress), '.mp4')
          }
        } finally {
          input.dispose()
        }
      }
      send({ type: 'complete' })
    } catch (error) {
      console.error(error)
      send({ type: 'error' })
    }
  }
})
