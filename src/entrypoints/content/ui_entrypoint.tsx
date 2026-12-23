import { inject } from '@/utils/inject'
import { OptionProvider } from '@/providers/OptionProvider'
import { PlayerButtonsRenderer } from '@/components/PlayerButtons'
import { usePathname } from '@/hooks/usePathname'

function App() {
  const pathname = usePathname()
  const isPlayerPage = /^\/(live|video)\//.test(pathname)
  if (!isPlayerPage) return null

  return (
    <OptionProvider>
      <PlayerButtonsRenderer key={pathname} />
    </OptionProvider>
  )
}

export function RenderUI() {
  const container = document.createElement('div')
  container.id = 'cheese-pip-ui-root'
  document.body.appendChild(container)

  const root = inject(<App />, container)

  return () => {
    root.unmount()
    container.remove()
  }
}
