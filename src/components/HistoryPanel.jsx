import { Button } from './Button'
import { FlowGraph } from './ResultsCard'

function average(entries, field) {
  const values = entries.map((entry) => entry[field]).filter(Number.isFinite)
  if (values.length === 0) return '--'
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
}

function modeName(entry) {
  if (entry.mode === 'time') return `${entry.goal} sec`
  if (entry.mode === 'quotes') return `${entry.goal} quote`
  return `${entry.goal} words`
}

export function HistoryPanel({ entries = [], onBack }) {
  const bestWpm = entries.length ? Math.max(...entries.map((entry) => entry.wpm || 0)) : '--'

  return (
    <main className="history-page">
      <header className="history-header">
        <Button type="button" onClick={onBack} variant="secondary" className="history-back">Back</Button>
        <div className="history-heading">
          <p>JUSTMYTYPE / PERFORMANCE</p>
          <h1>Session archive</h1>
          <span>{entries.length} saved {entries.length === 1 ? 'test' : 'tests'}</span>
        </div>
      </header>

      <section className="history-overview" aria-label="Performance summary">
        <div><span>Personal best</span><strong>{bestWpm}{bestWpm === '--' ? '' : ' WPM'}</strong></div>
        <div><span>Average accuracy</span><strong>{average(entries, 'rawAccuracy')}{average(entries, 'rawAccuracy') === '--' ? '' : '%'}</strong></div>
        <div><span>Average consistency</span><strong>{average(entries, 'consistency')}{average(entries, 'consistency') === '--' ? '' : '%'}</strong></div>
      </section>

      <section className="history-list" aria-label="Saved typing tests">
        {entries.length === 0 ? (
          <div className="history-empty">
            <span className="history-empty-mark">00</span>
            <h2>No sessions yet</h2>
            <p>Complete a test and its pace graph and results will appear here.</p>
          </div>
        ) : entries.map((entry, index) => (
          <article className="history-session" key={entry.id ?? `${entry.timestamp}-${index}`}>
            <header className="history-session-header">
              <div className="history-session-title">
                <span className="history-session-index">{String(entries.length - index).padStart(2, '0')}</span>
                <div>
                  <h2>{modeName(entry)}</h2>
                  {entry.mode === 'words' && entry.difficulty && <span className="difficulty-badge">{entry.difficulty} difficulty</span>}
                  <time>{entry.timestamp}</time>
                </div>
              </div>
              <span className="history-session-duration">{entry.elapsedSeconds ?? '--'}</span>
            </header>
            <div className="history-session-body">
              <div className="history-session-graph">
                <FlowGraph samples={entry.flowSamples ?? []} mistakes={entry.mistakeDetails ?? []} />
              </div>
              <div className="history-session-stats">
                <div><span>WPM</span><strong>{entry.wpm ?? '--'}</strong></div>
                <div><span>Accuracy</span><strong>{entry.rawAccuracy == null ? '--' : `${entry.rawAccuracy}%`}</strong></div>
                <div><span>Consistency</span><strong>{entry.consistency == null ? '--' : `${entry.consistency}%`}</strong></div>
                <div><span>CPM</span><strong>{entry.cpm ?? '--'}</strong></div>
                <div><span>Mistakes</span><strong>{entry.mistakeDetails?.length ?? '--'}</strong></div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
