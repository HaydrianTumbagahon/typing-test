export function FeatureCard({ title, description }) {
  return (
    <div className="card rounded-[2rem] p-5 text-left">
      <div className="flex h-full flex-col justify-between">
        <h2 className="mb-2 text-lg font-semibold text-slate-900">{title}</h2>
        <p className="text-sm leading-6 text-slate-700">{description}</p>
      </div>
    </div>
  )
}
