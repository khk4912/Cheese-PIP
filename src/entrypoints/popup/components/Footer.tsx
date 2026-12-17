import { resetSettings } from '@/storage/reset'
import { ShortcutSetting } from '../ShortcutDialog'
import { PopupButton } from './PopupButton'

export function Footer() {
  return (
    <footer className="popup-footer">
      <div className="footer-actions">
        <ShortcutSetting />
        <PopupButton
          onClick={() => {
            void resetSettings()
          }}
        >
          설정 초기화
        </PopupButton>
      </div>
      <p>
        Made with ❤️ by{' '}
        <a href="https://github.com/khk4912" target="_blank" rel="noopener noreferrer">
          <span>kosame</span>
        </a>
        <span> | </span>
        <a href="https://github.com/khk4912/Cheese-PIP" target="_blank" rel="noopener noreferrer">
          <span>GitHub</span>
        </a>
      </p>
      <p className="disclaimer">
        Cheese-PIP는 치지직(chzzk)과 관련이 없는 개인 프로젝트입니다.{'\n'}
        치지직(chzzk)은 네이버 주식회사의 상표입니다.
      </p>
    </footer>
  )
}
