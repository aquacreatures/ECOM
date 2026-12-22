import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BedDouble,
  Brain,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudSun,
  Flower2,
  HeartHandshake,
  Leaf,
  Lightbulb,
  Palette,
  Sofa,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Utensils,
  Wind,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { Product } from '../../data/products'

type Props = {
  products: Product[]
  onAddToCart: (product: Product) => void
  onQuickView: (product: Product) => void
}

type Question = {
  id: string
  text: string
  options: Array<{ label: string; value: string; icon: LucideIcon }>
}

const questions: Question[] = [
  {
    id: 'space',
    text: 'What kind of space are you decorating?',
    options: [
      { label: 'Living room', value: 'living', icon: Sofa },
      { label: 'Bedroom', value: 'bedroom', icon: BedDouble },
      { label: 'Office / desk', value: 'office', icon: Briefcase },
      { label: 'Kitchen / balcony', value: 'outdoor', icon: Utensils },
    ],
  },
  {
    id: 'light',
    text: 'How much natural light does your space get?',
    options: [
      { label: 'Bright & sunny', value: 'bright', icon: Sun },
      { label: 'Moderate indirect', value: 'medium', icon: CloudSun },
      { label: 'Low / shaded', value: 'low', icon: Cloud },
      { label: 'Mostly artificial', value: 'artificial', icon: Lightbulb },
    ],
  },
  {
    id: 'care',
    text: 'How would you describe your plant care style?',
    options: [
      { label: 'I love tending plants', value: 'attentive', icon: HeartHandshake },
      { label: 'Weekly reminders work', value: 'moderate', icon: Calendar },
      { label: 'Low-maintenance preferred', value: 'low', icon: Sprout },
      { label: 'Complete beginner', value: 'beginner', icon: Sparkles },
    ],
  },
  {
    id: 'goal',
    text: 'What matters most to you?',
    options: [
      { label: 'Visual statement piece', value: 'statement', icon: Palette },
      { label: 'Air purification', value: 'air', icon: Wind },
      { label: 'Flowers & blooms', value: 'flowers', icon: Flower2 },
      { label: 'Cozy, calming vibe', value: 'calm', icon: Leaf },
    ],
  },
]

function scoreProduct(product: Product, answers: Record<string, string>): number {
  let score = 0
  const cat = product.category.toLowerCase()
  const name = product.name.toLowerCase()

  if (answers.space === 'office' && (cat.includes('succulent') || cat.includes('air purif'))) score += 3
  if (answers.space === 'living' && cat.includes('indoor')) score += 3
  if (answers.space === 'bedroom' && cat.includes('air purif')) score += 3
  if (answers.space === 'outdoor' && cat.includes('flower')) score += 2

  if (answers.light === 'bright' && (cat.includes('succulent') || cat.includes('cactus'))) score += 3
  if (answers.light === 'low' && (cat.includes('air purif') || name.includes('pothos') || name.includes('peace'))) score += 3
  if (answers.light === 'medium' && cat.includes('indoor')) score += 2

  if (answers.care === 'low' || answers.care === 'beginner') {
    if (cat.includes('succulent') || name.includes('pothos') || name.includes('peace') || name.includes('snake')) score += 3
  }
  if (answers.care === 'attentive' && cat.includes('flowering')) score += 2
  if (answers.care === 'attentive' && name.includes('bonsai')) score += 3

  if (answers.goal === 'statement' && (name.includes('monstera') || name.includes('bonsai') || name.includes('fiddle'))) score += 3
  if (answers.goal === 'air' && cat.includes('air purif')) score += 4
  if (answers.goal === 'flowers' && cat.includes('flower')) score += 4
  if (answers.goal === 'calm' && (name.includes('peace') || name.includes('pothos') || name.includes('palm'))) score += 3

  score += product.rating * 0.5
  if (product.stock > 10) score += 1
  if (product.featured) score += 1

  return score
}

const formatPrice = (value: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)

