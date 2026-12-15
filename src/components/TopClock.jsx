import { useEffect, useState } from 'react'
import { brand } from '../data.js'

// Slim fixed bar: live date + time (visitor's own timezone), availability on the left.
const dateFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
const tzName = () => {
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZoneName: 'short' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value || ''
  } catch {
    return ''
  }
}

export default function TopClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let t
    const tick = () => {
      setNow(new Date())
      t = setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
    }
    tick()
    const vis = () => !document.hidden && setNow(new Date())
    document.addEventListener('visibilitychange', vis)
    return () => {
      clearTimeout(t)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [])
  return (
    <div className="topbar" role="timer" aria-label="Current date and time">
      <div className="topbar-in">
        <span className="tb-live">
          <i /> Taking new projects <b>·</b> <em>{brand?.phone || '+254 715 404 194'}</em>
        </span>
        <span className="tb-clock">
          <span className="tb-date">{dateFmt.format(now)}</span>
          <b className="tb-dot">·</b>
          <time dateTime={now.toISOString()} className="tb-time">
            {timeFmt.format(now)}
          </time>
          <small className="tb-tz">{tzName()}</small>
        </span>
      </div>
    </div>
  )
}
