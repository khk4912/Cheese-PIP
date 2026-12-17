import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PopupButton } from './components/PopupButton'
import { bindings, labels, useShortcutEditor } from './useShortcutEditor'

function ShortcutDialog({ onClose }: { onClose: () => void }) {
  const { keyBindings, editing, error, isSaving, startEditing, cancelEditing, handleKeyDown } =
    useShortcutEditor()

  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current!
    dialog.showModal()

    return () => dialog.close()
  }, [])

  const close = () => {
    if (!isSaving) onClose()
  }

  return (
    // 배경 클릭은 Esc와 닫기 버튼으로도 수행할 수 있습니다.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      aria-labelledby="shortcuts-title"
      className="shortcut-dialog"
      onCancel={event => {
        event.preventDefault()
        if (editing) cancelEditing()
        else close()
      }}
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const rect = event.currentTarget.getBoundingClientRect()
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          close()
      }}
    >
      <div className="shortcut-header">
        <h2 id="shortcuts-title">단축키 설정</h2>

        <button
          type="button"
          aria-label="단축키 설정 닫기"
          disabled={isSaving}
          onClick={close}
          className="shortcut-close"
        >
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="m4 4 8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>
      <div className="shortcut-list">
        {bindings.map(binding => (
          <div key={binding} className="shortcut-row">
            <span className="shortcut-label">{labels[binding]}</span>
            <span className="shortcut-key">{keyBindings[binding]}</span>
            <button
              type="button"
              aria-label={`${labels[binding]} 단축키 변경`}
              aria-pressed={editing === binding}
              aria-disabled={isSaving}
              aria-describedby="shortcuts-error"
              className="shortcut-edit"
              onClick={() => startEditing(binding)}
              onBlur={() => {
                if (editing === binding) cancelEditing()
              }}
              onKeyDownCapture={event => handleKeyDown(binding, event)}
            >
              변경
            </button>
          </div>
        ))}
      </div>
      <output id="shortcuts-error" className="shortcut-error">
        {error}
      </output>
    </dialog>
  )
}

export function ShortcutSetting() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <PopupButton aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
        단축키 설정
      </PopupButton>
      {/* 저장 중 비활성화되는 팝업 fieldset 밖에 렌더링해 편집 중인 버튼의 포커스를 유지합니다. */}
      {isOpen && createPortal(<ShortcutDialog onClose={() => setIsOpen(false)} />, document.body)}
    </>
  )
}