export default function AiRecommendations({ products, onAddToCart, onQuickView }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [recommendations, setRecommendations] = useState<Product[]>([])
  const [done, setDone] = useState(false)

  const reset = () => {
    setStep(0)
    setAnswers({})
    setRecommendations([])
    setDone(false)
  }

  const closeModal = () => {
    setIsOpen(false)
    reset()
  }

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
        setStep(0)
        setAnswers({})
        setRecommendations([])
        setDone(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen])

  const handleAnswer = (value: string) => {
    const newAnswers = { ...answers, [questions[step].id]: value }
    setAnswers(newAnswers)

    if (step < questions.length - 1) {
      setStep(step + 1)
    } else {
      const scored = products
        .filter((p) => p.stock > 0)
        .map((p) => ({ product: p, score: scoreProduct(p, newAnswers) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((s) => s.product)
      setRecommendations(scored)
      setDone(true)
    }
  }

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeModal}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0d2116]/65 p-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="AI Plant Finder"
            initial={{ scale: 0.96, opacity: 0, y: 18 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 18 }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-[2rem] border border-[#153422]/15 bg-[#f7faf4] shadow-[0_32px_90px_rgba(10,26,17,0.35)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[#143020] to-[#235237] px-6 py-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                  <Brain className="h-5 w-5 text-[#9fd89b]" />
                </div>
                <div>
                  <p className="text-sm font-semibold tracking-wide text-white">AI Plant Finder</p>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#9fd89b]">
                    {done ? 'Curated Matches' : `Question ${step + 1} of ${questions.length}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close AI Plant Finder"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              {!done ? (
                <>
                  {/* Progress bar */}
                  <div className="mb-6 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#dce8d8]">
                      <div
                        className="h-full rounded-full bg-[#1a402b] transition-all duration-500"
                        style={{ width: `${((step + 1) / questions.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-[#456b50]">
                      {Math.round(((step + 1) / questions.length) * 100)}%
                    </span>
                  </div>

                  <h3 className="mb-5 font-serif text-2xl font-semibold text-[#11281b] sm:text-3xl">
                    {questions[step].text}
                  </h3>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {questions[step].options.map((option) => {
                      const Icon = option.icon
                      const isSelected = answers[questions[step].id] === option.value
                      return (
                        <motion.button
                          key={option.value}
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleAnswer(option.value)}
                          className={`group flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition ${
                            isSelected
                              ? 'border-[#153422] bg-[#153422] text-white shadow-md'
                              : 'border-[#153422]/12 bg-white text-[#153422] shadow-sm hover:border-[#153422]/40 hover:bg-[#ebf4e7]'
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                              isSelected
                                ? 'bg-white/15 text-[#9fd89b]'
                                : 'bg-[#e4f0df] text-[#1f5c33] group-hover:bg-[#d5e8ce]'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span>{option.label}</span>
                        </motion.button>
                      )
                    })}
                  </div>

                  {step > 0 && (
                    <div className="mt-5 flex justify-start">
                      <button
                        type="button"
                        onClick={() => setStep((s) => Math.max(0, s - 1))}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#456b50] transition hover:text-[#153422]"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Previous
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div>
                  <div className="mb-5 flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e2efe0]">
                      <Sparkles className="h-5 w-5 text-[#1d4b2d]" />
                    </div>
                    <div>
                      <h3 className="font-serif text-2xl font-semibold text-[#11281b]">
                        Your perfect plant matches
                      </h3>
                      <p className="text-xs text-[#456b50]">
                        Curated for your space, light, and care rhythm
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {recommendations.map((product, index) => (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center gap-4 rounded-2xl border border-[#153422]/10 bg-white p-3.5 shadow-sm"
                      >
                        <div className="relative shrink-0">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                          {index === 0 && (
                            <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#e3a83b] text-[9px] font-bold text-white shadow-sm">
                              #1
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-serif text-lg font-semibold text-[#11281b]">
                            {product.name}
                          </p>
                          <div className="flex items-center gap-1.5 text-[#e3a83b]">
                            <Star className="h-3 w-3 fill-current" />
                            <span className="text-xs font-medium text-[#456b50]">{product.rating}</span>
                          </div>
                          <p className="mt-0.5 text-sm font-semibold text-[#153422]">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onAddToCart(product)
                              closeModal()
                            }}
                            className="rounded-full bg-[#153422] px-3.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#1e4630]"
                          >
                            Add to cart
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onQuickView(product)
                              closeModal()
                            }}
                            className="rounded-full border border-[#153422]/20 bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#153422] transition hover:bg-[#f0f6ed]"
                          >
                            Quick view
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button
                      type="button"
                      onClick={reset}
                      className="flex-1 rounded-full border border-[#153422]/20 bg-white py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#153422] transition hover:bg-[#f0f6ed]"
                    >
                      Try again
                    </button>
                    <button
                      type="button"
                      onClick={closeModal}
                      className="flex-1 rounded-full bg-[#153422] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#1e4630]"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return (
    <>
      {/* Trigger banner */}
      <div
        onClick={() => setIsOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setIsOpen(true)}
        className="group cursor-pointer overflow-hidden rounded-[2rem] border border-[#153422]/15 bg-gradient-to-r from-[#143020] to-[#235237] p-6 shadow-[0_18px_40px_rgba(25,41,31,0.16)] transition hover:-translate-y-0.5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm">
              <Brain className="h-6 w-6 text-[#9fd89b]" />
            </div>
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-white">
                AI Plant Finder
                <Sparkles className="h-3.5 w-3.5 text-[#9fd89b]" />
              </p>
              <p className="text-sm text-[#c4e3c1]">
                Answer 4 quick questions — get your perfect plant match
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium text-white transition group-hover:bg-white/25">
            Find my plant
            <ChevronRight className="h-4 w-4" />
          </div>
        </div>
      </div>

      {typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null}
    </>
  )
}
