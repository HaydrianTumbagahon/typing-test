import { Button } from './components/Button'
import { FeatureCard } from './components/FeatureCard'

const features = [
  {
    title: 'Fast setup',
    description: 'Build polished interfaces quickly with reusable components and modern styling.',
  },
  {
    title: 'Production ready',
    description: 'The project is structured for scaling and simple deployment to Vercel.',
  },
  {
    title: 'Maintainable',
    description: 'Reusable sections keep the codebase organized and easy to expand.',
  },
]

function App() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-20 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-8">
            <div className="inline-flex items-center rounded-full border border-slate-800 bg-slate-900/80 px-4 py-2 text-sm text-slate-300">
              Modern React + Vite starter
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Build polished experiences with a clean, scalable foundation.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-400">
                This project now includes Tailwind, reusable UI blocks, and a verified production build ready for GitHub and Vercel.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button variant="primary">Get started</Button>
              <Button variant="secondary">View components</Button>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-black/30">
            <div className="space-y-6">
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                Build status: verified and ready for deployment.
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {features.map((feature) => (
                  <FeatureCard key={feature.title} title={feature.title} description={feature.description} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default App
