import { contact } from '../data/contact'

export default function Closing() {
  return (
    <section className="section closing" id="contact" data-num="06">
      <div className="closing__glow" aria-hidden="true" />
      <div className="shell closing__inner">
        <p className="eyebrow reveal">
          <span className="eyebrow__dot" aria-hidden="true" />
          06 — Contact
        </p>

        <h2 className="closing__title reveal">
          Everything is free.
          <br />
          Everything is <em>open</em>.
        </h2>

        <p className="closing__lede reveal">
          Six tools built in Espoo, Finland, for people who live with type 1 diabetes and the people who
          look after them. If something here is useful, or you would like to translate one of them, get in
          touch.
        </p>

        <div className="closing__actions reveal">
          {contact.email ? (
            <a className="btn btn--primary" href={`mailto:${contact.email}`}>
              Email
              <span aria-hidden="true">↗</span>
            </a>
          ) : null}
          <a
            className={`btn ${contact.email ? 'btn--ghost' : 'btn--primary'}`}
            href={contact.github}
            target="_blank"
            rel="noreferrer"
          >
            GitHub
            <span aria-hidden="true">↗</span>
          </a>
          <a className="btn btn--ghost" href={contact.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
            <span aria-hidden="true">↗</span>
          </a>
          <a className="btn btn--ghost" href={contact.site} target="_blank" rel="noreferrer">
            grchub.eu
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="closing__notes reveal">
          <div>
            <span className="closing__note-label">Built for</span>
            <p>People with type 1 diabetes, their families, and the clinicians who see them for fifteen minutes.</p>
          </div>
          <div>
            <span className="closing__note-label">Licence</span>
            <p>MIT across all six repositories. Free to use, fork and adapt — translation welcome.</p>
          </div>
          <div>
            <span className="closing__note-label">Not</span>
            <p>A medical device, a dosing calculator, or a replacement for your care team.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
