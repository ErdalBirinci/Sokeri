import { Suspense, lazy, useEffect, useState } from 'react'
import { projects } from '../data/projects'

const HeroCanvas = lazy(() => import('./HeroCanvas'))

const meta = [
  { value: String(projects.length).padStart(2, '0'), label: 'Tools' },
  { value: '00', label: 'Accounts' },
  { value: '00', label: 'Servers' },
  { value: 'MIT', label: 'Licence' },
]

function Counter({ value }: { value: string }) {
  const numeric = /^\d{1,2}$/.test(value)
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    if (!numeric) {
      setDisplay(value)
      return
    }
    const target = Number(value)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) {
      setDisplay(value)
      return
    }

    const start = performance.now()
    let frame = 0
    const guard = window.setTimeout(() => setDisplay(value), 1400)
    setDisplay('00')
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 950)
      const eased = 1 - (1 - progress) ** 3
      setDisplay(String(Math.round(eased * target)).padStart(2, '0'))
      if (progress < 1) frame = requestAnimationFrame(tick)
      else window.clearTimeout(guard)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(guard)
    }
  }, [value, numeric])

  return <>{display}</>
}

type Props = { onSelect: (id: string) => void }

export default function Hero({ onSelect }: Props) {
  return (
    <section className="hero" id="top">
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__inner shell">
        <div className="hero__copy">
          <p className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            Small tools · type 1 diabetes
          </p>

          <h1 className="hero__title">
            Small tools for type&nbsp;1.
            <br />
            Not one of them
            <br />
            phones <em>home</em>.
          </h1>

          <p className="hero__lede">
            From an Android Auto cockpit to a lock screen a stranger can read: small, explainable tools
            for the decisions type 1 diabetes makes you repeat every day. No accounts, no analytics,
            nothing uploaded — none of them has a server to upload to.
          </p>

          <div className="hero__actions">
            <a className="btn btn--primary" href="#projects">
              See every tool
              <span aria-hidden="true">↓</span>
            </a>
            <a className="btn btn--ghost" href="#finder">
              Find your tool
            </a>
          </div>

          <p className="hero__hint">
            Or tap a node to open its project.
          </p>
        </div>

        <div className="hero__stage">
          <Suspense fallback={<div className="hero-canvas hero-canvas--idle" aria-hidden="true" />}>
            <HeroCanvas onSelect={(index) => onSelect(projects[index].id)} />
          </Suspense>
          <div className="hero__stage-label hero__stage-label--a">
            <span aria-hidden="true" />
            Reads your CGM
          </div>
          <div className="hero__stage-label hero__stage-label--b">
            <span aria-hidden="true" />
            Stays on device
          </div>
        </div>
      </div>

      <div className="hero__meta shell">
        {meta.map((item) => (
          <div className="hero__meta-item" key={item.label}>
            <span className="hero__meta-value">
              <Counter value={item.value} />
            </span>
            <span className="hero__meta-label">{item.label}</span>
          </div>
        ))}
        <a className="hero__scroll" href="#mission">
          <span className="hero__scroll-line" aria-hidden="true" />
          Scroll
        </a>
      </div>
    </section>
  )
}
