function uint24(value: number) {
  return [value & 255, (value >>> 8) & 255, (value >>> 16) & 255]
}

function uint32(value: number) {
  if (value > 0xffffffff) throw new Error('WebP size exceeded')
  return new Uint8Array([...uint24(value), value >>> 24])
}

async function imageChunk(canvas: OffscreenCanvas) {
  const image = await canvas.convertToBlob({ type: 'image/webp', quality: 0.8 })
  if (image.type !== 'image/webp') throw new Error('WebP encoding unsupported')

  const bytes = new DataView(await image.arrayBuffer())
  for (let offset = 12; offset + 8 <= bytes.byteLength;) {
    const type = bytes.getUint32(offset)
    const size = bytes.getUint32(offset + 4, true)
    const next = offset + 8 + size + (size % 2)

    if (type === 0x56503820 || type === 0x5650384c) {
      return image.slice(offset, next)
    }

    offset = next
  }
  throw new Error('Missing WebP image chunk')
}

export class AnimatedWebP {
  #dimensions: number[] = []
  #frames: Blob[] = []
  #previous?: { timestamp: number; image: Blob }

  async addFrame(canvas: OffscreenCanvas, timestamp: number) {
    if (!this.#previous) {
      this.#dimensions = [...uint24(canvas.width - 1), ...uint24(canvas.height - 1)]
    }
    this.#flush(timestamp)
    this.#previous = { timestamp, image: await imageChunk(canvas) }
  }

  #flush(end: number) {
    if (!this.#previous) return
    const { timestamp, image } = this.#previous
    const duration = Math.max(1, end - timestamp)
    const header = new Uint8Array([0, 0, 0, 0, 0, 0, ...this.#dimensions, ...uint24(duration), 2])
    this.#frames.push(new Blob(['ANMF', uint32(header.length + image.size), header, image]))
  }

  finish(end: number) {
    this.#flush(end)
    if (!this.#frames.length) throw new Error('No WebP frames')

    const data = new Blob([
      'WEBPVP8X',
      uint32(10),
      new Uint8Array([2, 0, 0, 0, ...this.#dimensions]),
      'ANIM',
      uint32(6),
      new Uint8Array(6),
      ...this.#frames,
    ])

    return new Blob(['RIFF', uint32(data.size), data], { type: 'image/webp' })
  }
}
