import { useSyncExternalStore } from 'react'

function getPathname() {
  return window.location.pathname
}

function subscribe(onChange: () => void) {
  const navigation = window.navigation
  const observer = navigation ? null : new MutationObserver(onChange)

  navigation?.addEventListener('currententrychange', onChange)
  observer?.observe(document.body, { childList: true, subtree: true })
  window.addEventListener('popstate', onChange)

  return () => {
    navigation?.removeEventListener('currententrychange', onChange)
    observer?.disconnect()
    window.removeEventListener('popstate', onChange)
  }
}

export function usePathname() {
  return useSyncExternalStore(subscribe, getPathname)
}
