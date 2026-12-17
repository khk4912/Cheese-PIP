import { Download } from 'lucide-react'
import type { ComponentProps } from 'react'
import './ResultButton.css'

type ButtonProps = ComponentProps<'button'>

export function ResultButton({ type = 'button', ...props }: ButtonProps) {
  const variant = type === 'submit' ? 'primary' : 'secondary'

  return <button type={type} className="result-button" data-variant={variant} {...props} />
}

export function DownloadButton({ disabled }: Pick<ButtonProps, 'disabled'>) {
  return (
    <ResultButton type="submit" disabled={disabled}>
      <Download />
      다운로드
    </ResultButton>
  )
}
