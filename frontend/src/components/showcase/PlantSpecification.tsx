import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Ruler,
  ShoppingBag,
  Sparkles,
  SunMedium,
} from 'lucide-react'
import type { ShowcasePlantConfig } from '../../data/showcasePlants'
import { formatPrice } from '../../utils/format'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface PlantSpecificationProps {
  plant: ShowcasePlantConfig
  totalCount: number
  activeIndex: number
  onAddToCart: (productId: number) => void
  onPrev: () => void
  onNext: () => void
  onSelectIndex: (index: number) => void
}

export function PlantSpecification({
  plant,
  totalCount,
  activeIndex,
  onAddToCart,
  onPrev,
  onNext,
  onSelectIndex,
}: PlantSpecificationProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const [addedPlantId, setAddedPlantId] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()
  const added = addedPlantId === plant.id

  useEffect(() => {
    if (!panelRef.current || reducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.spec-reveal',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      )
    }, panelRef)

    return () => ctx.revert()
  }, [plant.id, reducedMotion])

  const handleAdd = () => {
    onAddToCart(plant.productId)
    setAddedPlantId(plant.id)
    window.setTimeout(() => setAddedPlantId((curr) => (curr === plant.id ? null : curr)), 1800)
  }

  const specItems = [
    { label: 'Light', value: plant.specs.light, icon: SunMedium },
    { label: 'Watering', value: plant.specs.watering, icon: Droplets },
    { label: 'Maintenance', value: plant.specs.maintenance, icon: Sparkles },
    { label: 'Height', value: plant.specs.height, icon: Ruler },
  ]

  return (
    <aside
      ref={panelRef}
      aria-live="polite"
      className="editorial-glass flex w-full flex-col justify-between rounded-[2rem] p-5 text-[#11281b] sm:p-7 lg:h-full"
    >
      <div>
        {/* Top Bar: Specimen Tag + Carousel Prev/Next Controls */}
        <div className="spec-reveal flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-[#153422] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f5f9f2]">
              {plant.indexLabel} / 0{totalCount}
            </span>
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.2em] text-[#456b50] sm:inline">
              {plant.origin}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous plant"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#153422]/20 bg-white/60 text-[#153422] transition hover:bg-white hover:shadow-sm"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next plant"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#153422]/20 bg-white/60 text-[#153422] transition hover:bg-white hover:shadow-sm"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Thin botanical decorative line */}
        <div className="spec-reveal botanical-hairline my-4 h-px w-full" />

        {/* Title & Price Pill */}
        <div className="spec-reveal flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-[#0f2418] sm:text-4xl">
              {plant.name}
            </h2>
            <p className="mt-1 font-serif text-base italic text-[#366b45]">
              {plant.scientificName}
            </p>
          </div>
          <div className="shrink-0 rounded-2xl border border-[#153422]/12 bg-white/70 px-3.5 py-1.5 text-right shadow-sm">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#456b50]">Price</p>
            <p className="font-serif text-xl font-bold text-[#11281b] sm:text-2xl">
              {formatPrice(plant.price)}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="spec-reveal mt-3.5 text-sm font-normal leading-relaxed text-[#254431]">
          {plant.description}
        </p>

        {/* Individual animated specifications */}
        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
          {specItems.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="spec-reveal flex items-start gap-2.5 rounded-2xl border border-[#143422]/10 bg-white/65 px-3.5 py-3 shadow-sm"
            >
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#dcecd4] text-[#1f5c33]">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#456b50]">
                  {label}
                </dt>
                <dd className="mt-0.5 truncate text-xs font-medium text-[#11281b] sm:text-sm">
                  {value}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>

      {/* Bottom Actions & Interactive Carousel Dots */}
      <div className="mt-5 pt-2">
        <div className="spec-reveal flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#153422] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#f5f9f2] shadow-md transition hover:bg-[#1e4630] active:scale-[0.99]"
          >
            {added ? (
              <>
                <Check className="h-4 w-4 text-[#8fcf82]" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </>
            )}
          </button>

          <Link
            to={`/product/${plant.productId}`}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#153422]/25 bg-white/55 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#153422] transition hover:border-[#153422]/55 hover:bg-white"
          >
            Explore Details
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Clickable Carousel Dots */}
        <div className="spec-reveal mt-4 flex items-center gap-2" role="tablist" aria-label="Plant slides">
          {Array.from({ length: totalCount }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Show plant ${idx + 1}`}
              onClick={() => onSelectIndex(idx)}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? 'bg-[#153422]'
                  : 'bg-[#153422]/20 hover:bg-[#153422]/45'
              }`}
            />
          ))}
        </div>
      </div>
    </aside>
  )
}
