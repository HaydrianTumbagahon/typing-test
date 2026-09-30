export function LoadingScreen({ isLeaving }) {
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-sm transition-opacity duration-500 ${isLeaving ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'}`}
      style={{ '--loader-accent': 'var(--theme-accent, #77aaff)' }}
    >
      <div className="flex flex-col items-center gap-3">
        <aside className="loader" style={{ '--wh-number': 24, '--loader-accent': 'var(--theme-accent, #77aaff)' }}>
          <div className="pixel" />
        </aside>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Loading</p>
      </div>
    </div>
  )
}
