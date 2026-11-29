import { projects } from '../data/projects'

export default function DataMatrix() {
  return (
    <div className="matrix">
      <div className="matrix__head">
        <h3>Where the data lives</h3>
        <p>No tool on this page asks for an account. This is what each one stores, and what leaves.</p>
      </div>

      <ul className="matrix__rows">
        {projects.map((project) => (
          <li key={project.id} style={{ ['--accent' as string]: project.accent }}>
            <a href={`#${project.id}`}>
              <span className="matrix__name">
                <i aria-hidden="true" />
                {project.name}
              </span>
              <span className="matrix__store">{project.storage}</span>
              <span className={`matrix__badge${project.leavesDevice === 'No' ? ' is-no' : ''}`}>
                {project.leavesDevice === 'No' ? 'Stays put' : project.leavesDevice}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
