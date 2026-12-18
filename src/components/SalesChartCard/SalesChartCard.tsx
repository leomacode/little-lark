import { useEffect, useRef, useState } from 'react'
import { weeklySales } from '../../data/inventory'
import styles from './SalesChartCard.module.css'

const yMin = 250
const yMax = 450
const average = Math.round(weeklySales.reduce((sum, week) => sum + week.units, 0) / weeklySales.length)

export function SalesChartCard() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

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

  const { width, height } = size
  const y = (units: number) => ((yMax - units) / (yMax - yMin)) * height
  // Six equal columns, each point centred in its column.
  const points = weeklySales.map((week, i) => ({
    ...week,
    x: ((i + 0.5) * width) / weeklySales.length,
    y: y(week.units),
  }))
  const last = points.length - 1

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
              {/* Step 14 adds tooltips and focus to these points. */}
              <g className={styles.points}>
                {points.map((p, i) => (
                  <circle key={p.week} className={i === last ? styles.current : styles.point} cx={p.x} cy={p.y} r={i === last ? 5 : 2} />
                ))}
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
