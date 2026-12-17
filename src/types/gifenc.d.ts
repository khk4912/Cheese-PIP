declare module 'gifenc' {
  type Palette = number[][]
  export function quantize(data: Uint8ClampedArray, colors: number): Palette
  export function applyPalette(data: Uint8ClampedArray, palette: Palette): Uint8Array
  export function GIFEncoder(): {
    writeFrame(
      indices: Uint8Array,
      width: number,
      height: number,
      options: {
        palette: Palette
        delay: number
      }
    ): void
    finish(): void
    bytesView(): Uint8Array<ArrayBuffer>
  }
}
