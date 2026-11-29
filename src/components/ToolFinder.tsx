import { useMemo, useState } from 'react'
import { bestMatch, questions } from '../data/toolFinder'
import { projectById } from '../data/projects'

type Props = { onOpen: (id: string) => void }

const empty: Array<string | null> = questions.map(() => null)

export default function ToolFinder({ onOpen }: Props) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Array<string | null>>(empty)
  const [finished, setFinished] = useState(false)

  const match = useMemo(() => bestMatch(answers), [answers])
  const project = match ? projectById(match.id) : null

  const choose = (label: string) => {
    const next = [...answers]
    next[step] = label
    setAnswers(next)
    if (step < questions.length - 1) setStep(step + 1)
    else setFinished(true)
  }

  const back = () => {
    if (finished) {
      setFinished(false)
      setStep(questions.length - 1)
      return
    }
    if (step > 0) setStep(step - 1)
  }

  const reset = () => {
    setAnswers(empty)
    setStep(0)
    setFinished(false)
  }

  const current = questions[step]

  return (
    <section className="section finder" id="finder" data-num="02">
      <div className="shell">
        <div className="finder__head">
          <div>
            <p className="eyebrow reveal">
              <span className="eyebrow__dot" aria-hidden="true" />
              02 — Find your tool
            </p>
            <h2 className="h2 reveal">
              Three questions.
              <br />
              One <em>tool</em> to start with.
            </h2>
          </div>
          <p className="finder__lede reveal">
            None of these replace a care team. But one of them probably fits your day better than the other
            five — answer three questions and see which.
          </p>
        </div>

        <div className="finder__panel reveal">
          <div className="finder__progress" aria-hidden="true">
            {questions.map((question, index) => (
              <span
                key={question.id}
                className={`finder__dot${finished || index < step ? ' is-done' : ''}${
                  index === step && !finished ? ' is-current' : ''
                }`}
              />
            ))}
            <span className="finder__step-label">
              {finished ? 'Result' : `Step ${step + 1} of ${questions.length}`}
            </span>
          </div>

          <div className="finder__stage" aria-live="polite">
            {!finished ? (
              <div key={current.id} className="finder__step">
                <h3>{current.prompt}</h3>
                <p className="finder__hint">{current.hint}</p>
                <div className="finder__options" role="group" aria-label={current.prompt}>
                  {current.options.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      className={`finder__option${answers[step] === option.label ? ' is-chosen' : ''}`}
                      onClick={() => choose(option.label)}
                    >
                      <span>{option.label}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
                {step > 0 ? (
                  <button className="finder__back" type="button" onClick={back}>
                    ← Back
                  </button>
                ) : null}
              </div>
            ) : project ? (
              <div className="finder__result">
                <span className="finder__result-label">Best fit</span>
                <h3 className="finder__result-name" style={{ ['--accent' as string]: project.accent }}>
                  {project.name}
                </h3>
                <p className="finder__result-tagline">{project.tagline}</p>
                <ul className="finder__reasons">
                  {answers.filter(Boolean).map((answer) => (
                    <li key={answer as string}>{answer}</li>
                  ))}
                </ul>
                <div className="finder__actions">
                  <button className="btn btn--primary" type="button" onClick={() => onOpen(project.id)}>
                    Preview it <span aria-hidden="true">↗</span>
                  </button>
                  <a className="btn btn--ghost" href={project.tryLink} target="_blank" rel="noreferrer">
                    Try it now
                  </a>
                  <button className="finder__back" type="button" onClick={reset}>
                    Start over
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
