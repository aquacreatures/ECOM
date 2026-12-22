import {
  ChevronLeft,
  ChevronRight,
  CloudDrizzle,
  Droplets,
  RotateCcw,
  Sparkles,
  Sprout,
  SunMedium,
} from 'lucide-react'
import type { SunlightLevel } from '../three/GrowthPotScene'

export interface GrowthStep {
  code: string
  title: string
  subtitle: string
  description: string
  metricLabel: string
  metricValue: string
  baseHydration: number
}

export const GROWTH_STEPS: GrowthStep[] = [
  {
    code: '01',
    title: 'Prepare Pot & Seed',
    subtitle: 'Mineral-rich organic soil',
    description:
      'Settle your botanical seed into aerated, nutrient-dense potting soil inside a breathable terracotta vessel.',
    metricLabel: 'Soil Depth',
    metricValue: '2.5 cm · Well-draining',
    baseHydration: 28,
  },
  {
    code: '02',
    title: 'Flow Water Gently',
    subtitle: 'Activate root hydration',
    description:
      'Pour a steady stream of filtered water into the pot, darkening and saturating the soil to awaken germination.',
    metricLabel: 'Hydration',
    metricValue: '150 ml · Even pour',
    baseHydration: 92,
  },
  {
    code: '03',
    title: 'Sprout & Leaf Growth',
    subtitle: 'Photosynthesis begins',
    description:
      'Stems rise toward indirect sunlight as vibrant green leaves unfurl and establish a resilient root network.',
    metricLabel: 'Light',
    metricValue: 'Bright, indirect · 6 hrs',
    baseHydration: 74,
  },
  {
    code: '04',
    title: 'Full Botanical Bloom',
    subtitle: 'Thriving living sculpture',
    description:
      'With balanced watering and gentle airflow, your flower pot reaches full canopy maturity and seasonal blossoms.',
    metricLabel: 'Care Rhythm',
    metricValue: 'Water every 7 days',
    baseHydration: 66,
  },
]

interface GrowthStepsCardProps {
  stepIndex: number
  isWatering: boolean
  isMisting: boolean
  hydrationPct: number
  sunlightLevel: SunlightLevel
  onSelectStep: (index: number) => void
  onChangeSunlight: (level: SunlightLevel) => void
  onMistLeaves: () => void
  onPourAndGrow: () => void
  onReset: () => void
}

const SUNLIGHT_OPTIONS: Array<{ id: SunlightLevel; label: string }> = [
  { id: 'shade', label: 'Shade' },
  { id: 'indirect', label: 'Indirect' },
  { id: 'sunlit', label: 'Sunlit' },
]

