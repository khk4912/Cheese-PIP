import { cn } from '@/utils/cn'

type CheeseButtonBaseProps = {
  title: string
  icon: React.ReactNode
  className?: string
  onClick?: () => void
  disabled?: boolean
}
export function CheeseButtonBase({
  title,
  icon,
  className,
  onClick,
  disabled,
}: CheeseButtonBaseProps) {
  return (
    <button
      type="button"
      aria-label={title}
      disabled={disabled}
      style={disabled ? { cursor: 'not-allowed', opacity: 0.4 } : undefined}
      className={cn(
        'pzp-button pzp-pc-setting-button pzp-pc__setting-button pzp-pc-ui-button',
        className
      )}
      onClick={onClick}
    >
      <span className="pzp-button__tooltip pzp-button__tooltip--top">{title}</span>
      <span className="pzp-ui-icon pzp-pc-setting-button__icon">{icon}</span>
    </button>
  )
}
