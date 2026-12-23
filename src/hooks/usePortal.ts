import { useLayoutEffect, useMemo } from 'react'
import { useElementTarget } from './useElementTarget'

/*
before: target의 이전 형제 요소로 삽입
prepend: target의 첫 번째 자식 요소로 삽입
append: target의 마지막 자식 요소로 삽입
after: target의 다음 형제 요소로 삽입
*/
const positions = {
  before: 'beforebegin',
  prepend: 'afterbegin',
  append: 'beforeend',
  after: 'afterend',
} as const

export interface PortalOptions {
  id: string
  target: string
  position: keyof typeof positions
}

export function usePortal({ id, target, position }: PortalOptions) {
  const element = useElementTarget(target)
  const container = useMemo(() => {
    const div = document.createElement('div')
    div.id = id
    div.dataset.cheesePortal = ''
    div.style.display = 'contents'

    return div
  }, [id])

  useLayoutEffect(() => {
    if (!element) return

    const attach = () => element.insertAdjacentElement(positions[position], container)
    attach()

    const observer = new MutationObserver(() => {
      if (element.isConnected && !container.isConnected) attach()
    })

    const parent = container.parentElement
    if (parent) observer.observe(parent, { childList: true })

    return () => {
      observer.disconnect()
      container.remove()
    }
  }, [element, container, position])

  return element ? container : null
}
