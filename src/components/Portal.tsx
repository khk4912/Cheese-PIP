import type { PropsWithChildren } from 'react'
import { createPortal } from 'react-dom'
import { usePortal, type PortalOptions } from '@/hooks/usePortal'

export function Portal({ children, ...options }: PropsWithChildren<PortalOptions>) {
  const container = usePortal(options)

  return container && createPortal(children, container)
}
