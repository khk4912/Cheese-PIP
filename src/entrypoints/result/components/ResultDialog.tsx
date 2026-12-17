import { useEffect, useRef, type ReactNode } from 'react'
import './ResultDialog.css'

interface ResultDialogProps {
  className: string
  titleId: string
  onCancel: () => void
  children: ReactNode
}

export function ResultDialog({ className, titleId, onCancel, children }: ResultDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={dialogRef}
      className={`result-dialog ${className}`}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault()
        onCancel()
      }}
    >
      {children}
    </dialog>
  )
}
