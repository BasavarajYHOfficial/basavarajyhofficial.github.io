import { useEffect, useRef } from 'react'

export function Garage() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const stage = ref.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let cleanup: (() => void) | undefined
    let cancelled = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || reduced.matches) return
        observer.disconnect()
        import('./mechanics')
          .then(({ mount }) => {
            if (!cancelled && !reduced.matches && !cleanup) {
              cleanup = mount(stage)
              if (!cleanup) stage.classList.add('unavailable')
            }
          })
          .catch(() => {
            stage.classList.add('unavailable')
          })
      },
      { rootMargin: '500px' },
    )
    function setup() {
      cleanup?.()
      cleanup = undefined
      stage.classList.remove('loaded', 'unavailable')
      observer.disconnect()
      if (!reduced.matches) observer.observe(stage)
    }
    setup()
    reduced.addEventListener('change', setup)
    return () => {
      cancelled = true
      cleanup?.()
      observer.disconnect()
      reduced.removeEventListener('change', setup)
    }
  }, [])
  return (
    <div className="garage" ref={ref} aria-hidden="true">
      <div className="floor" />
      <canvas />
    </div>
  )
}
