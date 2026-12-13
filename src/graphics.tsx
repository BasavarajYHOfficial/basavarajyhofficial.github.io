import { useEffect, useRef } from 'react'
import { bounds, track } from './track'

export function Circuit() {
  const path = useRef<SVGPathElement>(null)
  const dot = useRef<SVGCircleElement>(null)
  useEffect(() => {
    const outline = path.current!
    const length = outline.getTotalLength()
    function sync() {
      const progress = Math.min(
        1,
        Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)),
      )
      const pos = outline.getPointAtLength(length * progress)
      dot.current?.setAttribute('cx', String(pos.x))
      dot.current?.setAttribute('cy', String(pos.y))
      outline.style.strokeDashoffset = String(1 - progress)
    }
    const observer = new ResizeObserver(sync)
    observer.observe(document.body)
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    sync()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])
  return (
    <svg viewBox={bounds} className="circuit" aria-label="Spa-Francorchamps scroll progress" role="img">
      <path d={track} fill="none" stroke="#aaa5a5" strokeWidth="3" strokeLinejoin="round" />
      <path
        ref={path}
        d={track}
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset="1"
        fill="none"
        stroke="#ff454a"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle ref={dot} r="9" fill="#ff303a" />
    </svg>
  )
}

const prices = [
  122, 111, 118, 105, 94, 109, 86, 79, 65, 59, 75, 68, 72, 86, 75, 98, 102, 89, 76, 68, 51, 36, 57, 43,
  29, 23, 32, 14,
]
export function Market() {
  return (
    <svg viewBox="0 0 204 156" className="work-art market-art" aria-hidden="true">
      <defs>
        <pattern id="lines" width="35" height="30" patternUnits="userSpaceOnUse">
          <path d="M0 30V0H35" stroke="#605959" strokeDasharray="3 4" fill="none" />
        </pattern>
      </defs>
      <rect x="0" width="204" height="156" fill="url(#lines)" />
      {prices.slice(1).map((end, i) => {
        const start = prices[i],
          up = start > end
        const y = Math.min(start, end),
          height = Math.abs(end - start)
        return (
          <g key={i} transform={'translate(' + (i * 7.4 + 6) + ' ' + y + ')'} opacity={up ? 0.94 : 0.62}>
            <path
              d={'M0 -' + (3 + (i % 5)) + 'V' + (height + 4 + (i % 7))}
              stroke="#d7d2ce"
              strokeWidth=".9"
            />
            <rect x="-2" width="4" height={height} fill={up ? '#e4dfda' : '#85817e'} />
          </g>
        )
      })}
      <path
        d="M2 131Q9 135 21 128 T56 103 C84 76 90 99 106 101 S133 110 153 94 S184 57 202 57"
        stroke="#ff3039"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}
