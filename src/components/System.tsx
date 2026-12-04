import { useEffect, useRef } from 'react'
import { projects } from '../data/projects'
import TIRChart from './TIRChart'
import DataMatrix from './DataMatrix'

const points = [
  {
    title: 'No accounts, anywhere',
    body: 'Not one of them asks for an email, a password or a profile. Your readings live in localStorage, IndexedDB, your own Nightscout server, or an encrypted file you keep.',
  },
  {
    title: 'No servers of mine',
    body: 'No analytics, no ads, no backend to breach. When a tool reaches the network it is to your sensor provider or your own Nightscout — never to a server of mine.',
  },
  {
    title: 'It says what it is not',
    body: 'Every project names its limits: not a medical device, not a dosing calculator. SokeriQuest even publishes the equations its model simplifies.',
  },
]

const RADIUS = 168
const CENTER = 240

export default function System() {
  const svg = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const element = svg.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.style.setProperty('--dash', '0')
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const rect = element.getBoundingClientRect()
      const start = window.innerHeight * 0.94
      const end = window.innerHeight * 0.42
      const progress = (start - rect.top) / Math.max(1, start - end)
      const clamped = Math.min(1, Math.max(0, progress))
      element.style.setProperty('--dash', (1 - clamped).toFixed(3))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const nodes = projects.map((project, index) => {
    const angle = (index / projects.length) * Math.PI * 2 - Math.PI / 2
    return {
      ...project,
      x: CENTER + Math.cos(angle) * RADIUS,
      y: CENTER + Math.sin(angle) * RADIUS,
    }
  })

  const hexPoints = nodes.map((node) => `${node.x},${node.y}`).join(' ')
  const hexPath = `M${hexPoints.replace(/ /g, ' L')} Z`
  const spokePath = nodes.map((node) => `M240 240L${node.x} ${node.y}`).join(' ')

  return (
    <section className="section system" id="system" data-num="04">
      <div className="shell">
        <div className="system__grid">
          <div className="system__copy">
            <p className="eyebrow reveal">
              <span className="eyebrow__dot" aria-hidden="true" />
              04 — The shared spine
            </p>
            <h2 className="h2 reveal">
              Separate tools.
              <br />
              One <em>stubborn</em> set of rules.
            </h2>
            <p className="system__lede reveal">
              Nothing is shared between the projects except the philosophy — each one can be installed, used
              and deleted without leaving anything of yours behind.
            </p>

            <ul className="system__list">
              {points.map((point) => (
                <li className="reveal" key={point.title}>
                  <h3>{point.title}</h3>
                  <p>{point.body}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="system__visual reveal" aria-hidden="true">
            <svg viewBox="0 0 480 480" role="presentation" ref={svg}>
              <defs>
                <radialGradient id="coreFill" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#0b7f6b" stopOpacity="0.3" />
                  <stop offset="60%" stopColor="#0b7f6b" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#0b7f6b" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="ringStroke" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#0b7f6b" stopOpacity="0.55" />
                  <stop offset="55%" stopColor="#5646be" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#9a610f" stopOpacity="0.4" />
                </linearGradient>
              </defs>

              <circle cx="240" cy="240" r="200" className="system__orbit" strokeDasharray="1 7" />
              <circle cx="240" cy="240" r="196" fill="url(#coreFill)" />
              <path
                d={hexPath}
                fill="none"
                stroke="url(#ringStroke)"
                strokeWidth="1.2"
                pathLength={1}
                className="system__hex"
              />

              <path d={spokePath} className="system__spoke" pathLength={1} />

              <circle cx="240" cy="240" r="30" className="system__core-disc" />
              <text x="240" y="236" textAnchor="middle" className="system__svg-core">
                {projects.length}
              </text>
              <text x="240" y="252" textAnchor="middle" className="system__svg-core-label">
                NO SERVER
              </text>

              {nodes.map((node) => (
                <g key={node.id}>
                  <circle cx={node.x} cy={node.y} r="13" className="system__node-disc" stroke={node.accent} strokeOpacity="0.55" />
                  <circle cx={node.x} cy={node.y} r="3.6" fill={node.accent} />
                  <text x={node.x} y={node.y + 32} textAnchor="middle" className="system__svg-label">
                    {node.name}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="system__extra">
          <div className="demo reveal">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Try the maths
            </p>
            <h3 className="demo__title">Move the band. Watch time in range change.</h3>
            <p className="demo__lede">
              The same rule sits underneath SokeriReport and SokeriExtension: a target band, and a
              percentage that only means something once you know where the band is.
            </p>
            <TIRChart />
          </div>

          <DataMatrix />
        </div>
      </div>
    </section>
  )
}
