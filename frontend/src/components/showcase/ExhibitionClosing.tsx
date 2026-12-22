import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Leaf } from 'lucide-react'
import type { ShowcasePlantConfig } from '../../data/showcasePlants'
import { formatPrice } from '../../utils/format'

interface ExhibitionClosingProps {
  plants: ShowcasePlantConfig[]
  onSelectSpecimen: (index: number) => void
  onSubscribe: (email: string) => Promise<void>
}

export function ExhibitionClosing({
  plants,
  onSelectSpecimen,
  onSubscribe,
}: ExhibitionClosingProps) {
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterMessage, setNewsletterMessage] = useState('')
  const [isSubscribing, setIsSubscribing] = useState(false)
  const carouselRef = useRef<HTMLDivElement>(null)

  const scrollCarousel = (direction: -1 | 1) => {
    const track = carouselRef.current
    if (!track) return
    const cardWidth = track.firstElementChild instanceof HTMLElement
      ? track.firstElementChild.offsetWidth + 16
      : 320
    track.scrollBy({ left: direction * cardWidth, behavior: 'smooth' })
  }

  const handleNewsletterSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubscribing(true)
    setNewsletterMessage('')
    try {
      await onSubscribe(newsletterEmail)
      setNewsletterEmail('')
      setNewsletterMessage('Your invitation to the AquaCreatures and Plants Journal is confirmed.')
    } catch (error) {
      setNewsletterMessage(
        error instanceof Error ? error.message : 'Unable to subscribe right now.',
      )
    } finally {
      setIsSubscribing(false)
    }
  }

  return (
    <section className="relative border-t border-[#153422]/10 bg-[#d5e7ce] py-20 sm:py-24 text-[#11281b]">
      <div className="section-shell space-y-20">
        {/* Structured Specimen Card Carousel */}
        <div>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#3a6647]">
                Exhibition Index
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-[#0f2418] sm:text-4xl">
                Featured Botanical Specimens
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollCarousel(-1)}
                  aria-label="Scroll specimens left"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#153422]/20 bg-white/70 text-[#153422] transition hover:bg-white hover:shadow-sm"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(1)}
                  aria-label="Scroll specimens right"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#153422]/20 bg-white/70 text-[#153422] transition hover:bg-white hover:shadow-sm"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <Link
                to="/shop"
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#153422] transition hover:text-[#2f6641]"
              >
                Browse All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="botanical-hairline my-6 h-px w-full" />

          <div
            ref={carouselRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 scroll-smooth"
          >
            {plants.map((plant, idx) => (
              <article
                key={plant.id}
                className="group flex min-w-[270px] flex-1 snap-start flex-col justify-between overflow-hidden rounded-3xl border border-[#153422]/12 bg-white/65 shadow-sm backdrop-blur-md transition hover:-translate-y-1 hover:border-[#153422]/30 hover:bg-white/85 hover:shadow-md sm:min-w-[290px]"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-[#c9dec1]">
                    <img
                      src={plant.fallbackImage}
                      alt={plant.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-[#153422]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f5f9f2] backdrop-blur-sm">
                      {plant.indexLabel}
                    </span>
                    <span className="absolute right-3.5 top-3.5 rounded-full bg-white/90 px-3 py-1 font-serif text-sm font-bold text-[#11281b] shadow-sm">
                      {formatPrice(plant.price)}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="font-serif text-2xl font-semibold text-[#0f2418]">
                      {plant.name}
                    </h3>
                    <p className="font-serif text-sm italic text-[#366b45]">
                      {plant.scientificName}
                    </p>
                    <p className="mt-2.5 text-xs font-normal leading-relaxed text-[#2d4e39]">
                      {plant.specs.light} · {plant.specs.watering}
                    </p>
                  </div>
                </div>

                <div className="mx-5 mb-5 flex items-center justify-between border-t border-[#153422]/10 pt-4 text-[11px] uppercase tracking-[0.2em]">
                  <button
                    type="button"
                    onClick={() => onSelectSpecimen(idx)}
                    className="font-semibold text-[#153422] transition hover:text-[#366b45]"
                  >
                    View in 3D
                  </button>
                  <Link
                    to={`/product/${plant.productId}`}
                    className="inline-flex items-center gap-1 font-medium text-[#366b45] transition hover:text-[#0f2418]"
                  >
                    Details
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Atelier & Newsletter */}
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.3em] text-[#3a6647]">
              <Leaf className="h-3.5 w-3.5 text-[#2d6e40]" />
              The AquaCreatures &amp; Plants Atelier
            </p>
            <h2 className="mt-4 font-serif text-4xl font-medium leading-tight text-[#0f2418] sm:text-5xl">
              Curated greenery, delivered in architectural vessels.
            </h2>
            <p className="mt-4 max-w-xl text-sm font-light leading-relaxed text-[#254431] sm:text-base">
              Every specimen is greenhouse-acclimated and paired with tailored care guidance. Explore our complete collection or consult our AI Care Advisor for light and watering recommendations.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#153422] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#f5f9f2] shadow-md transition hover:bg-[#1e4630]"
              >
                Visit the Shop
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/care-advisor"
                className="inline-flex items-center gap-2 rounded-full border border-[#153422]/25 bg-white/40 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#153422] transition hover:border-[#153422]/55 hover:bg-white/70"
              >
                AI Care Advisor
              </Link>
            </div>
          </div>

          <div className="editorial-glass rounded-3xl p-7 sm:p-9">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#3a6647]">
              Botanical Dispatch
            </p>
            <h3 className="mt-2 font-serif text-2xl font-medium text-[#0f2418]">
              Seasonal arrivals & care notes
            </h3>
            <p className="mt-2 text-xs font-light leading-relaxed text-[#2d4e39]">
              Receive quiet notes on rare specimen releases and seasonal care rituals.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@domain.com"
                aria-label="Email address"
                className="flex-1 rounded-full border border-[#153422]/20 bg-white/75 px-5 py-3 text-sm text-[#11281b] placeholder:text-[#456b50]/60 focus:border-[#153422]/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSubscribing}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#153422] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#f5f9f2] transition hover:bg-[#1e4630] disabled:opacity-60"
              >
                {isSubscribing ? 'Saving…' : 'Join'}
              </button>
            </form>
            {newsletterMessage && (
              <p role="status" className="mt-3 flex items-center gap-2 text-xs text-[#2d6e40]">
                <Check className="h-3.5 w-3.5" />
                {newsletterMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
