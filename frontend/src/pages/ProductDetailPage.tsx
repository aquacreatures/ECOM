import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Heart, Minus, Plus, Star } from 'lucide-react'
import type { Product } from '../data/products'
import { formatPrice } from '../utils/format'

type Props = {
  products: Product[]
  favorites: number[]
  onToggleFavorite: (id: number) => void
  onAddToCart: (product: Product, quantity?: number) => void
}

function ProductDetail({
  product,
  products,
  favorites,
  onToggleFavorite,
  onAddToCart,
}: Props & { product: Product }) {
  const [quantity, setQuantity] = useState(1)
  const [addedToCart, setAddedToCart] = useState(false)

  const relatedProducts = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 3)

  const handleAddToCart = () => {
    onAddToCart(product, quantity)
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  const discountPct = Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)

  return (
    <main className="section-shell py-12">
      {/* Main product grid */}
      <div className="grid gap-8 rounded-[2rem] border border-[#dfe8dd] bg-white/85 p-6 shadow-[0_18px_50px_rgba(25,41,31,0.1)] lg:grid-cols-[1.05fr_0.95fr] lg:p-8 backdrop-blur-sm">
        <div className="overflow-hidden rounded-[1.75rem] border border-[#e5ece3] bg-[#f3f7f2] shadow-inner">
          <img src={product.image} alt={product.name} className="h-full min-h-[400px] w-full object-cover" />
        </div>

        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#5d7e63]">
                {product.category}
              </p>
              <h3 className="mt-2 text-3xl font-bold tracking-[-0.05em] text-[#173827]">
                {product.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              aria-label={favorites.includes(product.id) ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#dfe8dd] bg-white text-[#1d3d2b] shadow-sm transition hover:scale-110"
            >
              <Heart className={`h-4 w-4 ${favorites.includes(product.id) ? 'fill-[#d94f55] text-[#d94f55]' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-2 text-[#efb64f]">
            {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
            <span className="text-sm font-medium text-[#446154]">{product.rating}/5 · 284 reviews</span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-[#173827]">{formatPrice(product.price)}</span>
            <span className="text-lg text-[#7d8f7b] line-through">{formatPrice(product.oldPrice)}</span>
            <span className="rounded-full bg-[#edf9f0] px-3 py-1 text-xs font-semibold text-[#2d7a3a]">
              {discountPct}% off
            </span>
          </div>

          <p className="leading-relaxed text-[#526a57]">{product.description}</p>

          {/* Quantity + add to cart */}
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-full border border-[#dfe8dd] bg-[#f7faf6] p-1 shadow-sm">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((c) => Math.max(1, c - 1))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#183b2d] transition hover:bg-[#e8f0e8]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-semibold text-[#173827]">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= product.stock}
                onClick={() => setQuantity((c) => Math.min(product.stock, c + 1))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#183b2d] transition hover:bg-[#e8f0e8] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`flex-1 rounded-full px-5 py-3 text-sm font-medium shadow-md transition ${
                addedToCart
                  ? 'bg-[#3d9141] text-white'
                  : 'bg-[#1d3d2b] text-[#f3efe7] hover:bg-[#153425]'
              }`}
            >
              {addedToCart ? '✓ Added to cart!' : product.stock === 0 ? 'Sold out' : 'Add to Cart'}
            </button>
          </div>

          {/* Specs */}
          <div className="grid grid-cols-2 gap-2.5 rounded-[1.5rem] border border-[#e8efe7] bg-[#f8fbf7] p-4">
            {[
              { label: 'Size', value: product.size },
              { label: 'Sunlight', value: product.sunlight },
              { label: 'Watering', value: product.water },
              { label: 'Stock', value: `${product.stock} units` },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between gap-2 rounded-xl border border-[#e5ece3] bg-white p-2.5">
                <span className="text-xs text-[#7d9e80]">{label}</span>
                <span className="text-right text-xs font-medium text-[#1d3d2b]">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <div className="mt-14">
          <h4 className="mb-6 text-2xl font-bold tracking-[-0.04em] text-[#173827]">Related plants</h4>
          <div className="grid gap-6 md:grid-cols-3">
            {relatedProducts.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                className="group overflow-hidden rounded-[1.75rem] border border-[#dfe8dd] bg-white/80 shadow-[0_18px_40px_rgba(25,41,31,0.08)] transition hover:-translate-y-2 hover:shadow-xl"
              >
                <img src={item.image} alt={item.name} className="h-56 w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h5 className="text-lg font-semibold text-[#173827]">{item.name}</h5>
                    <span className="text-sm font-bold text-[#1d3d2b]">{formatPrice(item.price)}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#5d7e63]">{item.category}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}

export function ProductDetailPage(props: Props) {
  const { productId } = useParams()
  const product = props.products.find((item) => item.id === Number(productId))

  if (!product) {
    return (
      <main className="section-shell py-16">
        <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-10 text-center shadow-[0_18px_40px_rgba(25,41,31,0.08)]">
          <h3 className="text-2xl font-semibold text-[#173827]">Plant not found</h3>
          <Link to="/shop" className="mt-5 inline-flex rounded-full bg-[#1d3d2b] px-5 py-3 text-sm font-medium text-[#f2efe8]">
            Continue shopping
          </Link>
        </div>
      </main>
    )
  }

  return <ProductDetail key={product.id} product={product} {...props} />
}
