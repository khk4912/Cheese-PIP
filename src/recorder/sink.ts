import type { SinkResponse } from '@/types/messages'

export interface Sink {
  write(data: Blob): void
  close(): Promise<void>
}

export async function insertSink(id: string): Promise<Sink> {
  const iframe = document.createElement('iframe')
  iframe.id = 'cheese-pip-recorder-sink'
  iframe.src = browser.runtime.getURL('/recorder-sink.html')
  iframe.style.display = 'none'

  await new Promise(resolve => {
    iframe.addEventListener('load', resolve, { once: true })
    document.body.appendChild(iframe)
  })

  const { port1, port2 } = new MessageChannel()
  const ready = Promise.withResolvers<void>()
  const closed = Promise.withResolvers<void>()
  closed.promise.catch(() => {})

  port1.onmessage = ({ data }: MessageEvent<SinkResponse>) => {
    if (data.type === 'ready') ready.resolve()
    if (data.type === 'closed') closed.resolve()
    if (data.type === 'error') {
      const error = new Error(data.message)
      ready.reject(error)
      closed.reject(error)
    }
  }

  iframe.contentWindow!.postMessage({ type: 'init', id }, new URL(iframe.src).origin, [port2])

  try {
    await ready.promise
  } catch (error) {
    iframe.remove()
    throw error
  }

  let queue = Promise.resolve()

  return {
    write(data) {
      queue = queue.then(async () => {
        const buffer = await data.arrayBuffer()
        port1.postMessage({ type: 'write', data: buffer }, [buffer])
      })
    },

    async close() {
      try {
        await queue
        port1.postMessage({ type: 'close' })
        await closed.promise
      } finally {
        port1.close()
        iframe.remove()
      }
    },
  }
}

export function removeSink() {
  const iframe = document.querySelector('iframe#cheese-pip-recorder-sink')
  if (iframe) iframe.remove()
}
