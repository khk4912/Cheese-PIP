const WINDOWS_RESERVED = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\..*)?$/i

export function sanitizeFileName(fileName: string) {
  const cleaned = fileName
    .replace(/[<>:"/\\|?*\p{Cc}]/gu, '_')
    .trim()
    .replace(/[. ]+$/, '')
  const name = cleaned || 'untitled'
  const safeName = WINDOWS_RESERVED.test(name) ? '_' + name : name

  if (safeName.length <= 250) return safeName

  const extension = safeName.match(/\.[a-z0-9]{1,16}$/i)?.[0] ?? ''
  const base = safeName.slice(0, 250 - extension.length).replace(/[\uD800-\uDBFF]$/, '')

  return base + extension
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = sanitizeFileName(fileName)
  a.click()

  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
