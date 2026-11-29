import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Project } from '../data/projects'

type Props = {
  project: Project | null
  onClose: () => void
}

export default function ProjectModal({ project, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [imageIndex, setImageIndex] = useState(0)
  const [shape, setShape] = useState<'wide' | 'phone'>('wide')
  const [zoomed, setZoomed] = useState(false)

  useEffect(() => {
    const node = dialog.current
    if (!node) return
    if (project) {
      setImageIndex(0)
      if (!node.open) node.showModal()
      document.body.classList.add('is-locked')
    } else if (node.open) {
      node.close()
    }
    return () => {
      document.body.classList.remove('is-locked')
    }
  }, [project])

  const shots = project?.preview ?? []
  const current = shots[imageIndex]

  const step = (direction: number) => {
    if (!shots.length) return
    setZoomed(false)
    setImageIndex((index) => (index + direction + shots.length) % shots.length)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'Escape' && zoomed) {
      event.preventDefault()
      setZoomed(false)
      return
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    }
  }

  return (
    <dialog
      ref={dialog}
      className="modal"
      onClose={onClose}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        if (zoomed) {
          event.preventDefault()
          setZoomed(false)
        }
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
      aria-label={project ? `${project.name} preview` : 'Project preview'}
    >
      {project ? (
        <div className="modal__panel" style={{ ['--accent' as string]: project.accent }}>
          <header className="modal__head">
            <span className="modal__index">{project.index}</span>
            <span className="modal__discipline">{project.discipline}</span>
            <button className="modal__close" type="button" onClick={onClose} aria-label="Close preview">
              ✕
            </button>
          </header>

          <div className="modal__grid">
            <figure className={`modal__media${zoomed ? ' is-zoomed' : ''}`}>
              {current ? (
                <div className={`shot shot--${shape}`}>
                  {shape === 'wide' ? (
                    <span className="shot__chrome" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <em>{project.name.toLowerCase()}</em>
                    </span>
                  ) : null}
                  <button
                    type="button"
                    className="shot__zoom"
                    onClick={() => setZoomed((value) => !value)}
                    aria-label={zoomed ? 'Zoom out' : 'Zoom in on this screenshot'}
                  >
                    <img
                      src={current.src}
                      alt={`${project.name}: ${current.caption}`}
                      onLoad={(event) =>
                        setShape(
                          event.currentTarget.naturalWidth >= event.currentTarget.naturalHeight
                            ? 'wide'
                            : 'phone',
                        )
                      }
                    />
                  </button>
                  {zoomed ? (
                    <button
                      type="button"
                      className="shot__exit"
                      onClick={() => setZoomed(false)}
                      aria-label="Zoom out"
                    >
                      ✕
                    </button>
                  ) : null}
                </div>
              ) : (
                <div className="modal__media-empty">No screenshots yet</div>
              )}

              {shots.length > 1 ? (
                <>
                  <button
                    className="modal__nav modal__nav--prev"
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous screenshot"
                  >
                    ←
                  </button>
                  <button
                    className="modal__nav modal__nav--next"
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next screenshot"
                  >
                    →
                  </button>
                </>
              ) : null}

              <figcaption>
                <span>{current?.caption}</span>
                <span className="modal__counter">
                  {shots.length > 1 ? `${imageIndex + 1} / ${shots.length}` : '1 screen'}
                </span>
              </figcaption>
            </figure>

            <div className="modal__body">
              <h3 className="modal__title">{project.name}</h3>
              <p className="modal__tagline">{project.tagline}</p>
              <p className="modal__platform">{project.platform}</p>
              <p className="modal__desc">{project.description}</p>

              <ul className="modal__features">
                {project.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>

              <p className="modal__note">
                Your data: {project.storage}. Leaves your device: {project.leavesDevice}.
              </p>

              <div className="modal__links">
                <a className="btn btn--primary" href={project.tryLink} target="_blank" rel="noreferrer">
                  Try it <span aria-hidden="true">↗</span>
                </a>
                <a className="btn btn--ghost" href={project.docsLink} target="_blank" rel="noreferrer">
                  How it works
                </a>
                <a className="modal__textlink" href={project.repo} target="_blank" rel="noreferrer">
                  GitHub ↗
                </a>
                <a className="modal__textlink" href={project.live} target="_blank" rel="noreferrer">
                  Landing page ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
