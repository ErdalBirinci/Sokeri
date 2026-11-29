const words = [
  'Android Auto',
  'Libre & Dexcom',
  'Time in range',
  'Fourth-hour labels',
  'Pre-exercise carbs',
  'Deterministic engines',
  'No accounts',
  'Offline PWAs',
  'MIT licensed',
]

export default function Marquee() {
  const line = [...words, ...words]

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {line.map((word, index) => (
          <span className="marquee__item" key={`${word}-${index}`}>
            {word}
            <i>◆</i>
          </span>
        ))}
      </div>
    </div>
  )
}
