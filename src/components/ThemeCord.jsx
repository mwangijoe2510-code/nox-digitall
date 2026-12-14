import { useCallback, useEffect, useRef, useState } from 'react'

// A gold pull-cord that flips the whole site between the classic NOX look ("day")
// and a full night mode. Drag it down, click it, or press Enter. The choice is remembered.
const KEY = 'nox-mode'

function readMode() {
  try {
    return localStorage.getItem(KEY) === 'night' ? 'night' : 'day'
  } catch {
    return 'day'
  }
}

export default function ThemeCord() {
  const [mode, setMode] = useState(readMode)
  const [pull, setPull] = useState(0)
  const [swing, setSwing] = useState(0)
  const drag = useRef({ y0: null, moved: 0 })
  const raf = useRef(0)

  useEffect(() => {
    document.documentElement.dataset.mode = mode
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', mode === 'night' ? '#050505' : '#0a0a0a')
    try {
      localStorage.setItem(KEY, mode)
    } catch {
      /* private mode: fine */
    }
  }, [mode])

  const toggle = useCallback(() => {
    const root = document.documentElement
    root.classList.add('mode-fade')
    setMode((m) => (m === 'night' ? 'day' : 'night'))
    setSwing((s) => s + 1)
    setTimeout(() => root.classList.remove('mode-fade'), 900)
  }, [])

  const spring = useCallback((from) => {
    cancelAnimationFrame(raf.current)
    let p = from
    let v = 0
    const step = () => {
      v += -p * 0.22 - v * 0.12
      p += v
      if (Math.abs(p) > 0.3 || Math.abs(v) > 0.3) {
        setPull(p)
        raf.current = requestAnimationFrame(step)
      } else setPull(0)
    }
    raf.current = requestAnimationFrame(step)
  }, [])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const down = (e) => {
    cancelAnimationFrame(raf.current)
    drag.current = { y0: e.clientY, moved: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (drag.current.y0 == null) return
    const dy = e.clientY - drag.current.y0
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dy))
    setPull(Math.max(0, Math.min(48, dy)))
  }
  const up = () => {
    if (drag.current.y0 == null) return
    const d = pull
    const moved = drag.current.moved
    drag.current.y0 = null
    if (d > 16 || moved < 5) toggle()
    spring(d)
  }

  return (
    <button
      type="button"
      className="cord"
      key={swing}
      data-swing={swing > 0 ? '1' : '0'}
      aria-label={mode === 'night' ? 'Pull the cord for the classic look' : 'Pull the cord for night mode'}
      aria-pressed={mode === 'night'}
      style={{ '--pull': pull + 'px' }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        drag.current.y0 = null
        spring(pull)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggle()
        }
      }}
    >
      <span className="cord-line" />
      <span className="cord-bead" />
      <span className="cord-tip mono">{mode === 'night' ? 'Day' : 'Night'}</span>
    </button>
  )
}
