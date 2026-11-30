import { projects } from '../data/projects'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer__grid">
        <div className="footer__brand">
          <a className="brand" href="#top">
            <span className="brand__mark" aria-hidden="true">
              <svg viewBox="0 0 64 64" width="26" height="26">
                <path className="brand__ring" d="M32 8 L52.78 20 L52.78 44 L32 56 L11.22 44 L11.22 20 Z" />
                <circle className="brand__dot" cx="32" cy="32" r="6.5" />
              </svg>
            </span>
            <span className="brand__word">Sokeri</span>
            <span className="brand__badge">Labs</span>
          </a>
          <p>Six small tools for type 1 diabetes, built to keep your data where it belongs.</p>
        </div>

        <div className="footer__projects">
          <span className="footer__col-title">The six</span>
          <ul>
            {projects.map((project) => (
              <li key={project.id}>
                <a href={project.live} target="_blank" rel="noreferrer">
                  {project.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__meta">
          <span>© {new Date().getFullYear()} Sokeri Labs</span>
          <span>Built in Espoo, Finland</span>
          <a href="https://github.com/ErdalBirinci/SokeriLabs/blob/main/LICENSE" target="_blank" rel="noreferrer">
            MIT-licensed
          </a>
          <a href="./disclaimer.html">Disclaimer</a>
          <a href="./privacy.html">Privacy &amp; accessibility</a>
        </div>
      </div>

      <div className="shell footer__legal">
        <p>
          The six projects are personal, independent and educational. None of them is a medical device or
          a dosing calculator, and nothing on this site is medical advice. Always follow the plan from your
          diabetes team; in an emergency, contact your local emergency number. This site sets no cookies,
          runs no analytics and loads nothing from third parties; the privacy notice explains what the
          hosting provider logs, your rights under the GDPR, and how to reach the publisher.
        </p>
      </div>
    </footer>
  )
}
