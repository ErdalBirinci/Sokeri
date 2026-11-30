import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { Project } from '../data/projects'

type Props = {
  project: Project
  focused: boolean
  onOpen: (id: string) => void
  onHover?: (id: string | null) => void
}

export default function ProjectCard({ project, focused, onOpen, onHover }: Props) {
  const card = useRef<HTMLElement>(null)

  // The hub is the only page that knows all six tools, so it asks each one's own
  // status.json what is deployed. A missing or unreadable file simply means no
  // chip: the card must never depend on another repository being reachable.
  const [version, setVersion] = useState<string | null>(null)
  useEffect(() => {
    let cancelled = false
    fetch(`${project.live}status.json`, { cache: 'no-cache' })
      .then((response) => (response.ok ? response.json() : null))
      .then((status) => {
        if (!cancelled && typeof status?.version === 'string') setVersion(status.version)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [project.live])

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const element = card.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = element.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    element.style.setProperty('--mx', `${x * 100}%`)
    element.style.setProperty('--my', `${y * 100}%`)
    element.style.setProperty('--rx', `${(0.5 - y) * 5}deg`)
    element.style.setProperty('--ry', `${(x - 0.5) * 5}deg`)
  }

  const onPointerLeave = () => {
    const element = card.current
    onHover?.(null)
    if (!element) return
    element.style.setProperty('--rx', '0deg')
    element.style.setProperty('--ry', '0deg')
    element.style.setProperty('--mx', '50%')
    element.style.setProperty('--my', '0%')
  }

  const warmGallery = () => {
    project.preview.slice(1).forEach((shot) => {
      const image = new Image()
      image.src = shot.src
    })
  }

  return (
    <article
      className={`card${focused ? ' is-focus' : ''}`}
      id={project.id}
      ref={card}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerEnter={() => onHover?.(project.id)}
      onFocus={() => onHover?.(project.id)}
      onBlur={() => onHover?.(null)}
      onMouseEnter={warmGallery}
      style={{ ['--accent' as string]: project.accent, ['--accent-soft' as string]: project.accentSoft }}
    >
      <div className="card__glow" aria-hidden="true" />

      <button className="card__media" type="button" onClick={() => onOpen(project.id)}>
        {/* The name comes from the button's own text, so the visible chip stays part
            of it; an aria-label that replaced the text failed the accessible-name check. */}
        <span className="sr-only">Open {project.name} interface preview</span>
        <span className="card__media-frame">
          <img className="card__media-shot" src={project.preview[0]?.src} alt="" loading="lazy" decoding="async" />
        </span>
        <span className="card__media-shade" aria-hidden="true" />
        <span className="card__media-chip">
          {project.preview.length} {project.preview.length === 1 ? 'screen' : 'screens'}
        </span>
        <span className="card__media-cta" aria-hidden="true">
          View interface
        </span>
      </button>

      <div className="card__body">
        <header className="card__head">
          <span className="card__index">{project.index}</span>
          <span className="card__discipline">
            {project.discipline}
            {version ? <span className="card__version">v{version}</span> : null}
          </span>
        </header>

        <h3 className="card__title">{project.name}</h3>
        <p className="card__tagline">{project.tagline}</p>
        <p className="card__platform">{project.platform}</p>
        <p className="card__desc">{project.description}</p>

        <ul className="card__features">
          {project.features.map((feature) => (
            <li key={feature}>
              <span className="card__bullet" aria-hidden="true" />
              {feature}
            </li>
          ))}
        </ul>

        <footer className="card__foot">
          <ul className="card__tags">
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          <div className="card__links">
            <a className="card__link" href={project.tryLink} target="_blank" rel="noreferrer">
              Try it <span aria-hidden="true">↗</span>
            </a>
            <a className="card__link card__link--muted" href={project.repo} target="_blank" rel="noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </footer>
      </div>
    </article>
  )
}
