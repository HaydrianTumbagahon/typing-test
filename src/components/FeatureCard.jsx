export function FeatureCard({ title, description }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
      <h2 className="mb-2 text-lg font-semibold text-white">{title}</h2>
      <p className="text-sm leading-6 text-slate-400">{description}</p>
    </div>
  )
}
