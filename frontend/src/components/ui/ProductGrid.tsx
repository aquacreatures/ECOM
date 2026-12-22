import type { Product } from '../../data/products'
import { ProductCard } from './ProductCard'

type Props = {
  products: Product[]
  favorites: number[]
  onToggleFavorite: (id: number) => void
  onAddToCart: (product: Product, quantity?: number) => void
  onQuickView: (product: Product) => void
}

export function ProductGrid({
  products,
  favorites,
  onToggleFavorite,
  onAddToCart,
  onQuickView,
}: Props) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          index={index}
          isFavorite={favorites.includes(product.id)}
          onToggleFavorite={onToggleFavorite}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  )
}
