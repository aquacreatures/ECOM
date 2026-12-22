import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import type { Product } from '../data/products'
import { ProductGrid } from '../components/ui/ProductGrid'

type Props = {
  products: Product[]
  favorites: number[]
  onToggleFavorite: (id: number) => void
  onAddToCart: (product: Product, quantity?: number) => void
  onQuickView: (product: Product) => void
}

export function WishlistPage({ products, favorites, onToggleFavorite, onAddToCart, onQuickView }: Props) {
  const savedProducts = products.filter((p) => favorites.includes(p.id))

  return (
    <main className="section-shell py-12">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#5d7e63]">Your wishlist</p>
        <h2 className="mt-3 text-3xl font-bold tracking-[-0.05em] text-[#183a2a]">Plants you love</h2>
      </div>

      {savedProducts.length > 0 ? (
        <ProductGrid
          products={savedProducts}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
        />
      ) : (
        <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-12 text-center shadow-md">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf4ea]">
            <Heart className="h-7 w-7 text-[#5d7e63]" />
          </div>
          <p className="text-lg text-[#536758]">Your wishlist is empty.</p>
          <p className="mt-1 text-sm text-[#8da890]">
            Browse our collection and tap the heart on plants you love.
          </p>
          <Link to="/shop" className="mt-5 inline-flex rounded-full bg-[#1d3d2b] px-6 py-3 text-sm font-medium text-[#f2efe8] shadow-md">
            Explore plants
          </Link>
        </div>
      )}
    </main>
  )
}