export function GrowthStepsCard({
  stepIndex,
  isWatering,
  isMisting,
  hydrationPct,
  sunlightLevel,
  onSelectStep,
  onChangeSunlight,
  onMistLeaves,
  onPourAndGrow,
  onReset,
}: GrowthStepsCardProps) {
  const step = GROWTH_STEPS[stepIndex] ?? GROWTH_STEPS[0]
  const total = GROWTH_STEPS.length
  const stepIcons = [Sprout, Droplets, SunMedium, Sparkles]
  const ActiveIcon = stepIcons[stepIndex] ?? Sprout

  const hydrationStatus =
    hydrationPct < 40 ? 'Needs Water' : hydrationPct > 82 ? 'Freshly Hydrated' : 'Optimal'

  return (
    <div className="editorial-glass flex w-full flex-col justify-between rounded-[2rem] p-5 text-[#11281b] sm:p-6 lg:h-full">
      <div>
        {/* Header + Carousel Arrows */}
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#153422] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f5f9f2]">
            <ActiveIcon className="h-3.5 w-3.5 text-[#8fcf82]" />
            Step {step.code} / 0{total}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectStep((stepIndex - 1 + total) % total)}
              aria-label="Previous growth step"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#153422]/20 bg-white/60 text-[#153422] transition hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectStep((stepIndex + 1) % total)}
              aria-label="Next growth step"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#153422]/20 bg-white/60 text-[#153422] transition hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="botanical-hairline my-3.5 h-px w-full" />

        {/* Title & Description */}
        <p className="font-serif text-sm italic text-[#366b45]">{step.subtitle}</p>
        <h3 className="mt-0.5 font-serif text-2xl font-semibold leading-tight text-[#0f2418] sm:text-3xl">
          {step.title}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[#254431] sm:text-sm">
          {step.description}
        </p>

        {/* Live Hydration Meter */}
        <div className="mt-4 rounded-2xl border border-[#153422]/10 bg-white/65 px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.18em] text-[#285a3a]">
              <Droplets className="h-3.5 w-3.5 text-[#2c93b8]" />
              Plant Hydration
            </span>
            <span className="font-semibold text-[#11281b]">
              {hydrationPct}% · <span className="text-[#366b45]">{hydrationStatus}</span>
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#153422]/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4fb6d9] via-[#3d9c73] to-[#2d7a47] transition-all duration-700"
              style={{ width: `${hydrationPct}%` }}
            />
          </div>
        </div>

        {/* Sunlight Mode + Care Metric */}
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#153422]/10 bg-white/60 px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#456b50]">
              <SunMedium className="h-3.5 w-3.5 text-[#c78d20]" />
              Light Exposure
            </p>
            <div className="mt-1.5 flex gap-1">
              {SUNLIGHT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeSunlight(opt.id)}
                  className={`flex-1 rounded-full py-1 text-[10px] font-semibold transition ${
                    sunlightLevel === opt.id
                      ? 'bg-[#153422] text-[#f5f9f2]'
                      : 'bg-white/70 text-[#254431] hover:bg-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-[#153422]/10 bg-white/60 px-3.5 py-2.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#456b50]">
              {step.metricLabel}
            </span>
            <span className="mt-1 text-xs font-semibold text-[#11281b]">
              {step.metricValue}
            </span>
          </div>
        </div>

        {/* Interactive 4-Step Selector Grid */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {GROWTH_STEPS.map((item, idx) => {
            const active = idx === stepIndex
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => onSelectStep(idx)}
                className={`rounded-xl border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-[#153422] bg-[#153422] text-[#f5f9f2] shadow-sm'
                    : 'border-[#153422]/12 bg-white/55 text-[#153422] hover:bg-white/85'
                }`}
              >
                <span
                  className={`block text-[9px] font-semibold uppercase tracking-[0.18em] ${
                    active ? 'text-[#9ec4a3]' : 'text-[#456b50]'
                  }`}
                >
                  {item.code}
                </span>
                <span className="mt-0.5 block truncate text-[11px] font-medium">
                  {item.title.split(' ')[0]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={onPourAndGrow}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#153422] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#f5f9f2] shadow-md transition hover:bg-[#1e4630] active:scale-[0.99]"
        >
          <Droplets className={`h-4 w-4 ${isWatering ? 'animate-bounce text-[#8fdfff]' : 'text-[#8fdfff]'}`} />
          {isWatering
            ? 'Hydrating…'
            : stepIndex < total - 1
              ? 'Pour Water & Grow'
              : 'Hydrate Bloom'}
        </button>

        <button
          type="button"
          onClick={onMistLeaves}
          className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition ${
            isMisting
              ? 'border-[#2c93b8] bg-[#dff5fc] text-[#145066]'
              : 'border-[#153422]/25 bg-white/55 text-[#153422] hover:bg-white'
          }`}
        >
          <CloudDrizzle className="h-3.5 w-3.5" />
          Mist
        </button>

        {stepIndex > 0 && (
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset growth to step 1"
            className="inline-flex items-center justify-center rounded-full border border-[#153422]/25 bg-white/55 px-3.5 py-3 text-xs font-semibold text-[#153422] transition hover:bg-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}
