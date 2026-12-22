import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight, Orbit, Ruler, Sparkles } from 'lucide-react'
import type { Product } from '../data/products'
import { SHOWCASE_PLANTS } from '../data/showcasePlants'
import { HeroMonsteraScene } from '../components/three/HeroMonsteraScene'
import { PlantScene, type PlanterFinish, type ScrollSyncState } from '../components/three/PlantScene'
import { GrowthPotScene, type SunlightLevel } from '../components/three/GrowthPotScene'
import { PlantSpecification } from '../components/showcase/PlantSpecification'
import { SpecimenRail } from '../components/showcase/SpecimenRail'
import { GrowthStepsCard, GROWTH_STEPS } from '../components/showcase/GrowthStepsCard'
import { ExhibitionClosing } from '../components/showcase/ExhibitionClosing'
import { useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

type Props = {
  products: Product[]
  favorites: number[]
  onToggleFavorite: (id: number) => void
  onAddToCart: (product: Product, quantity?: number) => void
  onQuickView: (product: Product) => void
  onSubscribe: (email: string) => Promise<void>
}

export function HomePage({
  products,
  onAddToCart,
  onSubscribe,
}: Props) {
  const reducedMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const [planterFinish, setPlanterFinish] = useState<PlanterFinish>('original')
  const [inspect360, setInspect360] = useState(false)
  const [showScaleGuide, setShowScaleGuide] = useState(false)
  const [growthStep, setGrowthStep] = useState(0)
  const [isWatering, setIsWatering] = useState(false)
  const [isMisting, setIsMisting] = useState(false)
  const [sunlightLevel, setSunlightLevel] = useState<SunlightLevel>('indirect')
  const [hydrationBoost, setHydrationBoost] = useState(0)
  const [isAutoFlow, setIsAutoFlow] = useState(() => !reducedMotion)
  const waterTimerRef = useRef<number | null>(null)
  const mistTimerRef = useRef<number | null>(null)

  const heroRef = useRef<HTMLElement>(null)
  const showcaseRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<ScrollTrigger | null>(null)
  const scrollStateRef = useRef<ScrollSyncState>({
    progress: 0,
    activeIndex: 0,
    localProgress: 0,
  })

  // Hero entrance animation
  useEffect(() => {
    if (!heroRef.current || reducedMotion) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-stagger',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      )
    }, heroRef)
    return () => ctx.revert()
  }, [reducedMotion])

  // Pinned 4-plant GSAP ScrollTrigger showcase (pinned on desktop; natural scroll on mobile)
  useEffect(() => {
    const el = showcaseRef.current
    if (!el) return

    const total = SHOWCASE_PLANTS.length
    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px)', () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: `+=${total * 95}%`,
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = Math.min(0.9999, Math.max(0, self.progress))
          const scaled = p * total
          const nextIdx = Math.min(total - 1, Math.floor(scaled))
          const local = scaled - nextIdx

          scrollStateRef.current.progress = p
          scrollStateRef.current.activeIndex = nextIdx
          scrollStateRef.current.localProgress = local

          setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx))
        },
      })
      triggerRef.current = st
      return () => {
        triggerRef.current = null
      }
    })

    return () => {
      triggerRef.current = null
      mm.revert()
    }
  }, [])

  const scrollToShowcase = () => {
    showcaseRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  const jumpToPlant = (idx: number) => {
    const st = triggerRef.current
    if (!st) {
      setActiveIndex(idx)
      return
    }
    const targetProgress = (idx + 0.2) / SHOWCASE_PLANTS.length
    const targetScroll = st.start + (st.end - st.start) * targetProgress
    window.scrollTo({
      top: targetScroll,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  const handleAddToCartById = (productId: number) => {
    const found = products.find((p) => p.id === productId)
    if (found) {
      onAddToCart(found, 1)
      return
    }
    const showcase = SHOWCASE_PLANTS.find((s) => s.productId === productId)
    if (showcase) {
      onAddToCart(
        {
          id: showcase.productId,
          name: showcase.name,
          category: 'Indoor Plants',
          price: showcase.price,
          oldPrice: Math.round(showcase.price * 1.25),
          rating: 4.9,
          badge: 'Exhibition',
          stock: 12,
          image: showcase.fallbackImage,
          description: showcase.description,
          size: showcase.specs.height,
          sunlight: showcase.specs.light,
          water: showcase.specs.watering,
          featured: true,
        },
        1,
      )
    }
  }

  useEffect(() => {
    return () => {
      if (waterTimerRef.current !== null) {
        window.clearTimeout(waterTimerRef.current)
      }
      if (mistTimerRef.current !== null) {
        window.clearTimeout(mistTimerRef.current)
      }
    }
  }, [])

  // Automated continuous flow for the 3D flower pot growth card
  useEffect(() => {
    if (!isAutoFlow || reducedMotion) return
    const interval = window.setInterval(() => {
      setGrowthStep((prev) => {
        const next = (prev + 1) % GROWTH_STEPS.length
        setIsWatering(next === 1)
        setHydrationBoost(0)
        return next
      })
    }, 2600)
    return () => window.clearInterval(interval)
  }, [isAutoFlow, reducedMotion])

  const handlePourAndGrow = () => {
    setIsAutoFlow(false)
    if (waterTimerRef.current !== null) {
      window.clearTimeout(waterTimerRef.current)
    }
    setIsWatering(true)
    setHydrationBoost(18)
    waterTimerRef.current = window.setTimeout(() => {
      setGrowthStep((prev) => (prev < GROWTH_STEPS.length - 1 ? prev + 1 : prev))
      waterTimerRef.current = window.setTimeout(() => {
        setIsWatering(false)
      }, 900)
    }, 650)
  }

  const handleMistLeaves = () => {
    if (mistTimerRef.current !== null) {
      window.clearTimeout(mistTimerRef.current)
    }
    setIsMisting(true)
    setHydrationBoost((b) => Math.min(24, b + 8))
    mistTimerRef.current = window.setTimeout(() => {
      setIsMisting(false)
    }, 1800)
  }

  const handleResetGrowth = () => {
    setIsAutoFlow(false)
    if (waterTimerRef.current !== null) {
      window.clearTimeout(waterTimerRef.current)
    }
    setIsWatering(false)
    setHydrationBoost(0)
    setGrowthStep(0)
  }

  const currentHydrationPct = Math.min(
    98,
    (GROWTH_STEPS[growthStep]?.baseHydration ?? 50) + (isWatering ? 12 : 0) + hydrationBoost,
  )

  const activePlant = SHOWCASE_PLANTS[activeIndex] ?? SHOWCASE_PLANTS[0]

  return (
    <div className="bg-[#dcecd4] text-[#11281b]">
      {/* ═══════════════════════════════════════════════════════════════
          SECTION 1 — HERO 3D MONSTERA DELICIOSA (Aligned Split Grid)
      ═══════════════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative flex min-h-[calc(100vh-76px)] items-center overflow-hidden bg-[#dcecd4] py-10 lg:py-12"
      >
        <div className="section-shell grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-6">
            <div className="hero-stagger inline-flex items-center gap-2.5 rounded-full border border-[#153422]/15 bg-white/55 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.28em] text-[#2f5b3d] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#3b7f4d]" />
              Botanical Exhibition · 2026
            </div>

            <div className="hero-stagger botanical-hairline my-6 h-px w-28" />

            <h1 className="hero-stagger font-serif text-4xl font-medium leading-[1.02] tracking-tight text-[#0f2418] sm:text-6xl lg:text-7xl">
              GROW YOUR OWN PARADISE.
            </h1>

            <p className="hero-stagger mt-4 max-w-md text-sm font-light leading-relaxed text-[#254431] sm:mt-6 sm:text-lg">
              Discover plants that bring life, beauty and freshness into your space.
            </p>

            <div className="hero-stagger mt-7 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
              <button
                type="button"
                onClick={scrollToShowcase}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#153422] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#f5f9f2] shadow-lg transition hover:bg-[#1e4630] sm:px-7 sm:py-4"
              >
                EXPLORE PLANTS
                <ArrowDown className="h-4 w-4" />
              </button>

              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full border border-[#153422]/25 bg-white/40 px-5 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#153422] transition hover:border-[#153422]/55 hover:bg-white/70 sm:px-6 sm:py-4"
              >
                Full Catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Framed 3D Monstera Stage */}
          <div className="lg:col-span-6">
            <div className="relative h-[38vh] min-h-[260px] w-full overflow-hidden rounded-[1.75rem] border border-[#153422]/12 bg-[#d5e7ce]/70 shadow-[0_24px_60px_rgba(24,54,36,0.12)] sm:h-[44vh] sm:rounded-[2rem] lg:h-[70vh] lg:min-h-[480px]">
              <HeroMonsteraScene />
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div className="pointer-events-none absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[10px] uppercase tracking-[0.32em] text-[#3a6647] sm:flex">
          <span>Scroll to Enter Exhibition</span>
          <span className="h-5 w-px bg-gradient-to-b from-[#153422]/45 to-transparent" />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SECTION 2 — PINNED 4-PLANT SCROLL-DRIVEN 3D SHOWCASE
      ═══════════════════════════════════════════════════════════════ */}
      <section
        id="exhibition-showcase"
        ref={showcaseRef}
        aria-label="Interactive 3D Plant Exhibition"
        style={{ backgroundColor: activePlant.lighting.bgColor }}
        className="relative min-h-screen w-full transition-colors duration-700 lg:h-screen lg:overflow-hidden"
      >
        <div className="section-shell flex h-full flex-col justify-between gap-4 py-8 sm:py-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-6 lg:pt-28 lg:pb-8">
          {/* Zone 1: Left Specimen Rail */}
          <div className="shrink-0 lg:col-span-2">
            <SpecimenRail
              plants={SHOWCASE_PLANTS}
              activeIndex={activeIndex}
              onSelect={jumpToPlant}
            />
          </div>

          {/* Zone 2: Framed 3D Plant Viewport + 3D Studio Controls */}
          <div className="relative h-[38vh] min-h-[260px] w-full overflow-hidden rounded-[1.75rem] border border-[#153422]/12 shadow-[0_24px_60px_rgba(24,54,36,0.10)] sm:h-[44vh] sm:rounded-[2rem] lg:col-span-5 lg:h-[68vh] lg:min-h-[480px]">
            <PlantScene
              plants={SHOWCASE_PLANTS}
              activeIndex={activeIndex}
              scrollStateRef={scrollStateRef}
              planterFinish={planterFinish}
              inspect360={inspect360}
              showScaleGuide={showScaleGuide}
            />

            {/* Floating 3D Studio Toolbar (Planter Finish, 360° Inspect, Scale Guide) */}
            <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#153422]/12 bg-white/75 px-3 py-2 backdrop-blur-md">
              <div className="flex items-center gap-1.5" role="group" aria-label="Planter finish">
                <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#456b50]">
                  Pot
                </span>
                {(
                  [
                    { id: 'original', label: 'Original', swatch: 'linear-gradient(135deg,#2c3630,#8b5640)' },
                    { id: 'slate', label: 'Slate', swatch: '#262d29' },
                    { id: 'ivory', label: 'Ivory', swatch: '#e2d9c8' },
                    { id: 'terracotta', label: 'Terracotta', swatch: '#b36647' },
                    { id: 'moss', label: 'Moss', swatch: '#3c5742' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    aria-label={`${item.label} planter finish`}
                    aria-pressed={planterFinish === item.id}
                    onClick={() => setPlanterFinish(item.id)}
                    className={`h-5 w-5 rounded-full border transition ${
                      planterFinish === item.id
                        ? 'scale-110 border-[#153422] ring-2 ring-[#153422]/30'
                        : 'border-[#153422]/25 hover:scale-105'
                    }`}
                    style={{ background: item.swatch }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setInspect360((v) => !v)}
                  aria-pressed={inspect360}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                    inspect360
                      ? 'bg-[#153422] text-[#f5f9f2]'
                      : 'bg-white/80 text-[#153422] hover:bg-white'
                  }`}
                >
                  <Orbit className="h-3 w-3" />
                  360°
                </button>

                <button
                  type="button"
                  onClick={() => setShowScaleGuide((v) => !v)}
                  aria-pressed={showScaleGuide}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                    showScaleGuide
                      ? 'bg-[#153422] text-[#f5f9f2]'
                      : 'bg-white/80 text-[#153422] hover:bg-white'
                  }`}
                >
                  <Ruler className="h-3 w-3" />
                  Scale
                </button>
              </div>
            </div>
          </div>

          {/* Zone 3: Aligned Floating Specification Card */}
          <div className="w-full lg:col-span-5 lg:h-[68vh] lg:min-h-[480px]">
            <PlantSpecification
              plant={activePlant}
              totalCount={SHOWCASE_PLANTS.length}
              activeIndex={activeIndex}
              onAddToCart={handleAddToCartById}
              onPrev={() =>
                jumpToPlant(
                  (activeIndex - 1 + SHOWCASE_PLANTS.length) % SHOWCASE_PLANTS.length,
                )
              }
              onNext={() =>
                jumpToPlant((activeIndex + 1) % SHOWCASE_PLANTS.length)
              }
              onSelectIndex={jumpToPlant}
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SECTION 3 — 3D FLOWER POT: FLOW WATER TO GROW STEPS
      ═══════════════════════════════════════════════════════════════ */}
      <section
        aria-label="Interactive 3D Plant Growth Steps"
        className="border-t border-[#153422]/10 bg-[#dcecd4] py-14 sm:py-24"
      >
        <div className="section-shell">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#3a6647]">
                Interactive Cultivation
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-[#0f2418] sm:text-5xl">
                From Seed to Bloom
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#254431]">
              Pour water into the terracotta pot and watch each botanical growth stage unfold in real-time 3D.
            </p>
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="relative h-[38vh] min-h-[300px] w-full overflow-hidden rounded-[2rem] border border-[#153422]/12 bg-[#d5e7ce] shadow-[0_24px_60px_rgba(24,54,36,0.10)] lg:col-span-6 lg:h-[540px]">
              <GrowthPotScene
                stepIndex={growthStep}
                isWatering={isWatering}
                sunlightLevel={sunlightLevel}
                isMisting={isMisting}
              />
            </div>

            <div className="lg:col-span-6 lg:h-[540px]">
              <GrowthStepsCard
                stepIndex={growthStep}
                isWatering={isWatering}
                isMisting={isMisting}
                hydrationPct={currentHydrationPct}
                sunlightLevel={sunlightLevel}
                onSelectStep={(idx) => {
                  setIsAutoFlow(false)
                  setIsWatering(idx === 1)
                  setHydrationBoost(0)
                  setGrowthStep(idx)
                }}
                onChangeSunlight={setSunlightLevel}
                onMistLeaves={handleMistLeaves}
                onPourAndGrow={handlePourAndGrow}
                onReset={handleResetGrowth}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SECTION 4 — SPECIMEN INDEX & BOTANICAL JOURNAL
      ═══════════════════════════════════════════════════════════════ */}
      <ExhibitionClosing
        plants={SHOWCASE_PLANTS}
        onSelectSpecimen={jumpToPlant}
        onSubscribe={onSubscribe}
      />
    </div>
  )
}
