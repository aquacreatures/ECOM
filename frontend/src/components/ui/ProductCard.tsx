import { motion } from 'framer-motion'
import { ChevronRight, Heart, Sparkles, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Product } from '../../data/products'
import { formatPrice } from '../../utils/format'

type Props = {
  product: Product
  index?: number
  isFavorite: boolean
  onToggleFavorite: (id: number) => void
  onAddToCart: (product: Product) => void
  onQuickView: (product: Product) => void
}

export function ProductCard({
  product,
  index = 0,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onQuickView,
}: Props) {
  const discountPct = Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)

  const stockLabel =
    product.stock === 0
      ? 'Out of stock'
      : product.stock <= 5
      ? `Only ${product.stock} left`
      : product.stock <= 10
      ? 'Low stock'
      : 'In stock'

  const stockCls =
    product.stock === 0
      ? 'bg-[#fff1ee] text-[#b65145]'
      : product.stock <= 5
      ? 'bg-[#fff8e1] text-[#8a5e00]'
      : product.stock <= 10
      ? 'bg-[#fff3e0] text-[#7a4500]'
      : 'bg-[#edf7ea] text-[#2d593a]'

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      whileHover={{ y: -10 }}
      className="group overflow-hidden rounded-[2rem] border border-[#dfe8dd] bg-white/80 shadow-[0_20px_60px_rgba(25,41,31,0.12)] backdrop-blur-sm transition-all duration-500 group-hover:shadow-[0_30px_80px_rgba(25,41,31,0.20)] group-hover:border-[#c5d9c3]"
    >
      {/* Image */}
      <div className="relative">
        <button
          type="button"
          onClick={() => onToggleFavorite(product.id)}
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/85 text-[#1c3d2d] shadow-lg backdrop-blur-sm transition hover:scale-110"
          aria-label={isFavorite ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        >
          <Heart className={`h-4 w-4 transition ${isFavorite ? 'fill-[#d94f55] text-[#d94f55]' : ''}`} />
        </button>

        <div className="absolute left-4 top-4 z-10 rounded-full bg-[#1d3d2b] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#f4efe6] shadow-md">
          {product.badge}
        </div>

        {product.featured && (
          <div className="absolute left-4 top-12 z-10 mt-1.5 flex items-center gap-1 rounded-full bg-[#efb64f] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white shadow">
            <Sparkles className="h-2.5 w-2.5" />
            Featured
          </div>
        )}

        <div className="overflow-hidden bg-[#e9f3e5]">
          <img
            src={product.image}
            alt={product.name}
            className="h-72 w-full object-cover transition duration-700 group-hover:scale-110"
          />
        </div>
      </div>

      {/* Body */}
      <div className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#5b7d63]">
            {product.category}
          </span>
          <div className="flex items-center gap-1 text-[#efb64f]">
            <Star className="h-3.5 w-3.5 fill-current" />
            <span className="text-xs font-semibold text-[#304d39]">{product.rating}</span>
          </div>
        </div>

        <div>
          <h4 className="text-xl font-semibold text-[#173827]">{product.name}</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4f6554]">{product.description}</p>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-[#173827]">{formatPrice(product.price)}</span>
          <span className="text-sm text-[#839580] line-through">{formatPrice(product.oldPrice)}</span>
          <span className="rounded-full bg-[#edf9f0] px-2 py-0.5 text-[10px] font-semibold text-[#2d7a3a]">
            {discountPct}% off
          </span>
        </div>

        <span className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] ${stockCls}`}>
          {stockLabel}
        </span>

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            disabled={product.stock === 0}
            className="flex-1 rounded-full bg-[#1d3d2b] px-4 py-2.5 text-sm font-medium text-[#f5efe7] shadow-md shadow-[#1d3d2b]/15 transition hover:bg-[#153425] hover:shadow-lg disabled:opacity-50"
          >
            {product.stock === 0 ? 'Sold out' : 'Add to Cart'}
          </button>
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="rounded-full border border-[#dfe8dd] bg-white px-4 py-2.5 text-sm font-medium text-[#1d3d2b] transition hover:bg-[#f0f5ee]"
          >
            View
          </button>
          <Link
            to={`/product/${product.id}`}
            className="inline-flex items-center justify-center rounded-full border border-[#dfe8dd] bg-[#f5f7f3] px-3 py-2.5 text-[#173827] transition hover:bg-[#e8f0e8]"
            aria-label={`View ${product.name} details`}
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
