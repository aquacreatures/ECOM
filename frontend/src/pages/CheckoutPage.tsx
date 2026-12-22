import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Minus, ShieldCheck, Tag, X } from 'lucide-react'
import type { Product } from '../data/products'
import { formatPrice } from '../utils/format'
import { validateCoupon } from '../lib/store'

type Props = {
  cartItems: Array<Product & { quantity: number }>
  subtotal: number
  shipping: number
  tax: number
  total: number
  onAdjustQuantity: (productId: number, delta: number) => void
  onRemoveItem: (productId: number) => void
  onPlaceOrder: (input: {
    customer: {
      name: string
      email: string
      phone: string
      city: string
      address: string
      instructions: string
    }
    couponCode?: string
  }) => Promise<string>
}

export function CheckoutPage({
  cartItems,
  subtotal,
  shipping,
  tax,
  total,
  onAdjustQuantity,
  onRemoveItem,
  onPlaceOrder,
}: Props) {
  const [orderId, setOrderId] = useState<string | null>(null)
  const [orderError, setOrderError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [promoInput, setPromoInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPct: number; discountAmount: number } | null>(null)
  const [promoMessage, setPromoMessage] = useState('')
  const [isApplyingPromo, setIsApplyingPromo] = useState(false)

  const inputCls =
    'w-full rounded-2xl border border-[#dfe8dd] bg-[#f8faf7] px-4 py-3 text-sm text-[#173827] outline-none focus:border-[#1d3d2b] transition'

  const handleApplyPromo = async () => {
    if (!promoInput.trim() || isApplyingPromo) return
    setIsApplyingPromo(true)
    setPromoMessage('')
    try {
      const res = await validateCoupon(promoInput.trim(), subtotal)
      setAppliedCoupon(res)
      setPromoMessage(`${res.code} applied (${res.discountPct}% off)`)
    } catch (err) {
      setAppliedCoupon(null)
      setPromoMessage(err instanceof Error ? err.message : 'Invalid promo code')
    } finally {
      setIsApplyingPromo(false)
    }
  }

  const effectiveDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0
  const discountedSub = Math.max(0, subtotal - effectiveDiscount)
  const finalShipping = discountedSub === 0 ? 0 : discountedSub >= 999 ? 0 : shipping
  const finalTax = appliedCoupon ? Math.round(discountedSub * 0.05) : tax
  const finalTotal = appliedCoupon ? discountedSub + finalShipping + finalTax : total

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    setOrderError('')
    const formData = new FormData(event.currentTarget)
    try {
      const placedOrderId = await onPlaceOrder({
        customer: {
          name: String(formData.get('name')),
          email: String(formData.get('email')),
          phone: String(formData.get('phone')),
          city: String(formData.get('city')),
          address: String(formData.get('address')),
          instructions: String(formData.get('instructions')),
        },
        couponCode: appliedCoupon?.code,
      })
      setOrderId(placedOrderId)
    } catch (error) {
      setOrderError(
        error instanceof Error ? error.message : 'Unable to start checkout. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Success screen ──
  if (orderId) {
    return (
      <main className="section-shell py-16">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mx-auto max-w-lg rounded-[2rem] border border-[#dfe8dd] bg-white/90 p-10 text-center shadow-[0_30px_80px_rgba(25,41,31,0.12)]"
        >
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#edf9ee]">
            <Check className="h-8 w-8 text-[#3d9141]" />
          </div>
          <h2 className="text-2xl font-bold text-[#173827]">Order confirmed!</h2>
          <p className="mt-2 text-[#5d7e63]">
            Your order <strong className="text-[#1d3d2b]">{orderId}</strong> has been placed successfully.
          </p>
          <p className="mt-3 text-sm text-[#8da890]">
            Your plants are being prepared for dispatch. You'll hear from us within 24 hours.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/shop" className="rounded-full bg-[#1d3d2b] px-6 py-3 text-sm font-medium text-white shadow-md">
              Continue shopping
            </Link>
            <Link to="/" className="rounded-full border border-[#dfe8dd] px-6 py-3 text-sm font-medium text-[#173827]">
              Back to home
            </Link>
          </div>
        </motion.div>
      </main>
    )
  }

  return (
    <main className="section-shell py-12">
      <div className="mb-8 reveal-up">
        <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#5d7e63]">Checkout</p>
        <h3 className="mt-3 text-3xl font-bold tracking-[-0.05em] text-[#183a2a]">Complete your order</h3>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Delivery form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-[2rem] border border-[#dfe8dd] bg-white/85 p-6 shadow-[0_18px_40px_rgba(25,41,31,0.08)] backdrop-blur-sm"
        >
          <h4 className="text-lg font-semibold text-[#173827]">Delivery details</h4>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1.5 text-sm text-[#486455]">
              <span className="font-medium">Full name</span>
              <input required name="name" autoComplete="name" className={inputCls} />
            </label>
            <label className="space-y-1.5 text-sm text-[#486455]">
              <span className="font-medium">Email</span>
              <input required name="email" type="email" autoComplete="email" className={inputCls} />
            </label>
            <label className="space-y-1.5 text-sm text-[#486455]">
              <span className="font-medium">Phone</span>
              <input required name="phone" autoComplete="tel" className={inputCls} />
            </label>
            <label className="space-y-1.5 text-sm text-[#486455]">
              <span className="font-medium">City</span>
              <input required name="city" autoComplete="address-level2" className={inputCls} />
            </label>
          </div>

          <label className="block space-y-1.5 text-sm text-[#486455]">
            <span className="font-medium">Delivery address</span>
            <textarea required name="address" autoComplete="street-address" className={`${inputCls} min-h-[100px] resize-none`} />
          </label>

          <label className="block space-y-1.5 text-sm text-[#486455]">
            <span className="font-medium">
              Delivery instructions{' '}
              <span className="font-normal text-[#8da890]">(optional)</span>
            </span>
            <textarea name="instructions" className={`${inputCls} min-h-[80px] resize-none`} />
          </label>

          <div className="rounded-2xl border border-[#dfe8dd] bg-[#f5faf5] p-4">
            <div className="flex items-center gap-2 text-sm text-[#3d6b4f]">
              <ShieldCheck className="h-4 w-4 flex-shrink-0" />
              <p>Your payment is secured with 256-bit SSL encryption via Razorpay. We never store card details.</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={cartItems.length === 0 || isSubmitting}
            className="w-full rounded-full bg-[#1d3d2b] py-3.5 text-sm font-semibold text-[#f3efe7] shadow-lg shadow-[#1d3d2b]/20 transition hover:bg-[#153425] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Placing order…' : 'Place Order'}
          </button>
          {orderError && (
            <p role="alert" className="rounded-2xl border border-[#f1d9d6] bg-[#fff7f5] p-4 text-sm text-[#9b3d38]">
              {orderError}
            </p>
          )}
        </form>

        {/* Order summary */}
        <aside className="rounded-[2rem] border border-[#dfe8dd] bg-[#f7faf6] p-6 shadow-[0_18px_40px_rgba(25,41,31,0.08)]">
          <h4 className="text-xl font-semibold text-[#173827]">Order summary</h4>

          <div className="mt-5 space-y-3">
            {cartItems.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-[#5b745c]">Your cart is empty.</p>
                <Link to="/shop" className="mt-3 inline-flex text-sm font-medium text-[#1d3d2b] hover:underline">
                  Browse plants →
                </Link>
              </div>
            ) : (
              cartItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-[#edf1ed] bg-white p-3 shadow-sm">
                  <img src={item.image} alt={item.name} className="h-16 w-16 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#173827]">{item.name}</p>
                    <p className="text-xs text-[#5d7e63]">{formatPrice(item.price)} × {item.quantity}</p>
                    <p className="text-xs font-semibold text-[#1d3d2b]">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name} quantity`}
                      onClick={() => onAdjustQuantity(item.id, -1)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#dfe8dd] bg-white text-[#183b2d] transition hover:bg-[#f0f5ee]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name} from cart`}
                      onClick={() => onRemoveItem(item.id)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#f1d9d6] bg-[#fef3f2] text-[#b84a4d] transition hover:bg-[#ffe8e5]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Promo Code */}
          {cartItems.length > 0 && (
            <div className="mt-5 border-t border-[#ebf1eb] pt-4">
              <div className="flex gap-2">
                <div className="flex flex-1 items-center gap-2 rounded-full border border-[#dfe8dd] bg-[#f8faf7] px-3.5 py-2">
                  <Tag className="h-3.5 w-3.5 text-[#5d7e63]" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. WELCOME10)"
                    className="w-full bg-transparent text-xs uppercase text-[#173827] outline-none placeholder:normal-case placeholder:text-[#7b8e7d]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  disabled={isApplyingPromo || !promoInput.trim()}
                  className="rounded-full bg-[#1d3d2b] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#153425] disabled:opacity-50"
                >
                  Apply
                </button>
              </div>
              {promoMessage && (
                <p className={`mt-1.5 text-xs ${appliedCoupon ? 'text-[#2d7a47]' : 'text-[#9b3d38]'}`}>
                  {promoMessage}
                </p>
              )}
            </div>
          )}

          <div className="mt-5 space-y-2.5 border-t border-[#ebf1eb] pt-4 text-sm text-[#405841]">
            <div className="flex items-center justify-between">
              <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
            </div>
            {effectiveDiscount > 0 && (
              <div className="flex items-center justify-between text-[#2d7a47]">
                <span>Discount ({appliedCoupon?.code})</span>
                <span>-{formatPrice(effectiveDiscount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span>Shipping</span><span>{finalShipping === 0 ? 'Free' : formatPrice(finalShipping)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Tax (5%)</span><span>{formatPrice(finalTax)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-[#ebf1eb] pt-3 text-base font-bold text-[#173827]">
              <span>Total</span><span>{formatPrice(finalTotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
