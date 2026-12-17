import type { ComponentProps } from 'react'
import { clsx } from 'clsx'

export function PopupButton({ className, ...props }: ComponentProps<'button'>) {
  return <button type="button" className={clsx('popup-button', className)} {...props} />
}
