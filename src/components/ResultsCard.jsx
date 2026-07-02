import { Button } from './Button'

export function ResultsCard({ stats, modeLabel, onRestart }) {
  return (
    <div className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-8 shadow-2xl shadow-black/30" data-animate>
      <div className="space-y-6 text-center">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Test complete</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Your results</h2>
          <p className="mt-2 text-sm text-slate-400">{modeLabel} challenge finished in {stats.elapsedSeconds}.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="result-stat-card rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-sm text-slate-400">WPM</p>
            <p className="result-score-value mt-2 text-2xl font-semibold text-white">{stats.wpm}</p>
          </div>
          <div className="result-stat-card rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-sm text-slate-400">CPM</p>
            <p className="result-score-value mt-2 text-2xl font-semibold text-white">{stats.cpm}</p>
          </div>
          <div className="result-stat-card rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-sm text-slate-400">Raw accuracy</p>
            <p className="result-score-value mt-2 text-2xl font-semibold text-white">{stats.rawAccuracy}%</p>
          </div>
          <div className="result-stat-card rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-sm text-slate-400">Consistency</p>
            <p className="result-score-value mt-2 text-2xl font-semibold text-white">{stats.consistency}%</p>
          </div>
          <div className="result-stat-card rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-sm text-slate-400">Correct chars</p>
            <p className="result-score-value mt-2 text-2xl font-semibold text-white">{stats.correctChars}</p>
          </div>
          <div className="result-stat-card rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-sm text-slate-400">Incorrect chars</p>
            <p className="result-score-value mt-2 text-2xl font-semibold text-white">{stats.wrongChars}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="result-stat-card rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-sm text-slate-400">Total words</p>
            <p className="result-score-value mt-2 text-2xl font-semibold text-white">{stats.totalWords}</p>
          </div>
          <div className="result-stat-card rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-sm text-slate-400">Correct words</p>
            <p className="result-score-value mt-2 text-2xl font-semibold text-white">{stats.correctWords}</p>
          </div>
          <div className="result-stat-card rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-sm text-slate-400">Incorrect words</p>
            <p className="result-score-value mt-2 text-2xl font-semibold text-white">{stats.incorrectWords}</p>
          </div>
        </div>
        <Button
          type="button"
          onClick={onRestart}
          variant="primary"
          className="px-5 py-3 text-sm font-semibold"
        >
          Try another test
        </Button>
      </div>
    </div>
  )
}
