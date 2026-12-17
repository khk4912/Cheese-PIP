type OptionRowProps = {
  label: string
  description?: string
  children: React.ReactNode
}

export function OptionRow({ label, description, children }: OptionRowProps) {
  return (
    <div className="option-row">
      <div className="option-copy">
        <p className="option-label">{label}</p>
        {description && <p className="option-description">{description}</p>}
      </div>
      {children}
    </div>
  )
}
