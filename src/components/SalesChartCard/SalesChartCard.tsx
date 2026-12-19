import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { weeklySales } from '../../data/inventory'
import { weekChange } from '../../lib/inventory'
import styles from './SalesChartCard.module.css'

const yMin = 250
const yMax = 450
const average = Math.round(weeklySales.reduce((sum, week) => sum + week.units, 0) / weeklySales.length)

// Tooltip content per week. W43 has no previous week, so no change.
const weeks = weeklySales.map((week, i) => ({
  ...week,
  change: i === 0 ? undefined : weekChange(week.units, weeklySales[i - 1].units),
}))

/** "+8%" → "up 8%", "−3%" → "down 3%", for the points' accessible names. */
function spokenChange(change: string) {
  if (change.startsWith('+')) return `up ${change.slice(1)}`
  if (change.startsWith('−')) return `down ${change.slice(1)}`
  return 'no change'
}

export function SalesChartCard() {
  const svgRef = useRef<SVGSVGElement>(null)
  const pointsRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [active, setActive] = useState<number | null>(null)
  const [below, setBelow] = useState(false)
  // Set on a touch or pen press: whether that point's tooltip was already open, so the click can toggle it.
  const tapWasOpen = useRef<boolean | null>(null)

  // Drawn in CSS pixels at the measured size, so text and strokes are never scaled.
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  // While a tooltip is open, Esc and a press outside the points close it.
  useEffect(() => {
    if (active === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null)
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node && pointsRef.current?.contains(event.target))) setActive(null)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [active])

  // The open tooltip goes below its point when the sticky app bar would cover it above. Checked before paint on
  // opening, and again on scroll, resize and chart size changes, which change the space above the point.
  // Both values come from CSS: the app bar height is the page's scroll-padding-top (0 on desktop, no app bar),
  // the tooltip's height plus gap is the point's scroll-margin-top. React skips the render when nothing changed.
  useLayoutEffect(() => {
    const point = active === null ? null : (pointsRef.current?.children.item(active) ?? null)
    if (!point) return
    const update = () => {
      const appBar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
      const tooltipRoom = parseFloat(getComputedStyle(point).scrollMarginTop)
      const { top, height } = point.getBoundingClientRect()
      setBelow(appBar > 0 && top + height / 2 - tooltipRoom < appBar)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [active, size])

  const { width, height } = size
  const y = (units: number) => ((yMax - units) / (yMax - yMin)) * height
  // Six equal columns, each point centred in its column.
  const points = weeks.map((week, i) => ({
    ...week,
    x: ((i + 0.5) * width) / weeks.length,
    y: y(week.units),
  }))
  const last = points.length - 1
  const tooltip = active === null ? undefined : points[active]

  // Both control points halfway between the weeks: the curve flattens at every point and never overshoots.
  const line = points
    .map((p, i) => {
      if (i === 0) return `M${p.x},${p.y}`
      const prev = points[i - 1]
      const mid = (prev.x + p.x) / 2
      return `C${mid},${prev.y} ${mid},${p.y} ${p.x},${p.y}`
    })
    .join(' ')

  return (
    <article className={`card ${styles.card}`}>
      <header className={styles.header}>
        <hgroup>
          <h2 className="text-heading-card">Units sold per week</h2>
          <p className={`text-small-regular ${styles.subtitle}`}>Last 6 weeks · all categories</p>
        </hgroup>
        <ul className={`text-small-medium ${styles.legend}`} aria-hidden="true">
          <li>
            <span className={styles.legendLine} />
            Units sold
          </li>
          <li>
            <svg className={styles.legendDash} width="16" height="2">
              <line x1="0" y1="1" x2="16" y2="1" />
            </svg>
            6-week average
          </li>
        </ul>
      </header>

      <div className={styles.plot}>
        <div className={styles.canvas}>
          <svg ref={svgRef} className={styles.svg} aria-hidden="true">
            {width > 0 && (
              <>
                <g className={`text-caption-regular ${styles.yLabels}`}>
                  {[450, 350, 250].map((value) => (
                    <text key={value} x={-8} y={y(value)} dy="0.35em">
                      {value}
                    </text>
                  ))}
                </g>
                <g className={styles.grid} shapeRendering="crispEdges">
                  <line x1={0} x2={width} y1={y(450)} y2={y(450)} />
                  <line x1={0} x2={width} y1={y(350)} y2={y(350)} />
                </g>
                <path className={styles.area} d={`${line} V${height} H${points[0].x} Z`} />
                <line className={styles.axis} shapeRendering="crispEdges" x1={0} x2={width} y1={height} y2={height} />
                <line className={styles.average} x1={0} x2={width} y1={y(average)} y2={y(average)} />
                <path className={styles.line} d={line} pathLength={1} />
                {/* The active point takes the current week's style, the only active point in the reference. */}
                <g className={styles.points}>
                  {points.map((p, i) => {
                    const highlighted = i === last || i === active
                    return (
                      <circle
                        key={p.week}
                        className={highlighted ? styles.current : styles.point}
                        cx={p.x}
                        cy={p.y}
                        r={highlighted ? 5 : 2}
                      />
                    )
                  })}
                </g>
                <g className={styles.xLabels}>
                  {points.map((p, i) => (
                    <text
                      key={p.week}
                      className={i === last ? `text-caption-medium ${styles.currentLabel}` : 'text-caption-regular'}
                      x={p.x}
                      y={height + 25}
                    >
                      <tspan className="desktop-only">W</tspan>
                      {p.week}
                      {i === last && <tspan className="desktop-only"> · this week</tspan>}
                    </text>
                  ))}
                </g>
              </>
            )}
          </svg>

          {/* The tooltip sits in here too: a mouse can move from a point onto its tooltip (WCAG 1.4.13),
              and the tooltip closes once the mouse has left both. */}
          {width > 0 && (
            <div ref={pointsRef} onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}>
              {points.map((p, i) => (
                <button
                  key={p.week}
                  type="button"
                  className={styles.hit}
                  style={{ left: p.x, top: p.y }}
                  aria-label={`Week ${p.week}, ${p.dates}, ${p.units} units sold${p.change ? `, ${spokenChange(p.change)}` : ''}`}
                  onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(i)}
                  onPointerDown={(event) => {
                    tapWasOpen.current = event.pointerType === 'mouse' ? null : active === i
                  }}
                  onPointerCancel={() => {
                    tapWasOpen.current = null
                  }}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  // A tap opens the tooltip, or closes it when it was already open. A mouse click, Enter or Space
                  // only opens it: that reopens a tooltip closed with Esc while the point keeps the focus.
                  onClick={() => {
                    if (tapWasOpen.current === null) {
                      setActive(i)
                      return
                    }
                    setActive(tapWasOpen.current ? null : i)
                    tapWasOpen.current = null
                  }}
                />
              ))}

              {/* Centred above its point (below it when flipped) and kept inside the chart; W48 sits to the left,
                  as in 01-desktop.png. The clamp() works in translate, where % is the tooltip's own width,
                  so it needs no measuring. */}
              {tooltip && (
                <div
                  key={tooltip.week}
                  className={below ? `${styles.tooltip} ${styles.below}` : styles.tooltip}
                  style={{
                    left: tooltip.x,
                    // Measured: bottom edge 15 above the point's centre. Flipped: top edge 15 below it, raised only
                    // as far as needed to keep the bottom inside the card (week labels and card padding below
                    // the canvas). % is the tooltip's own height.
                    top: below ? tooltip.y + 15 : tooltip.y - 15,
                    translate: `${
                      active === last
                        ? 'calc(14.5px - 100%)'
                        : `clamp(${-tooltip.x}px, -50%, ${width - tooltip.x}px - 100%)`
                    } ${
                      below
                        ? `min(0px, ${height - tooltip.y - 15}px + var(--axis-labels) + var(--space-4) - 100%)`
                        : '-100%'
                    }`,
                  }}
                  aria-hidden="true"
                >
                  <p className={`text-caption-regular ${styles.tooltipWeek}`}>
                    Week {tooltip.week} · {tooltip.dates}
                  </p>
                  <p className="text-small-medium">
                    {tooltip.units} units sold{tooltip.change && ` · ${tooltip.change}`}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Text alternative for the chart. The wrapper hides it: tables ignore the 1px size of .visually-hidden. */}
      <div className="visually-hidden">
        <table>
          <caption>Units sold per week, last 6 weeks. 6-week average: {average}.</caption>
          <thead>
            <tr>
              <th scope="col">Week</th>
              <th scope="col">Units sold</th>
            </tr>
          </thead>
          <tbody>
            {weeklySales.map((week) => (
              <tr key={week.week}>
                <th scope="row">
                  Week {week.week} · {week.dates}
                </th>
                <td>{week.units}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  )
}
