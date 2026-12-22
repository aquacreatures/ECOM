import { useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, CheckCircle, Leaf, Loader2, TriangleAlert } from 'lucide-react'

type HealthResult = {
  status: 'healthy' | 'warning' | 'critical'
  score: number
  summary: string
  tips: string[]
}

function analyze(plantName: string, symptoms: string[]): HealthResult {
  let score = 100
  const tips: string[] = []

  if (symptoms.includes('yellow')) {
    score -= 20
    tips.push('Yellow leaves: Check for overwatering — let soil dry before next watering')
    tips.push('Ensure plant is getting adequate light (bright indirect preferred)')
  }
  if (symptoms.includes('brown')) {
    score -= 15
    tips.push('Brown tips: Increase humidity by misting leaves or placing a water tray nearby')
    tips.push('Switch to filtered or rainwater to avoid fluoride buildup')
  }
  if (symptoms.includes('drooping')) {
    score -= 25
    tips.push('Drooping: Water immediately if soil is dry; check for root rot if soil is wet')
    tips.push('Move away from cold drafts or direct air conditioning vents')
  }
  if (symptoms.includes('spots')) {
    score -= 20
    tips.push('Leaf spots: Inspect for pests (spider mites, fungal issues). Treat with neem oil spray')
    tips.push('Avoid wetting foliage when watering — water at soil level only')
  }
  if (symptoms.includes('leggy')) {
    score -= 10
    tips.push('Leggy growth: Move closer to a window — plant needs more light')
    tips.push('Consider grow lights if your space is dark')
  }
  if (symptoms.includes('pests')) {
    score -= 30
    tips.push('Pests detected: Isolate plant immediately. Wipe leaves with diluted neem oil solution')
    tips.push('Check undersides of leaves for spider mites or mealybugs')
  }
  if (symptoms.includes('slowgrowth')) {
    score -= 10
    tips.push('Slow growth: Feed with balanced liquid fertilizer every 2 weeks during spring/summer')
    tips.push('Check if roots are pot-bound — may need repotting into a larger container')
  }
  if (symptoms.length === 0) {
    tips.push(`${plantName || 'Your plant'} looks great! Keep up consistent care`)
    tips.push('Rotate your plant quarterly for even light distribution')
    tips.push('Wipe leaves monthly with a damp cloth to remove dust')
  }

  const status: HealthResult['status'] = score >= 80 ? 'healthy' : score >= 55 ? 'warning' : 'critical'
  const summary =
    status === 'healthy'
      ? `${plantName || 'Your plant'} is in excellent condition! Just maintain your current care routine.`
      : status === 'warning'
      ? `${plantName || 'Your plant'} needs some attention. A few adjustments should restore its health.`
      : `${plantName || 'Your plant'} needs immediate care. Follow the recommendations below carefully.`

  return { status, score: Math.max(0, score), summary, tips }
}

const symptomOptions = [
  { id: 'yellow', label: '🟡 Yellow leaves' },
  { id: 'brown', label: '🟤 Brown tips' },
  { id: 'drooping', label: '😓 Drooping / wilting' },
  { id: 'spots', label: '🔴 Spots on leaves' },
  { id: 'leggy', label: '📏 Leggy / stretched' },
  { id: 'pests', label: '🐛 Visible pests' },
  { id: 'slowgrowth', label: '🐢 Slow growth' },
]

export default function PlantHealthAdvisor() {
  const [plantName, setPlantName] = useState('')
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [result, setResult] = useState<HealthResult | null>(null)
  const [analyzing, setAnalyzing] = useState(false)

  const toggleSymptom = (id: string) => {
    setSymptoms((current) =>
      current.includes(id) ? current.filter((s) => s !== id) : [...current, id],
    )
    setResult(null)
  }

  const runAnalysis = async () => {
    setAnalyzing(true)
    await new Promise((r) => setTimeout(r, 1200))
    setResult(analyze(plantName, symptoms))
    setAnalyzing(false)
  }

  const statusColor = {
    healthy: { bg: 'bg-[#edf9ee]', text: 'text-[#1f5c3e]', bar: 'bg-[#3d9141]', icon: CheckCircle, label: 'Healthy' },
    warning: { bg: 'bg-[#fff8e1]', text: 'text-[#8a5e00]', bar: 'bg-[#f0b429]', icon: TriangleAlert, label: 'Needs attention' },
    critical: { bg: 'bg-[#fff1ee]', text: 'text-[#b65145]', bar: 'bg-[#e05a47]', icon: TriangleAlert, label: 'Critical' },
  }

  return (
    <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-6 shadow-[0_18px_40px_rgba(25,41,31,0.08)]">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#edf7ea]">
          <Activity className="h-5 w-5 text-[#1d3d2b]" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-[#173827]">Plant Health Advisor</h3>
          <p className="text-sm text-[#5d7e63]">AI-powered diagnosis in seconds</p>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#486455]">Plant name (optional)</label>
          <input
            value={plantName}
            onChange={(e) => { setPlantName(e.target.value); setResult(null) }}
            placeholder="e.g. Monstera, Pothos…"
            className="w-full rounded-xl border border-[#dfe8dd] bg-[#f8faf7] px-4 py-2.5 text-sm text-[#173827] outline-none placeholder:text-[#8da890]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#486455]">
            Select any symptoms you notice
          </label>
          <div className="flex flex-wrap gap-2">
            {symptomOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleSymptom(opt.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  symptoms.includes(opt.id)
                    ? 'border-[#1d3d2b] bg-[#1d3d2b] text-white'
                    : 'border-[#dfe8dd] bg-[#f5faf5] text-[#3d6b4f] hover:border-[#a8cba8]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-[#8da890]">
            Select none if your plant looks completely healthy
          </p>
        </div>

        <button
          onClick={runAnalysis}
          disabled={analyzing}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1d3d2b] py-3 text-sm font-medium text-white disabled:opacity-60"
        >
          {analyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing…
            </>
          ) : (
            <>
              <Leaf className="h-4 w-4" />
              Diagnose Plant Health
            </>
          )}
        </button>

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Score */}
            <div className={`rounded-2xl p-4 ${statusColor[result.status].bg}`}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {(() => {
                    const Icon = statusColor[result.status].icon
                    return <Icon className={`h-5 w-5 ${statusColor[result.status].text}`} />
                  })()}
                  <span className={`text-sm font-semibold ${statusColor[result.status].text}`}>
                    {statusColor[result.status].label}
                  </span>
                </div>
                <span className={`text-2xl font-bold ${statusColor[result.status].text}`}>
                  {result.score}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-black/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${result.score}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className={`h-full rounded-full ${statusColor[result.status].bar}`}
                />
              </div>
              <p className={`mt-3 text-sm ${statusColor[result.status].text}`}>{result.summary}</p>
            </div>

            {/* Tips */}
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#5d7e63]">Care recommendations</p>
              {result.tips.map((tip, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-2.5 rounded-xl border border-[#e8f0e8] bg-[#f5faf5] p-3"
                >
                  <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#3d9141]" />
                  <p className="text-sm text-[#3a5e42]">{tip}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
