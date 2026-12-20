import { Suspense, lazy, useEffect, useState } from 'react'
import HeroX from '../components/HeroX.jsx'
import { Manifesto } from '../components/Showcase.jsx'
import { useDocTitle } from '../components/shared.jsx'

const HomeRest = lazy(() => import('./HomeRest.jsx'))

// The hero and the manifesto render at once; the rest of the page streams in right after the first paint.
export default function Home({ ready }) {
  useDocTitle('')
  const [go, setGo] = useState(() => typeof location !== 'undefined' && !!location.hash)
  useEffect(() => {
    if (go) return
    const ric = window.requestIdleCallback || ((f) => setTimeout(f, 120))
    const cic = window.cancelIdleCallback || clearTimeout
    const id = ric(() => setGo(true), { timeout: 700 })
    const early = () => setGo(true)
    window.addEventListener('scroll', early, { once: true, passive: true })
    window.addEventListener('pointerdown', early, { once: true, passive: true })
    return () => { cic(id); window.removeEventListener('scroll', early); window.removeEventListener('pointerdown', early) }
  }, [go])
  return (
    <>
      <HeroX ready={ready} />
      <Manifesto />
      {go ? (
        <Suspense fallback={<div className="home-rest-ph" aria-hidden="true" />}>
          <HomeRest />
        </Suspense>
      ) : <div className="home-rest-ph" aria-hidden="true" />}
    </>
  )
}
