import type { SinkInit, SinkRequest, SinkResponse } from '@/types/messages'

export default defineUnlistedScript(() => {
  self.addEventListener('message', async ({ data, ports }: MessageEvent<SinkInit>) => {
    const port = ports[0]
    if (data?.type !== 'init' || !port) return

    const send = (message: SinkResponse) => port.postMessage(message)

    try {
      const root = await navigator.storage.getDirectory()
      const file = await root.getFileHandle(data.id, { create: true })
      const handle = await file.createSyncAccessHandle()

      let offset = 0

      port.onmessage = ({ data }: MessageEvent<SinkRequest>) => {
        try {
          switch (data.type) {
            case 'write':
              offset += handle.write(new Uint8Array(data.data), { at: offset })
              break
            case 'close':
              handle.flush()
              handle.close()
              send({ type: 'closed', size: offset })
              break
          }
        } catch (error) {
          handle.close()
          send({ type: 'error', message: String(error) })
          port.close()
        }
      }

      send({ type: 'ready' })
    } catch (error) {
      send({ type: 'error', message: String(error) })
    }
  })
})
