export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()

  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
