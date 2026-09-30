import { useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button'

export function FlowGraph({ samples = [], mistakes = [] }) {
  const [hoveredMistake, setHoveredMistake] = useState(null)
  const cursorTimerRef = useRef(null)
  const graphRef = useRef(null)
  const activeMarkerRef = useRef(null)
  const clipId = `flow-reveal-${useId().replaceAll(':', '')}`
  const graphSamples = samples.length > 0 ? samples : [{ second: 1, speed: 0, mistakes: 0 }]
  const source = [{ second: 0, speed: graphSamples[0].speed || 0, mistakes: 0 }, ...graphSamples]
  const measuredDuration = source.at(-1)?.second ?? 1
  const duration = measuredDuration > 0 ? measuredDuration : 1
  const speeds = source.map((sample) => sample.speed || 0)
  const rawMaximum = Math.max(...speeds, 0)
  const rawMinimum = Math.min(...speeds)
  const speedPadding = rawMaximum === rawMinimum ? Math.max(rawMaximum * .1, 5) : 0
  const maximum = rawMaximum + speedPadding
  const minimum = Math.max(0, rawMinimum - speedPadding)
  const range = Math.max(maximum - minimum, 1)
  const formatSpeed = (value) => range < 10 ? value.toFixed(1) : `${Math.round(value)}`
  const formatTime = (value) => `${duration < 1 ? value.toFixed(2) : duration < 4 ? value.toFixed(1) : Math.round(value)}s`
  const points = source.map((sample) => ({
    x: (sample.second / duration) * 100,
    y: 34 - ((sample.speed - minimum) / range) * 25,
    sample,
  }))
  const path = points.map((point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`
    const previous = points[index - 1]
    const middleX = (previous.x + point.x) / 2
    return `C ${middleX} ${previous.y}, ${middleX} ${point.y}, ${point.x} ${point.y}`
  }).join(' ')
  const mistakePoints = points.flatMap((point) => (point.sample.mistakeIndexes ?? []).map((mistakeIndex, markerIndex) => ({ ...point, mistakeIndex, markerIndex }))).map((point, markerId) => ({ ...point, markerId }))

  const beginSnapping = (point, mistake) => {
    const marker = graphRef.current?.querySelector(`[data-marker-id="${point.markerId}"]`)
    const bounds = marker?.getBoundingClientRect()
    const margin = 8
    const tooltipWidth = Math.min(190, Math.max(120, window.innerWidth - margin * 2))
    const tooltipHeight = 48
    const markerX = bounds ? bounds.left + bounds.width / 2 : window.innerWidth / 2
    const markerTop = bounds?.top ?? window.innerHeight / 2
    const markerBottom = bounds?.bottom ?? markerTop
    const tooltipX = Math.max(margin, Math.min(window.innerWidth - margin - tooltipWidth, markerX - tooltipWidth / 2))
    const tooltipBelow = markerTop < tooltipHeight + margin
    const desiredY = tooltipBelow ? markerBottom + margin : markerTop - tooltipHeight - margin
    const tooltipY = Math.max(margin, Math.min(window.innerHeight - tooltipHeight - margin, desiredY))

    if (activeMarkerRef.current !== point.markerId) {
      activeMarkerRef.current = point.markerId
      setHoveredMistake({ point, mistake, mistakeIndex: point.mistakeIndex, tooltipX, tooltipY, tooltipBelow })
    }
    graphRef.current?.classList.add('is-snapping')
    window.clearTimeout(cursorTimerRef.current)
    cursorTimerRef.current = window.setTimeout(() => graphRef.current?.classList.remove('is-snapping'), 700)
  }

  const handleGraphPointerMove = (event) => {
    const graph = event.currentTarget
    const plot = graph.querySelector('.flow-chart-wrap')
    let nearestPoint = null
    let nearestDistance = Infinity

    mistakePoints.forEach((point) => {
      const marker = plot.querySelector(`[data-marker-id="${point.markerId}"]`)
      const markerBounds = marker.getBoundingClientRect()
      const x = markerBounds.left + markerBounds.width / 2
      const y = markerBounds.top + markerBounds.height / 2
      const distance = Math.hypot(event.clientX - x, event.clientY - y)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestPoint = { ...point, x, y }
      }
    })

    if (nearestPoint && nearestDistance <= 18) {
      const mistake = mistakes[nearestPoint.mistakeIndex] ?? { expected: '?', typed: '?', word: 'unknown word' }
      beginSnapping(nearestPoint, mistake)
      return
    }

    setHoveredMistake(null)
    activeMarkerRef.current = null
    graph.classList.remove('is-snapping')
    window.clearTimeout(cursorTimerRef.current)
  }

  const handleGraphPointerLeave = (event) => {
    setHoveredMistake(null)
    activeMarkerRef.current = null
    event.currentTarget.classList.remove('is-snapping')
    window.clearTimeout(cursorTimerRef.current)
  }

  return (
    <div ref={graphRef} className="flow-graph" aria-label="Typing speed flow graph" onPointerMove={handleGraphPointerMove} onPointerLeave={handleGraphPointerLeave}>
      <div className="flow-graph-heading"><span>{formatSpeed(minimum)}-{formatSpeed(maximum)} WPM</span></div>
      <div className="flow-chart-wrap">
        <div className="flow-y-axis"><span>{formatSpeed(maximum)}</span><span>{formatSpeed((maximum + minimum) / 2)}</span><span>{formatSpeed(minimum)}</span></div>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img">
          <path className="flow-grid-line" d="M 0 9 H 100 M 0 21 H 100 M 0 34 H 100 M 0 0 V 40 M 25 0 V 40 M 50 0 V 40 M 75 0 V 40 M 100 0 V 40" />
          <defs>
            <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
              <rect className="flow-reveal-clip" x="0" y="0" width="100" height="40" />
            </clipPath>
          </defs>
          <path className="flow-line" clipPath={`url(#${clipId})`} d={path} />
        </svg>
        <div className="flow-mistake-layer">
          {mistakePoints.map((point) => {
            const mistake = mistakes[point.mistakeIndex] ?? { expected: '?', typed: '?', word: 'unknown word' }
            return (
              <button
                key={`mistake-${point.mistakeIndex}-${point.sample.second}`}
                type="button"
                className={`flow-mistake ${hoveredMistake?.mistakeIndex === point.mistakeIndex ? 'is-snapped' : ''}`}
                data-marker-id={point.markerId}
                style={{ left: `${point.x}%`, top: `${(point.y / 40) * 100}%`, animationDelay: `${1.45 + (point.x / 100) * 0.45 + point.markerIndex * 0.04}s` }}
                onPointerEnter={() => beginSnapping(point, mistake)}
                onFocus={() => beginSnapping(point, mistake)}
                onBlur={() => {
                  setHoveredMistake(null)
                  activeMarkerRef.current = null
                }}
                aria-label={`In ${mistake.word}, expected ${mistake.expected}, typed ${mistake.typed}`}
              />
            )
          })}
        </div>
      </div>
      {hoveredMistake && createPortal(
        <div className="flow-tooltip" style={{ left: `${hoveredMistake.tooltipX}px`, top: `${hoveredMistake.tooltipY}px` }}>
          In <strong>{hoveredMistake.mistake.word}</strong>: expected <strong>{hoveredMistake.mistake.expected || 'space'}</strong>, typed <strong>{hoveredMistake.mistake.typed || 'space'}</strong>
        </div>,
        document.body,
      )}
      <div className="flow-graph-axis">{[0, .25, .5, .75, 1].map((fraction) => <span key={fraction}>{formatTime(duration * fraction)}</span>)}</div>
    </div>
  )
}

function ResultStat({ label, value, featured = false }) {
  return <div className={`result-stat ${featured ? 'is-featured' : ''}`}><span>{label}</span><strong>{value}</strong></div>
}

export function ResultsCard({ stats, modeLabel, difficulty = null, onRestart, onViewHistory, sessionHistory = [], sampleText }) {
  const [showReview, setShowReview] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)
  const mistakeByIndex = new Map((stats.mistakeDetails ?? []).map((mistake) => [mistake.index, mistake]))
  const runExit = (action) => {
    if (isLeaving) return
    setIsLeaving(true)
    window.setTimeout(action, 300)
  }

  return (
    <section className={`results-card ${isLeaving ? 'is-leaving' : ''}`} data-animate>
      <div className="results-heading">
        <div>
          <p className="results-eyebrow">Test complete</p>
          <h1>Your results</h1>
          <p>{modeLabel} challenge · {stats.elapsedSeconds}</p>
          {difficulty && <span className="difficulty-badge">{difficulty} difficulty</span>}
        </div>
        <div className="results-actions">
          <Button type="button" onClick={() => runExit(onViewHistory)} variant="secondary" className="results-action-button" title="View history" aria-label="View history">History</Button>
          <Button type="button" onClick={() => runExit(onRestart)} variant="secondary" className="results-reset" title="Try another test" aria-label="Try another test">↻</Button>
        </div>
      </div>
      <FlowGraph samples={stats.flowSamples} mistakes={stats.mistakeDetails} />
      <div className="results-review-actions">
        <Button type="button" onClick={() => setShowReview((current) => !current)} variant="secondary" className="results-review-button">
          {showReview ? 'Hide test review' : 'Show test & mistakes'}
        </Button>
      </div>
      <div className={`review-collapse ${showReview ? 'is-open' : ''}`} aria-hidden={!showReview}>
        <div className="review-collapse-inner">
          <div className="test-review">
            <p className="review-passage" aria-label="Completed test with mistakes highlighted">
              {Array.from(sampleText).map((character, index) => {
                const mistake = mistakeByIndex.get(index)
                if (!mistake) return <span key={index}>{character}</span>
                return (
                  <span className="review-mistake-char" key={index} title={`Expected ${mistake.expected}, typed ${mistake.typed}`}>
                    <span>{character === ' ' ? '\u00a0' : character}</span>
                    <small>{mistake.typed === ' ' ? 'space' : mistake.typed}</small>
                  </span>
                )
              })}
            </p>
          </div>
        </div>
      </div>
      <div className="results-primary">
        <ResultStat label="WPM" value={stats.wpm} featured />
        <ResultStat label="Accuracy" value={`${stats.rawAccuracy}%`} featured />
        <ResultStat label="Consistency" value={`${stats.consistency}%`} featured />
      </div>
      <div className="results-details">
        <ResultStat label="CPM" value={stats.cpm} />
        <ResultStat label="Correct characters" value={stats.correctChars} />
        <ResultStat label="Mistakes" value={stats.wrongChars} />
        <ResultStat label="Correct words" value={stats.correctWords} />
        <ResultStat label="Incorrect words" value={stats.incorrectWords} />
        <ResultStat label="Sessions saved" value={sessionHistory.length} />
      </div>
    </section>
  )
}
