import { lazy, Suspense } from 'react'

const PlantHealthAdvisor = lazy(() => import('../components/ai/PlantHealthAdvisor'))

const quickRef = [
  { emoji: '🌞', title: 'Bright indirect', desc: 'Monstera, Pothos, Peace Lily — 1-3 ft from window' },
  { emoji: '🌤️', title: 'Medium light', desc: 'Ferns, Calathea — north-facing window' },
  { emoji: '☀️', title: 'Direct sun', desc: 'Succulents, Cactus — south/west facing' },
  { emoji: '💧', title: 'Watering rule', desc: 'Check top inch of soil — water only when dry' },
  { emoji: '🌿', title: 'Fertilizing', desc: 'Monthly in spring/summer, skip in winter' },
]

export function CareAdvisorPage() {
  return (
    <main className="section-shell py-12">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#5d7e63]">AI-Powered</p>
        <h2 className="mt-3 text-3xl font-bold tracking-[-0.05em] text-[#183a2a]">
          Plant Health Advisor
        </h2>
        <p className="mt-2 max-w-xl text-[#536758]">
          Describe your plant's symptoms and get an instant AI-powered diagnosis with personalised care recommendations.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-[2rem] bg-[#e8f0e8]" />}>
          <PlantHealthAdvisor />
        </Suspense>

        <div className="space-y-5">
          <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-5 shadow-[0_18px_40px_rgba(25,41,31,0.06)]">
            <h3 className="mb-4 text-lg font-semibold text-[#173827]">Quick Care Reference</h3>
            <div className="space-y-3">
              {quickRef.map(({ emoji, title, desc }) => (
                <div
                  key={title}
                  className="flex items-start gap-3 rounded-xl border border-[#e8f0e8] bg-[#f5faf5] p-3"
                >
                  <span className="text-lg">{emoji}</span>
                  <div>
                    <p className="text-sm font-semibold text-[#1d3d2b]">{title}</p>
                    <p className="text-xs text-[#5d7e63]">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
