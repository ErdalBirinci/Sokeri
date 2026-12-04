const pillars = [
  {
    title: 'No account, by design',
    body: 'Every tool works the first time you open it. Nothing to verify, nothing to sync, nothing to forget the password for.',
  },
  {
    title: 'Numbers you can argue with',
    body: 'Deterministic engines, visible formulas, and confidence shown as a sample size instead of a mood.',
  },
  {
    title: 'Free, and MIT-licensed',
    body: 'Open repositories. Fork them, translate them, or send the improvement back.',
  },
]

export default function Mission() {
  return (
    <section className="section mission" id="mission" data-num="01">
      <div className="shell">
        <p className="eyebrow reveal">
          <span className="eyebrow__dot" aria-hidden="true" />
          01 — The idea
        </p>

        <div className="mission__head">
          <h2 className="h2 reveal">
            Built for the parts of the day
            <br />
            nobody <em>sees</em>.
          </h2>

          <div className="mission__copy reveal">
            <p>
              Type 1 diabetes is a few hundred decisions a day: at 80 km/h, before training, three hours
              after a late dinner, in an appointment that lasts fifteen minutes.
            </p>
            <p>
              Each of these tools takes one of those decisions and makes it legible. Most run in a browser,
              a few install like an app, and one lives on a car screen — none of them asks for an account.
            </p>
          </div>
        </div>

        <div className="mission__pillars">
          {pillars.map((pillar, index) => (
            <article className="pillar reveal" key={pillar.title} style={{ transitionDelay: `${index * 90}ms` }}>
              <span className="pillar__index">0{index + 1}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
