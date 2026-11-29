import { useEffect, useRef } from 'react'
import { createConstellation } from '../scene/constellation'
import { projects } from '../data/projects'

type Props = { onSelect?: (index: number) => void }

export default function HeroCanvas({ onSelect }: Props) {
  const holder = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const activeIndex = useRef(-1)
  const selectRef = useRef(onSelect)
  selectRef.current = onSelect

  useEffect(() => {
    if (!holder.current) return

    const handleHover = (index: number, x: number, y: number) => {
      const node = label.current
      if (!node) return

      if (index < 0) {
        node.dataset.visible = 'false'
        activeIndex.current = -1
        return
      }

      if (index !== activeIndex.current) {
        activeIndex.current = index
        const project = projects[index]
        node.style.setProperty('--node-color', project.accent)
        const name = node.querySelector('.hero-node-label__name')
        const discipline = node.querySelector('.hero-node-label__discipline')
        if (name) name.textContent = project.name
        if (discipline) discipline.textContent = project.discipline
        node.dataset.visible = 'true'
      }

      node.style.transform = `translate(${x}px, ${y}px)`
    }

    const handle = createConstellation(holder.current, {
      onSelect: (index) => selectRef.current?.(index),
      onHover: handleHover,
    })
    return () => handle.dispose()
  }, [])

  return (
    <div className="hero-canvas" ref={holder}>
      <span className="hero-node-label" ref={label} data-visible="false" aria-hidden="true">
        <i className="hero-node-label__dot" />
        <b className="hero-node-label__name" />
        <span className="hero-node-label__discipline" />
      </span>
    </div>
  )
}
