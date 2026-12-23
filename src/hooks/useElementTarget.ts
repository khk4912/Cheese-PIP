import { useCallback, useEffect, useState } from 'react'

export function useElementTarget(selector: string) {
  const find = useCallback(() => document.querySelector(selector), [selector])
  const [target, setTarget] = useState<Element | null>(find)

  useEffect(() => {
    if (target) return

    const observer = new MutationObserver(() => {
      if (find()) {
        setTarget(find())
        observer.disconnect()
      }
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributeFilter: ['class'],
    })

    return () => observer.disconnect()
  }, [target, find])

  return target
}
