import { useEffect, useRef } from 'react'

/**
 * Returns a ref whose `.current` is a normalised scroll progress (0 → 1).
 * Uses a ref (not state) so updates never cause re-renders — the 3D canvas
 * reads it every frame via useFrame().
 */
export function useScrollProgress() {
  const scrollY = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      scrollY.current = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return scrollY
}
