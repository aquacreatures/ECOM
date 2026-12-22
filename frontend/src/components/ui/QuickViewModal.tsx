import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Star, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Product } from '../../data/products'
import { formatPrice } from '../../utils/format'

type Props = {
  product: Product | null
  isFavorite: boolean
  onClose: () => void
  onToggleFavorite: (id: number) => void
  onAddToCart: (product: Product) => void
}

export function QuickViewModal({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToCart,
}: Props) {
  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} quick view`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10261b]/60 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-3xl rounded-[2rem] border border-[#dfe8dd] bg-[#f5f6f2] p-5 shadow-[0_28px_80px_rgba(20,28,22,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid gap-6 md:grid-cols-2">
              {/* Image */}
              <div className="overflow-hidden rounded-[1.5rem] border border-[#dfe8dd] bg-white">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-72 w-full object-cover"
                />
              </div>

              {/* Info */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="rounded-full bg-[#edf4ea] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#355a44]">
                    {product.category}
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close quick view"
                    className="rounded-full border border-[#dfe8dd] bg-white p-1.5 text-[#234a39] hover:bg-[#f0f5ee] transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-2xl font-bold text-[#173827]">{product.name}</h3>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(product.id)}
                    aria-label={isFavorite ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-[#dfe8dd] bg-white text-[#1d3d2b] hover:scale-110 transition"
                  >
                    <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#d94f55] text-[#d94f55]' : ''}`} />
                  </button>
                </div>

                <div className="flex items-center gap-1 text-[#efb64f]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                  <span className="ml-1 text-xs text-[#5d7e63]">{product.rating}</span>
                </div>

                <p className="text-sm leading-relaxed text-[#4f6554]">{product.description}</p>

                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-bold text-[#173827]">{formatPrice(product.price)}</span>
                  <span className="text-sm text-[#839580] line-through">{formatPrice(product.oldPrice)}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { label: 'Size', value: product.size },
                    { label: 'Sunlight', value: product.sunlight },
                    { label: 'Watering', value: product.water },
                    { label: 'Stock', value: `${product.stock} units` },
                  ].map(({ label, value }) => (
                    <div key={label} className="rounded-xl border border-[#e8f0e8] bg-white p-2.5">
                      <p className="text-[#8da890]">{label}</p>
                      <p className="font-medium text-[#1d3d2b]">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => { onAddToCart(product); onClose() }}
                    disabled={product.stock === 0}
                    className="flex-1 rounded-full bg-[#1d3d2b] px-4 py-2.5 text-sm font-medium text-white shadow-md disabled:opacity-50 transition hover:bg-[#153425]"
                  >
                    {product.stock === 0 ? 'Sold out' : 'Add to Cart'}
                  </button>
                  <Link
                    to={`/product/${product.id}`}
                    onClick={onClose}
                    className="rounded-full border border-[#dfe8dd] bg-white px-4 py-2.5 text-sm font-medium text-[#1d3d2b] hover:bg-[#f0f5ee] transition"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
