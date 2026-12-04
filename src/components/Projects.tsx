import { useState } from 'react'
import { projects } from '../data/projects'
import ProjectCard from './ProjectCard'

type Props = {
  focusId: string | null
  onOpen: (id: string) => void
}

export default function Projects({ focusId, onOpen }: Props) {
  const [accent, setAccent] = useState<string | null>(null)

  return (
    <section
      className="section projects"
      id="projects"
      data-num="03"
      style={accent ? { ['--section-accent' as string]: accent } : undefined}
    >
      <div className="shell">
        <div className="projects__head">
          <div>
            <p className="eyebrow reveal">
              <span className="eyebrow__dot" aria-hidden="true" />
              03 — The tools
            </p>
            <h2 className="h2 reveal">
              Small tools, each owning
              <br />
              <em>one</em> moment.
            </h2>
          </div>
          <p className="projects__intro reveal">
            Independently useful, deliberately small: a cockpit, a toolbar, a session plan, a meal memory,
            a clinic report, a day you can replay, and a lock screen that speaks for you. Open any card to
            look inside.
          </p>
        </div>

        <div className="projects__grid">
          {projects.map((project) => (
            <ProjectCard
              project={project}
              key={project.id}
              focused={focusId === project.id}
              onOpen={onOpen}
              onHover={(id) => setAccent(id ? project.accent : null)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
