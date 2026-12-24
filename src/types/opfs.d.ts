interface FileSystemSyncAccessHandle {
  write(data: BufferSource, options?: { at?: number }): number
  getSize(): number
  flush(): void
  close(): void
}

interface FileSystemFileHandle {
  createSyncAccessHandle(): Promise<FileSystemSyncAccessHandle>
}
