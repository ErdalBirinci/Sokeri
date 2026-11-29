import { useCallback, useEffect, useRef, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Mission from './components/Mission'
import ToolFinder from './components/ToolFinder'
import Projects from './components/Projects'
import System from './components/System'
import Approach from './components/Approach'
import Closing from './components/Closing'
import Footer from './components/Footer'
import ProjectModal from './components/ProjectModal'
import { projectById, projects } from './data/projects'

export default function App() {
  const [focusId, setFocusId] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const highlightTimer = useRef<number | undefined>(undefined)

  const select = useCallback((id: string) => {
    const element = document.getElementById(id)
    if (!element) return
    setFocusId(id)
    window.history.replaceState(null, '', `#${id}`)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    element.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
    window.clearTimeout(highlightTimer.current)
    highlightTimer.current = window.setTimeout(() => setFocusId(null), 2800)
  }, [])

  useEffect(() => {
    const applyHash = () => {
      const id = decodeURIComponent(window.location.hash.replace('#', ''))
      if (projects.some((project) => project.id === id)) {
        window.setTimeout(() => select(id), 260)
      }
    }
    if (window.location.hash) applyHash()
    window.addEventListener('hashchange', applyHash)
    return () => window.removeEventListener('hashchange', applyHash)
  }, [select])

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal'))

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-in'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduced || coarse) return

    const buttons = Array.from(document.querySelectorAll<HTMLElement>('.btn--primary'))
    const cleanups = buttons.map((button) => {
      const move = (event: PointerEvent) => {
        const rect = button.getBoundingClientRect()
        const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.06
        const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.12
        button.style.transform = `translate(${Math.max(-6, Math.min(6, dx))}px, ${Math.max(-4, Math.min(4, dy))}px)`
      }
      const leave = () => {
        button.style.transform = ''
      }
      button.addEventListener('pointermove', move)
      button.addEventListener('pointerleave', leave)
      return () => {
        button.removeEventListener('pointermove', move)
        button.removeEventListener('pointerleave', leave)
      }
    })

    return () => cleanups.forEach((cleanup) => cleanup())
  }, [])

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main id="main">
        <Hero onSelect={select} />
        <Marquee />
        <Mission />
        <ToolFinder onOpen={setActiveId} />
        <Projects focusId={focusId} onOpen={setActiveId} />
        <System />
        <Approach />
        <Closing />
      </main>
      <Footer />
      <ProjectModal project={projectById(activeId) ?? null} onClose={() => setActiveId(null)} />
    </div>
  )
}
