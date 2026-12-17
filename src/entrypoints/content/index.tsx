import { registerRecordingResults } from '@/utils/recordingResult'
import { RenderUI } from './ui_entrypoint'

const contentScript = defineContentScript({
  matches: ['https://chzzk.naver.com/*'],
  allFrames: true,
  main(ctx) {
    const cleanupRecording = registerRecordingResults()
    const cleanupUI = RenderUI()

    ctx.onInvalidated(cleanupRecording)
    ctx.onInvalidated(cleanupUI)
  },
})

export default contentScript
