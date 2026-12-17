import type { BooleanOptionKey } from '@/storage/options'
import { useOptions } from '@/hooks/useOptions'
import { OptionRow } from './OptionRow'

type ToggleOptionProps = {
  optionKey: BooleanOptionKey
  label: string
  description?: string
}

export function ToggleOption({ optionKey, label, description }: ToggleOptionProps) {
  const { options, updateOption } = useOptions()

  return (
    <OptionRow label={label} description={description}>
      <label aria-label={`${label} 토글`} className="switch">
        <input
          type="checkbox"
          value={`${label} 토글`}
          checked={options[optionKey]}
          onChange={e => {
            void updateOption(optionKey, e.target.checked)
          }}
        />
        <div className="switch-track" />
      </label>
    </OptionRow>
  )
}
