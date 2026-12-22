import { lazy, Suspense, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import type { Product } from '../data/products'
import { productCategories } from '../data/products'
import { ProductGrid } from '../components/ui/ProductGrid'

const AiRecommendations = lazy(() => import('../components/ai/AiRecommendations'))

type Props = {
  products: Product[]
  favorites: number[]
  onToggleFavorite: (id: number) => void
  onAddToCart: (product: Product, quantity?: number) => void
  onQuickView: (product: Product) => void
}

export function ShopPage({ products, favorites, onToggleFavorite, onAddToCart, onQuickView }: Props) {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('featured')

  const filteredProducts = useMemo(() => {
    const matches = products.filter((p) => {
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory
      const matchesSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesCategory && matchesSearch
    })

    const sorted = [...matches]
    if (sortBy === 'low-to-high') sorted.sort((a, b) => a.price - b.price)
    else if (sortBy === 'high-to-low') sorted.sort((a, b) => b.price - a.price)
    else if (sortBy === 'top-rated') sorted.sort((a, b) => b.rating - a.rating)
    else sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    return sorted
  }, [products, searchTerm, selectedCategory, sortBy])

  return (
    <main className="section-shell py-12">
      {/* AI Recommendations banner */}
      <div className="mb-8 reveal-up">
        <Suspense fallback={null}>
          <AiRecommendations
            products={products}
            onAddToCart={onAddToCart}
            onQuickView={onQuickView}
          />
        </Suspense>
      </div>

      {/* Toolbar */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between reveal-up">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#5d7e63]">Shop collection</p>
          <h3 className="mt-3 text-3xl font-bold tracking-[-0.05em] text-[#183a2a]">
            Premium plants for every corner
          </h3>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto sm:gap-3">
          <div className="flex flex-1 items-center gap-2 rounded-full border border-[#dfe8dd] bg-white/80 px-3 py-2 shadow-sm sm:flex-initial">
            <Search className="h-4 w-4 flex-shrink-0 text-[#5d7e63]" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search plants"
              placeholder="Search plants…"
              className="w-full bg-transparent text-sm text-[#3e5d4a] outline-none placeholder:text-[#7b8e7d] sm:w-40"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} aria-label="Clear search">
                <X className="h-3.5 w-3.5 text-[#5d7e63]" />
              </button>
            )}
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-full border border-[#dfe8dd] bg-white/80 px-3 py-2 text-sm text-[#3e5d4a] outline-none shadow-sm"
          >
            <option value="featured">Featured first</option>
            <option value="low-to-high">Price: Low to High</option>
            <option value="high-to-low">Price: High to Low</option>
            <option value="top-rated">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Category filters */}
      <div className="mb-8 flex flex-nowrap gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:pb-0 reveal-up">
        {productCategories.map((option) => (
          <button
            key={option}
            onClick={() => setSelectedCategory(option)}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition sm:text-sm ${
              selectedCategory === option
                ? 'border-[#1d3d2b] bg-[#1d3d2b] text-[#f2efe8] shadow-md'
                : 'border-[#dfe8dd] bg-white/80 text-[#304f3d] hover:border-[#b9c9b8] shadow-sm'
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      {/* Grid or empty state */}
      {filteredProducts.length > 0 ? (
        <ProductGrid
          products={filteredProducts}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
        />
      ) : (
        <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-10 text-center shadow-md">
          <p className="text-lg text-[#536758]">No plants match those filters.</p>
          <button
            type="button"
            onClick={() => { setSelectedCategory('All'); setSearchTerm('') }}
            className="mt-5 rounded-full bg-[#1d3d2b] px-5 py-3 text-sm font-medium text-[#f2efe8] shadow-md"
          >
            Clear filters
          </button>
        </div>
      )}
    </main>
  )
}
