import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

const MIN = 40
const MAX = 320
const W = 340
const H = 150
const PAD = 14

const SERIES = (() => {
  const values: number[] = []
  for (let i = 0; i < 288; i += 1) {
    const hour = (i / 288) * 24
    const base = 118 + Math.sin(((hour - 6) / 24) * Math.PI * 2) * 26 + Math.sin(hour / 3.1) * 8
    const dinner = 96 * Math.exp(-Math.pow((hour - 19.4) / 1.1, 2))
    const lunch = 54 * Math.exp(-Math.pow((hour - 13.1) / 0.9, 2))
    const dawn = 30 * Math.exp(-Math.pow((hour - 6.4) / 1.4, 2))
    const nightLow = -34 * Math.exp(-Math.pow((hour - 3.3) / 1.2, 2))
    values.push(Math.round(Math.min(MAX, Math.max(MIN + 2, base + dinner + lunch + dawn + nightLow))))
  }
  return values
})()

export default function TIRChart() {
  const [low, setLow] = useState(70)
  const [high, setHigh] = useState(180)
  const svg = useRef<SVGSVGElement>(null)
  const dragging = useRef<'low' | 'high' | null>(null)

  const y = (value: number) => PAD + (1 - (value - MIN) / (MAX - MIN)) * (H - PAD * 2)

  const path = useMemo(
    () =>
      SERIES.map((value, index) => {
        const x = (index / (SERIES.length - 1)) * W
        return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y(value).toFixed(1)}`
      }).join(' '),
    [],
  )

  const stats = useMemo(() => {
    const inRange = SERIES.filter((value) => value >= low && value <= high).length
    const below = SERIES.filter((value) => value < low).length
    const above = SERIES.filter((value) => value > high).length
    const mean = SERIES.reduce((sum, value) => sum + value, 0) / SERIES.length
    const pct = (count: number) => Math.round((count / SERIES.length) * 100)
    return {
      inRange: pct(inRange),
      below: pct(below),
      above: pct(above),
      mean: Math.round(mean),
      gmi: (3.31 + 0.02392 * mean).toFixed(1),
    }
  }, [low, high])

  const valueFromPointer = (event: { clientY: number }) => {
    const node = svg.current
    if (!node) return null
    const rect = node.getBoundingClientRect()
    const svgY = ((event.clientY - rect.top) / rect.height) * H
    const ratio = 1 - (svgY - PAD) / (H - PAD * 2)
    return Math.round((MIN + ratio * (MAX - MIN)) / 5) * 5
  }

  const clamp = (value: number, kind: 'low' | 'high') => {
    const bounded = Math.min(MAX, Math.max(MIN, value))
    if (kind === 'low') return Math.min(bounded, high - 10)
    return Math.max(bounded, low + 10)
  }

  const onPointerDown = (kind: 'low' | 'high') => (event: PointerEvent<SVGGElement>) => {
    dragging.current = kind
    svg.current?.setPointerCapture(event.pointerId)
    const value = valueFromPointer(event)
    if (value === null) return
    if (kind === 'low') setLow(clamp(value, 'low'))
    else setHigh(clamp(value, 'high'))
  }

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!dragging.current) return
    const value = valueFromPointer(event)
    if (value === null) return
    if (dragging.current === 'low') setLow(clamp(value, 'low'))
    else setHigh(clamp(value, 'high'))
  }

  const onPointerUp = () => {
    dragging.current = null
  }

  const onKeyDown = (kind: 'low' | 'high') => (event: KeyboardEvent<SVGGElement>) => {
    const step = event.shiftKey ? 20 : 5
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
      event.preventDefault()
      if (kind === 'low') setLow(clamp(low + step, 'low'))
      else setHigh(clamp(high + step, 'high'))
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
      event.preventDefault()
      if (kind === 'low') setLow(clamp(low - step, 'low'))
      else setHigh(clamp(high - step, 'high'))
    }
  }

  const bandTop = y(high)
  const bandHeight = y(low) - y(high)

  return (
    <div className="tir">
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        className="tir__chart"
        role="group"
        aria-label="Time in range demo: drag the low and high thresholds"
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <rect x="0" y={bandTop} width={W} height={Math.max(0, bandHeight)} className="tir__band" />
        <line x1="0" y1={bandTop} x2={W} y2={bandTop} className="tir__limit" />
        <line x1="0" y1={y(low)} x2={W} y2={y(low)} className="tir__limit" />
        <path d={path} className="tir__line" />

        <g
          className="tir__handle"
          tabIndex={0}
          role="slider"
          aria-label="High threshold"
          aria-valuemin={low + 10}
          aria-valuemax={MAX}
          aria-valuenow={high}
          aria-valuetext={`${high} milligrams per decilitre`}
          onPointerDown={onPointerDown('high')}
          onKeyDown={onKeyDown('high')}
        >
          <rect x={W - 46} y={bandTop - 9} width="46" height="18" rx="9" />
          <text x={W - 23} y={bandTop + 4}>
            {high}
          </text>
        </g>

        <g
          className="tir__handle"
          tabIndex={0}
          role="slider"
          aria-label="Low threshold"
          aria-valuemin={MIN}
          aria-valuemax={high - 10}
          aria-valuenow={low}
          aria-valuetext={`${low} milligrams per decilitre`}
          onPointerDown={onPointerDown('low')}
          onKeyDown={onKeyDown('low')}
        >
          <rect x={W - 46} y={y(low) - 9} width="46" height="18" rx="9" />
          <text x={W - 23} y={y(low) + 4}>
            {low}
          </text>
        </g>
      </svg>

      <dl className="tir__stats">
        <div>
          <dt>In range</dt>
          <dd>{stats.inRange}%</dd>
        </div>
        <div>
          <dt>Below</dt>
          <dd>{stats.below}%</dd>
        </div>
        <div>
          <dt>Above</dt>
          <dd>{stats.above}%</dd>
        </div>
        <div>
          <dt>Mean</dt>
          <dd>{stats.mean}</dd>
        </div>
      </dl>

      <p className="tir__note">
        A made-up day of 288 readings — drag the two handles to see how the thresholds change the numbers.
        Illustrative data, not your glucose and not medical advice.
      </p>
    </div>
  )
}
