const principles = [
  {
    title: 'Privacy as architecture, not a promise',
    body: 'There is no backend to leak and no analytics to sell. SokeriReport uploads zero bytes; SokeriQuest runs on plain HTML with no dependencies at all.',
  },
  {
    title: 'Deterministic over clever',
    body: 'The same input gives the same plan in SokeriSport, and a SokeriQuest day replays exactly. If you disagree with a number, you can trace the step that produced it.',
  },
  {
    title: 'Confidence is a sample size',
    body: 'SokeriPlate says “4/5 delayed · n=5”, not “high risk”. Below two paired labels it says no data instead of inventing a pattern.',
  },
  {
    title: 'An alert must earn its interruption',
    body: 'SokeriPilot allows one notification per band per ten minutes, and repeats an urgent low only until it is acknowledged. Silence is a design material.',
  },
  {
    title: 'State the limits out loud',
    body: 'Not a medical device, not a dosing calculator, not a replacement for a care team. Every one of them says so on its own front page.',
  },
]

export default function Approach() {
  return (
    <section className="section approach" id="approach" data-num="05">
      <div className="shell">
        <div className="approach__head">
          <p className="eyebrow reveal">
            <span className="eyebrow__dot" aria-hidden="true" />
            05 — The principles
          </p>
          <h2 className="h2 reveal">
            Five habits behind
            <br />
            all <em>of them</em>.
          </h2>
        </div>

        <ol className="principles">
          {principles.map((principle, index) => (
            <li className="principle reveal" key={principle.title}>
              <span className="principle__index">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="principle__title">{principle.title}</h3>
              <p className="principle__body">{principle.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
