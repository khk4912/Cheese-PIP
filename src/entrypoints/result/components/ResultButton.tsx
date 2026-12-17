import type { ComponentProps, ReactNode } from 'react'
import './ResultButton.css'

type ResultButtonProps = {
  icon?: ReactNode
  children: ReactNode
  title?: string
  variant?: 'primary' | 'secondary'
} & (
  | { href: string; download: string }
  | Pick<ComponentProps<'button'>, 'disabled' | 'onClick' | 'type'>
)

export function ResultButton({ icon, children, variant, ...props }: ResultButtonProps) {
  const styleProps = {
    className: 'result-button',
    'data-variant': variant ?? ('href' in props ? 'primary' : 'secondary'),
  }

  const content = (
    <>
      {icon}
      {children}
    </>
  )

  if ('href' in props) {
    return (
      <a {...styleProps} {...props}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" {...styleProps} {...props}>
      {content}
    </button>
  )
}
