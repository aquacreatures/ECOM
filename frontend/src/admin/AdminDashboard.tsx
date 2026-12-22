import {
  Activity,
  BadgeDollarSign,
  BarChart3,
  Bell,
  Bot,
  Box,
  Brain,
  CheckCircle,
  Download,
  Layers,
  MessageCircle,
  Package2,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Tag,
  Trash2,
  TrendingUp,
  Users,
  Warehouse,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import type { Product } from '../data/products'
import { productCategories } from '../data/products'
import type { Order } from '../data/orders'
import {
  createCoupon,
  createProduct,
  deleteCoupon,
  deleteProduct,
  fetchAllChatThreads,
  fetchCoupons,
  fetchCustomersAndSubscribers,
  fetchOrders,
  postAdminReply,
  toggleCoupon,
  updateChatThreadStatus,
  updateOrderStatus,
  updateProduct,
  type ChatThread,
  type Coupon,
  type CustomerRecord,
  type NewsletterSubscriber,
} from '../lib/store'
import { useCustomerAuth } from '../hooks/useCustomerAuth'

type AdminDashboardProps = {
  products: Product[]
  setProducts: Dispatch<SetStateAction<Product[]>>
}

const emptyProduct: Product = {
  id: 0,
  name: '',
  category: productCategories[1],
  price: 0,
  oldPrice: 0,
  rating: 5,
  badge: 'New',
  stock: 0,
  image: '',
  description: '',
  size: '',
  sunlight: '',
  water: '',
  featured: false,
}

// Mini inline bar chart for category distribution
function CategoryChart({ products }: { products: Product[] }) {
  const cats = productCategories.filter((c) => c !== 'All')
  const counts = cats.map((cat) => ({
    name: cat,
    count: products.filter((p) => p.category === cat).length,
    value: products.filter((p) => p.category === cat).reduce((s, p) => s + p.price * p.stock, 0),
  }))
  const maxCount = Math.max(...counts.map((c) => c.count), 1)

  return (
    <div className="space-y-2.5">
      {counts.map((cat) => (
        <div key={cat.name}>
          <div className="mb-1 flex items-center justify-between text-xs text-[#4d6752]">
            <span className="truncate max-w-[140px]">{cat.name}</span>
            <span className="font-medium text-[#173827]">{cat.count}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#edf4ea]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(cat.count / maxCount) * 100}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-[#2d6642] to-[#5da84e]"
            />
          </div>
        </div>
      ))}
    </div>
  )
}

// Revenue sparkline (simple visual)
function RevenueSparkline({ orders }: { orders: Order[] }) {
  const paid = orders.filter((o) => o.status === 'paid').slice(0, 10).reverse()
  if (paid.length < 2) return <p className="text-xs text-[#8da890]">Not enough data yet</p>

  const max = Math.max(...paid.map((o) => o.total), 1)
  const w = 200
  const h = 50
  const points = paid.map((o, i) => ({
    x: (i / (paid.length - 1)) * w,
    y: h - (o.total / max) * (h - 8) - 4,
  }))
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const area = `${path} L ${w} ${h} L 0 ${h} Z`

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="rev-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5da84e" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#5da84e" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#rev-grad)" />
      <path d={path} fill="none" stroke="#3d9141" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="#1d3d2b" />
      ))}
    </svg>
  )
}

// Order status pie donut
function OrderStatusDonut({ orders }: { orders: Order[] }) {
  const statuses: Array<{ key: Order['status']; color: string; label: string }> = [
    { key: 'paid', color: '#3d9141', label: 'Paid' },
    { key: 'pending', color: '#f0b429', label: 'Pending' },
    { key: 'failed', color: '#e05a47', label: 'Failed' },
    { key: 'expired', color: '#8d9da8', label: 'Expired' },
    { key: 'refunded', color: '#9b59b6', label: 'Refunded' },
    { key: 'refund_pending', color: '#d35400', label: 'Refund Pending' },
  ]
  const total = orders.length || 1
  let cumAngle = 0

  const slices = statuses.map((s) => {
    const count = orders.filter((o) => o.status === s.key).length
    const angle = (count / total) * 360
    const start = cumAngle
    cumAngle += angle
    return { ...s, count, angle, start }
  }).filter((s) => s.count > 0)

  if (slices.length === 0) {
    return <p className="text-center text-xs text-[#8da890]">No orders yet</p>
  }

  const r = 38
  const cx = 50
  const cy = 50
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const arcPath = (start: number, sweep: number) => {
    if (sweep >= 359.9) {
      return `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy}`
    }
    const x1 = cx + r * Math.cos(toRad(start - 90))
    const y1 = cy + r * Math.sin(toRad(start - 90))
    const x2 = cx + r * Math.cos(toRad(start + sweep - 90))
    const y2 = cy + r * Math.sin(toRad(start + sweep - 90))
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${x2} ${y2} Z`
  }

  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 100 100" className="w-24 flex-shrink-0">
        {slices.map((s) => (
          <path key={s.key} d={arcPath(s.start, s.angle)} fill={s.color} opacity={0.9} />
        ))}
        <circle cx={cx} cy={cy} r={22} fill="white" />
        <text x={cx} y={cy} textAnchor="middle" dy="0.3em" fontSize="10" fontWeight="600" fill="#173827">
          {orders.length}
        </text>
        <text x={cx} y={cy + 10} textAnchor="middle" fontSize="6" fill="#5d7e63">
          orders
        </text>
      </svg>
      <div className="space-y-1.5">
        {slices.map((s) => (
          <div key={s.key} className="flex items-center gap-2 text-xs">
            <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
            <span className="text-[#4d6752]">{s.label}</span>
            <span className="ml-auto font-semibold text-[#173827]">{s.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// AI insights panel
function AiInsights({ products, orders }: { products: Product[]; orders: Order[] }) {
  const insights = useMemo(() => {
    const tips: Array<{ icon: string; text: string; type: 'info' | 'warning' | 'success' }> = []

    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5)
    const outOfStock = products.filter((p) => p.stock === 0)
    const paidRevenue = orders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.total, 0)
    const featuredCount = products.filter((p) => p.featured).length
    const pendingOrders = orders.filter((o) => o.status === 'pending').length
    const avgOrderValue = orders.filter((o) => o.status === 'paid').length > 0
      ? paidRevenue / orders.filter((o) => o.status === 'paid').length
      : 0

    if (outOfStock.length > 0) {
      tips.push({ icon: '📦', text: `${outOfStock.length} product${outOfStock.length > 1 ? 's' : ''} out of stock — restock soon to avoid missed sales`, type: 'warning' })
    }
    if (lowStock.length > 0) {
      tips.push({ icon: '⚠️', text: `${lowStock.map((p) => p.name).join(', ')} running very low (≤5 units)`, type: 'warning' })
    }
    if (featuredCount === 0) {
      tips.push({ icon: '⭐', text: 'No featured products set — feature your bestsellers to boost conversions on the homepage', type: 'info' })
    }
    if (featuredCount > 5) {
      tips.push({ icon: '🎯', text: `${featuredCount} products featured — consider narrowing to 3–4 for stronger homepage impact`, type: 'info' })
    }
    if (pendingOrders > 3) {
      tips.push({ icon: '🕐', text: `${pendingOrders} pending orders — these will expire in 15 min if unpaid; stock will auto-restore`, type: 'info' })
    }
    if (avgOrderValue > 0) {
      tips.push({ icon: '📈', text: `Average order value ₹${Math.round(avgOrderValue).toLocaleString('en-IN')} — consider bundle deals to increase this`, type: 'success' })
    }
    if (paidRevenue > 0) {
      tips.push({ icon: '💰', text: `Total revenue from last 50 orders: ₹${paidRevenue.toLocaleString('en-IN')}`, type: 'success' })
    }
    if (tips.length === 0) {
      tips.push({ icon: '✅', text: 'Store is in great shape! All stock levels healthy, orders processing normally', type: 'success' })
    }

    return tips
  }, [products, orders])

  const typeStyle = {
    info: 'border-[#d5e8f5] bg-[#f0f8ff] text-[#1a4d6e]',
    warning: 'border-[#f5e0d5] bg-[#fff8f5] text-[#7a3d2a]',
    success: 'border-[#d5efd7] bg-[#f0fef2] text-[#1a5c2a]',
  }

  return (
    <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-5 shadow-[0_18px_40px_rgba(25,41,31,0.06)]">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf4ea]">
          <Brain className="h-5 w-5 text-[#1d3d2b]" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-[#173827]">AI Store Insights</h3>
          <p className="text-xs text-[#5d7e63]">Smart recommendations for your store</p>
        </div>
        <Sparkles className="ml-auto h-4 w-4 text-[#5da84e]" />
      </div>
      <div className="space-y-2.5">
        {insights.map((insight, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${typeStyle[insight.type]}`}
          >
            <span className="text-base leading-none flex-shrink-0">{insight.icon}</span>
            <span className="leading-snug">{insight.text}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function ProductEditor({
  product,
  onClose,
  onSave,
}: {
  product: Product
  onClose: () => void
  onSave: (product: Product) => Promise<void>
}) {
  const [formProduct, setFormProduct] = useState(product)
  const [saveError, setSaveError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [imagePreview, setImagePreview] = useState(product.image)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)
    setSaveError('')
    try {
      await onSave(formProduct)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to save product')
    } finally {
      setIsSaving(false)
    }
  }

  const updateField = <K extends keyof Product>(field: K, value: Product[K]) => {
    setFormProduct((current) => ({ ...current, [field]: value }))
    if (field === 'image') setImagePreview(value as string)
  }

  const inputCls = 'w-full rounded-xl border border-[#dfe8dd] bg-white px-3 py-2.5 text-sm text-[#173827] outline-none focus:border-[#1d3d2b] transition'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10261b]/55 p-4 backdrop-blur-sm">
      <motion.form
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onSubmit={handleSubmit}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-[#dfe8dd] bg-[#f7faf6] p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#5d7e63]">Product catalog</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#173827]">{product.id ? 'Edit product' : 'Add new product'}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close product form" className="rounded-full border border-[#dfe8dd] bg-white p-2 text-[#173827] hover:bg-[#f0f5ee]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm text-[#486455]">
                <span className="font-medium">Name</span>
                <input required value={formProduct.name} onChange={(e) => updateField('name', e.target.value)} className={inputCls} />
              </label>
              <label className="space-y-1 text-sm text-[#486455]">
                <span className="font-medium">Category</span>
                <select value={formProduct.category} onChange={(e) => updateField('category', e.target.value)} className={inputCls}>
                  {productCategories.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="space-y-1 text-sm text-[#486455]">
                <span className="font-medium">Price (₹)</span>
                <input required min="0" type="number" value={formProduct.price} onChange={(e) => updateField('price', Number(e.target.value))} className={inputCls} />
              </label>
              <label className="space-y-1 text-sm text-[#486455]">
                <span className="font-medium">Compare-at price (₹)</span>
                <input required min="0" type="number" value={formProduct.oldPrice} onChange={(e) => updateField('oldPrice', Number(e.target.value))} className={inputCls} />
              </label>
              <label className="space-y-1 text-sm text-[#486455]">
                <span className="font-medium">Stock quantity</span>
                <input required min="0" type="number" value={formProduct.stock} onChange={(e) => updateField('stock', Number(e.target.value))} className={inputCls} />
              </label>
              <label className="space-y-1 text-sm text-[#486455]">
                <span className="font-medium">Badge</span>
                <input required value={formProduct.badge} onChange={(e) => updateField('badge', e.target.value)} className={inputCls} />
              </label>
              <label className="space-y-1 text-sm text-[#486455]">
                <span className="font-medium">Size</span>
                <input required value={formProduct.size} onChange={(e) => updateField('size', e.target.value)} placeholder="e.g. M - 2 ft" className={inputCls} />
              </label>
              <label className="space-y-1 text-sm text-[#486455]">
                <span className="font-medium">Sunlight</span>
                <input required value={formProduct.sunlight} onChange={(e) => updateField('sunlight', e.target.value)} placeholder="e.g. Bright indirect" className={inputCls} />
              </label>
              <label className="sm:col-span-2 space-y-1 text-sm text-[#486455]">
                <span className="font-medium">Watering schedule</span>
                <input required value={formProduct.water} onChange={(e) => updateField('water', e.target.value)} placeholder="e.g. Every 7-10 days" className={inputCls} />
              </label>
            </div>

            <label className="block space-y-1 text-sm text-[#486455]">
              <span className="font-medium">Image URL</span>
              <input required type="url" value={formProduct.image} onChange={(e) => updateField('image', e.target.value)} className={inputCls} placeholder="https://..." />
            </label>

            <label className="block space-y-1 text-sm text-[#486455]">
              <span className="font-medium">Description</span>
              <textarea required value={formProduct.description} onChange={(e) => updateField('description', e.target.value)} className={`${inputCls} min-h-24 resize-y`} />
            </label>

            <label className="flex items-center gap-3 rounded-xl border border-[#dfe8dd] bg-white p-3 text-sm text-[#486455] cursor-pointer hover:bg-[#f0f5ee]">
              <input type="checkbox" checked={formProduct.featured} onChange={(e) => updateField('featured', e.target.checked)} className="h-4 w-4 accent-[#1d3d2b]" />
              <div>
                <span className="font-medium text-[#173827]">Feature this product</span>
                <p className="text-xs text-[#8da890]">Shows on homepage collection and gets a highlight badge</p>
              </div>
            </label>
          </div>

          {/* Image preview + stats */}
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#dfe8dd] bg-white">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="h-52 w-full object-cover" onError={() => setImagePreview('')} />
              ) : (
                <div className="flex h-52 items-center justify-center bg-[#f0f5ee] text-[#8da890]">
                  <Box className="h-10 w-10" />
                </div>
              )}
              <div className="p-3">
                <p className="text-xs font-medium text-[#5d7e63]">Image preview</p>
              </div>
            </div>

            {formProduct.price > 0 && formProduct.oldPrice > 0 && (
              <div className="rounded-xl border border-[#dfe8dd] bg-white p-3 text-sm">
                <p className="text-xs text-[#8da890] uppercase tracking-[0.2em] mb-2">Quick stats</p>
                <div className="space-y-1.5 text-[#486455]">
                  <div className="flex justify-between">
                    <span>Discount</span>
                    <strong className="text-[#1d3d2b]">
                      {Math.round(((formProduct.oldPrice - formProduct.price) / formProduct.oldPrice) * 100)}%
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Stock value</span>
                    <strong className="text-[#1d3d2b]">₹{(formProduct.price * formProduct.stock).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {saveError && <p role="alert" className="mt-4 rounded-xl border border-[#f1d9d6] bg-[#fff7f5] p-3 text-sm text-[#9b3d38]">{saveError}</p>}
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-full border border-[#dfe8dd] bg-white px-5 py-2.5 text-sm text-[#173827] hover:bg-[#f0f5ee]">Cancel</button>
          <button type="submit" disabled={isSaving} className="inline-flex items-center gap-2 rounded-full bg-[#1d3d2b] px-5 py-2.5 text-sm font-medium text-[#f4efe7] disabled:opacity-60">
            {isSaving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle className="h-3.5 w-3.5" />}
            {isSaving ? 'Saving…' : 'Save product'}
          </button>
        </div>
      </motion.form>
    </div>
  )
}

function AdminPanel({
  products,
  setProducts,
  orders,
  setOrders,
  chatThreads,
  setChatThreads,
  customers,
  subscribers,
  coupons,
  setCoupons,
  onSignOut,
  error,
  setError,
}: AdminDashboardProps & {
  orders: Order[]
  setOrders: Dispatch<SetStateAction<Order[]>>
  chatThreads: ChatThread[]
  setChatThreads: Dispatch<SetStateAction<ChatThread[]>>
  customers: CustomerRecord[]
  subscribers: NewsletterSubscriber[]
  coupons: Coupon[]
  setCoupons: Dispatch<SetStateAction<Coupon[]>>
  onSignOut: () => void
  error: string
  setError: (message: string) => void
}) {
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined)
  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'orders' | 'customers' | 'coupons' | 'chat' | 'analytics'>('overview')
  const [orderSearch, setOrderSearch] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all')
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [adminReplyText, setAdminReplyText] = useState('')
  const [isReplying, setIsReplying] = useState(false)
  const [newCouponCode, setNewCouponCode] = useState('')
  const [newCouponPct, setNewCouponPct] = useState(10)
  const [newCouponMin, setNewCouponMin] = useState(100)
  const [isSavingCoupon, setIsSavingCoupon] = useState(false)

  const handleOrderStatusChange = async (orderId: string, status: Order['status']) => {
    try {
      const updated = await updateOrderStatus(orderId, status)
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update order status')
    }
  }

  const handleCreateCoupon = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!newCouponCode.trim() || isSavingCoupon) return
    setIsSavingCoupon(true)
    try {
      const created = await createCoupon({
        code: newCouponCode.trim().toUpperCase(),
        discountPct: newCouponPct,
        minOrder: newCouponMin,
      })
      setCoupons((prev) => [created, ...prev])
      setNewCouponCode('')
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create coupon')
    } finally {
      setIsSavingCoupon(false)
    }
  }

  const handleToggleCoupon = async (coupon: Coupon) => {
    try {
      const updated = await toggleCoupon(coupon.id, !coupon.active)
      setCoupons((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update coupon')
    }
  }

  const handleDeleteCoupon = async (id: string) => {
    try {
      await deleteCoupon(id)
      setCoupons((prev) => prev.filter((c) => c.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete coupon')
    }
  }

  const activeThread = useMemo(
    () => chatThreads.find((t) => t.sessionId === selectedSessionId) ?? chatThreads[0] ?? null,
    [chatThreads, selectedSessionId],
  )

  const handleSendAdminReply = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!activeThread || !adminReplyText.trim() || isReplying) return
    setIsReplying(true)
    try {
      const updated = await postAdminReply(activeThread.sessionId, adminReplyText.trim(), 'needs_admin')
      setChatThreads((prev) => prev.map((t) => (t.sessionId === updated.sessionId ? updated : t)))
      setAdminReplyText('')
      setError('')
    } catch (replyErr) {
      setError(replyErr instanceof Error ? replyErr.message : 'Unable to send reply')
    } finally {
      setIsReplying(false)
    }
  }

  const handleResolveThread = async (sessionId: string) => {
    try {
      const updated = await updateChatThreadStatus(sessionId, 'resolved')
      setChatThreads((prev) => prev.map((t) => (t.sessionId === updated.sessionId ? updated : t)))
    } catch (statusErr) {
      setError(statusErr instanceof Error ? statusErr.message : 'Unable to update chat status')
    }
  }

  const inventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0)
  const lowStockCount = products.filter((p) => p.stock <= 10).length
  const featuredCount = products.filter((p) => p.featured).length
  const paidOrders = orders.filter((o) => o.status === 'paid')
  const totalOrderValue = paidOrders.reduce((sum, o) => sum + o.total, 0)
  const outOfStockCount = products.filter((p) => p.stock === 0).length

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter
      const matchesSearch = !orderSearch || o.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) || o.customer.name.toLowerCase().includes(orderSearch.toLowerCase())
      return matchesStatus && matchesSearch
    })
  }, [orders, orderSearch, orderStatusFilter])

  const handleSaveProduct = async (product: Product) => {
    try {
      const savedProduct = product.id
        ? await updateProduct(product.id, product)
        : await createProduct(product)
      setProducts((current) =>
        product.id
          ? current.map((item) => (item.id === savedProduct.id ? savedProduct : item))
          : [...current, savedProduct],
      )
      setError('')
      setEditingProduct(undefined)
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : 'Unable to save product'
      setError(message)
      throw new Error(message)
    }
  }

  const handleDeleteProduct = async (productId: number) => {
    if (!window.confirm('Delete this product from the catalog? This cannot be undone.')) return
    try {
      await deleteProduct(productId)
      setProducts((current) => current.filter((p) => p.id !== productId))
      setError('')
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete product')
    }
  }

  const handleAdjustStock = async (productId: number, delta: number) => {
    const product = products.find((item) => item.id === productId)
    if (!product) return
    const stock = Math.max(0, product.stock + delta)
    try {
      await updateProduct(productId, { stock })
      setProducts((current) => current.map((item) => (item.id === productId ? { ...item, stock } : item)))
      setError('')
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update inventory')
    }
  }

  const handleToggleFeatured = async (productId: number) => {
    const product = products.find((item) => item.id === productId)
    if (!product) return
    const featured = !product.featured
    try {
      await updateProduct(productId, { featured })
      setProducts((current) => current.map((item) => (item.id === productId ? { ...item, featured } : item)))
      setError('')
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update featured status')
    }
  }

  const statusBadge = (status: Order['status']) => {
    const map: Record<string, string> = {
      paid: 'bg-[#edf9ee] text-[#1f5c3e]',
      processing: 'bg-[#eef5fb] text-[#1f5c78]',
      shipped: 'bg-[#eef0ff] text-[#3a3f99]',
      delivered: 'bg-[#e3f5e6] text-[#16522e]',
      pending: 'bg-[#fff8e1] text-[#8a5e00]',
      failed: 'bg-[#fff1ee] text-[#b65145]',
      cancelled: 'bg-[#fff1ee] text-[#b65145]',
      expired: 'bg-[#f5f5f5] text-[#666]',
      refund_pending: 'bg-[#fff0e8] text-[#8a4400]',
      refunded: 'bg-[#f0f0ff] text-[#4040aa]',
    }
    return map[status] ?? 'bg-[#f5f5f5] text-[#666]'
  }

  const needsAdminCount = chatThreads.filter((t) => t.status === 'needs_admin').length

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Layers },
    { id: 'inventory', label: 'Inventory', icon: Box },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'chat', label: needsAdminCount > 0 ? `Chat (${needsAdminCount})` : 'Customer Chat', icon: MessageCircle },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ] as const

  return (
    <main className="section-shell py-10">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1d3d2b]">
              <Sparkles className="h-5 w-5 text-[#a8d89a]" />
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#5d7e63]">Admin dashboard</p>
              <h1 className="text-2xl font-semibold tracking-[-0.04em] text-[#173827]">AquaCreatures &amp; Plants Operations</h1>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onSignOut} className="rounded-full border border-[#dfe8dd] bg-white px-4 py-2.5 text-sm font-medium text-[#173827] hover:bg-[#f0f5ee]">
            Sign out
          </button>
          <button
            type="button"
            onClick={() => setEditingProduct(null)}
            className="inline-flex items-center gap-2 rounded-full bg-[#1d3d2b] px-4 py-2.5 text-sm font-medium text-[#f4efe7] shadow-lg shadow-[#1d3d2b]/20"
          >
            <Plus className="h-4 w-4" />
            Add product
          </button>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
          className="mb-6 flex items-start gap-2 rounded-xl border border-[#f1d9d6] bg-[#fff7f5] p-3 text-sm text-[#9b3d38]"
        >
          <Bell className="mt-0.5 h-4 w-4 flex-shrink-0" />
          {error}
        </motion.div>
      )}

      {/* Stats grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Revenue', value: `₹${totalOrderValue.toLocaleString('en-IN')}`, sub: 'From paid orders', icon: BadgeDollarSign, trend: `${paidOrders.length} paid`, color: 'from-[#1d3d2b] to-[#2d6642]' },
          { label: 'Inventory Value', value: `₹${inventoryValue.toLocaleString('en-IN')}`, sub: 'At current prices', icon: Warehouse, trend: `${products.length} products`, color: 'from-[#2a5c2a] to-[#4a8c4a]' },
          { label: 'Total Orders', value: String(orders.length), sub: 'Last 50 fetched', icon: ShoppingCart, trend: `${paidOrders.length} paid`, color: 'from-[#1a4a3a] to-[#2e7a5a]' },
          { label: 'Stock Alerts', value: String(lowStockCount + outOfStockCount), sub: `${outOfStockCount} out of stock`, icon: Package2, trend: `${lowStockCount} low stock`, color: outOfStockCount > 0 ? 'from-[#7a2a1a] to-[#c04a3a]' : 'from-[#3a5a2a] to-[#5a8a4a]' },
        ].map(({ label, value, sub, icon: Icon, trend, color }) => (
          <motion.div
            key={label}
            whileHover={{ y: -4 }}
            className={`relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br ${color} p-5 shadow-[0_18px_40px_rgba(25,41,31,0.15)] text-white`}
          >
            <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-white/5" />
            <div className="absolute -bottom-6 -right-6 h-28 w-28 rounded-full bg-white/5" />
            <div className="relative">
              <div className="mb-3 flex items-start justify-between">
                <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-white/70">{label}</p>
                <div className="rounded-full bg-white/15 p-2">
                  <Icon className="h-4 w-4 text-white" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-white">{value}</h2>
              <p className="mt-1 text-xs text-white/60">{sub}</p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] text-white/80">
                <TrendingUp className="h-3 w-3" />
                {trend}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tab nav */}
      <div className="mb-6 flex gap-1 overflow-x-auto rounded-2xl border border-[#dfe8dd] bg-[#f5f8f4] p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex shrink-0 items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium transition sm:flex-1 sm:px-3 sm:text-sm ${
              activeTab === id
                ? 'bg-white text-[#173827] shadow-sm'
                : 'text-[#5d7e63] hover:text-[#173827]'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-6"
          >
            <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
              {/* Store health */}
              <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-5 shadow-[0_18px_40px_rgba(25,41,31,0.06)]">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[#173827]">Store Health</h3>
                  <Activity className="h-5 w-5 text-[#5da84e]" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { label: 'Total products', value: products.length, icon: Box },
                    { label: 'Featured', value: featuredCount, icon: Tag },
                    { label: 'In stock', value: products.filter((p) => p.stock > 0).length, icon: CheckCircle },
                    { label: 'Out of stock', value: outOfStockCount, icon: Package2 },
                    { label: 'Paid orders', value: paidOrders.length, icon: ShoppingCart },
                    { label: 'Pending', value: orders.filter((o) => o.status === 'pending').length, icon: RefreshCw },
                  ].map(({ label, value, icon: Icon }) => (
                    <div key={label} className="flex items-center justify-between rounded-xl border border-[#e8f0e8] bg-[#f8faf7] px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-[#5d7e63]" />
                        <span className="text-sm text-[#536758]">{label}</span>
                      </div>
                      <strong className="text-[#173827]">{value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order status donut */}
              <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-5 shadow-[0_18px_40px_rgba(25,41,31,0.06)]">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[#173827]">Order Pipeline</h3>
                  <Users className="h-5 w-5 text-[#5da84e]" />
                </div>
                <OrderStatusDonut orders={orders} />
              </div>
            </div>

            {/* Recent orders */}
            <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-5 shadow-[0_18px_40px_rgba(25,41,31,0.06)]">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#173827]">Recent Orders</h3>
                <button onClick={() => setActiveTab('orders')} className="text-xs text-[#1d3d2b] hover:underline">View all</button>
              </div>
              <div className="space-y-2">
                {orders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center justify-between rounded-2xl border border-[#edf1ed] bg-[#f8faf7] p-3 text-sm">
                    <div>
                      <p className="font-medium text-[#173827]">{order.orderNumber}</p>
                      <p className="text-xs text-[#5d7e63]">{order.customer.name} · {order.customer.city}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.15em] ${statusBadge(order.status)}`}>
                        {order.status}
                      </span>
                      <span className="font-semibold text-[#173827]">₹{order.total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && <p className="text-sm text-[#5d7e63] text-center py-4">No orders yet.</p>}
              </div>
            </div>

            <AiInsights products={products} orders={orders} />
          </motion.div>
        )}

        {/* INVENTORY TAB */}
        {activeTab === 'inventory' && (
          <motion.div
            key="inventory"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-5 shadow-[0_18px_40px_rgba(25,41,31,0.06)]">
              <div className="mb-4 flex items-center justify-between flex-wrap gap-3">
                <h3 className="text-lg font-semibold text-[#173827]">Inventory Overview</h3>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#edf4ea] px-3 py-1 text-xs font-medium text-[#244f3d]">
                    {featuredCount} featured
                  </span>
                  <button
                    onClick={() => setEditingProduct(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1d3d2b] px-3 py-1.5 text-xs font-medium text-white"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-[1.5rem] border border-[#ebf0ea]">
                <table className="min-w-full divide-y divide-[#ebf0ea] text-left text-sm">
                  <thead className="bg-[#f7faf6] text-[#4d6752]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Product</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Price</th>
                      <th className="px-4 py-3 font-medium">Stock</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Value</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ebf0ea] bg-white">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-[#f8faf7] transition">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img src={product.image} alt={product.name} className="h-12 w-12 rounded-xl object-cover" />
                            <div>
                              <p className="font-medium text-[#173827]">{product.name}</p>
                              {product.featured && (
                                <span className="text-[10px] text-[#5da84e] font-medium">⭐ Featured</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#536758] text-xs">{product.category}</td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium text-[#1f422d]">₹{product.price}</p>
                            <p className="text-xs text-[#8da890] line-through">₹{product.oldPrice}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#1f422d]">{product.stock}</td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] ${
                            product.stock === 0
                              ? 'bg-[#fff1ee] text-[#b65145]'
                              : product.stock <= 5
                              ? 'bg-[#fff8e1] text-[#8a5e00]'
                              : product.stock <= 10
                              ? 'bg-[#fff3e0] text-[#7a4500]'
                              : 'bg-[#edf9ee] text-[#1f5c3e]'
                          }`}>
                            {product.stock === 0 ? 'Out' : product.stock <= 5 ? 'Critical' : product.stock <= 10 ? 'Low' : 'Good'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#5d7e63]">
                          ₹{(product.price * product.stock).toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => handleAdjustStock(product.id, -5)} className="rounded-lg border border-[#dfe8dd] bg-white px-2 py-1 text-[11px] text-[#183b2d] hover:bg-[#f0f5ee]">-5</button>
                            <button onClick={() => handleAdjustStock(product.id, -1)} className="rounded-lg border border-[#dfe8dd] bg-white px-2 py-1 text-[11px] text-[#183b2d] hover:bg-[#f0f5ee]">-1</button>
                            <button onClick={() => handleAdjustStock(product.id, 1)} className="rounded-lg border border-[#dfe8dd] bg-white px-2 py-1 text-[11px] text-[#183b2d] hover:bg-[#f0f5ee]">+1</button>
                            <button onClick={() => handleAdjustStock(product.id, 10)} className="rounded-lg border border-[#dfe8dd] bg-white px-2 py-1 text-[11px] text-[#183b2d] hover:bg-[#f0f5ee]">+10</button>
                            <button onClick={() => handleToggleFeatured(product.id)} className="rounded-lg border border-[#dfe8dd] bg-[#f3f7f1] px-2 py-1 text-[11px] text-[#183b2d] hover:bg-[#e8f0e8]">
                              {product.featured ? '★ Hide' : '☆ Feature'}
                            </button>
                            <button onClick={() => setEditingProduct(product)} aria-label={`Edit ${product.name}`} className="rounded-lg border border-[#dfe8dd] bg-white p-1.5 text-[#183b2d] hover:bg-[#f0f5ee]">
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => handleDeleteProduct(product.id)} aria-label={`Delete ${product.name}`} className="rounded-lg border border-[#f1d9d6] bg-[#fff7f5] p-1.5 text-[#b65145] hover:bg-[#ffe8e5]">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-5 shadow-[0_18px_40px_rgba(25,41,31,0.06)]">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <h3 className="flex-1 text-lg font-semibold text-[#173827]">All Orders</h3>
                <input
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search orders…"
                  className="rounded-full border border-[#dfe8dd] bg-[#f8faf7] px-3 py-2 text-sm text-[#173827] outline-none"
                />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="rounded-full border border-[#dfe8dd] bg-[#f8faf7] px-3 py-2 text-sm text-[#173827] outline-none"
                >
                  <option value="all">All statuses</option>
                  {(['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'] as const).map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ')}</option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    const csv = [
                      'Order Number,Customer,City,Total,Status,Date',
                      ...filteredOrders.map((o) =>
                        `${o.orderNumber},${o.customer.name},${o.customer.city},${o.total},${o.status},${new Date(o.createdAt).toLocaleDateString('en-IN')}`,
                      ),
                    ].join('\n')
                    const a = document.createElement('a')
                    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
                    a.download = `aquacreatures-orders-${Date.now()}.csv`
                    a.click()
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#dfe8dd] bg-white px-3 py-2 text-xs font-medium text-[#173827] hover:bg-[#f0f5ee]"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </button>
              </div>

              <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                {filteredOrders.length === 0 && (
                  <p className="py-8 text-center text-sm text-[#5d7e63]">No orders match your filters.</p>
                )}
                {filteredOrders.map((order) => (
                  <details key={order.id} className="group rounded-2xl border border-[#edf1ed] bg-[#f8faf7] text-sm">
                    <summary className="flex cursor-pointer items-center justify-between p-4 list-none">
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="font-medium text-[#173827]">{order.orderNumber}</p>
                          <p className="text-xs text-[#5d7e63]">{order.customer.name} · {order.customer.city}</p>
                        </div>
                        <p className="hidden text-xs text-[#8da890] sm:block">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.15em] ${statusBadge(order.status)}`}>
                          {order.status.replace('_', ' ')}
                        </span>
                        <span className="font-semibold text-[#173827]">₹{order.total.toLocaleString('en-IN')}</span>
                      </div>
                    </summary>
                    <div className="border-t border-[#edf1ed] px-4 pb-4 pt-3">
                      <div className="mb-3 grid gap-2 text-xs text-[#5d7e63] sm:grid-cols-3">
                        <div><span className="font-medium text-[#173827]">Email:</span> {order.customer.email}</div>
                        <div><span className="font-medium text-[#173827]">Phone:</span> {order.customer.phone}</div>
                        <div><span className="font-medium text-[#173827]">Address:</span> {order.customer.address}</div>
                      </div>
                      <div className="space-y-1.5">
                        {order.items.map((item) => (
                          <div key={item.productId} className="flex items-center justify-between rounded-xl border border-[#e8f0e8] bg-white px-3 py-2 text-xs">
                            <span className="font-medium text-[#173827]">{item.name}</span>
                            <span className="text-[#5d7e63]">×{item.quantity} · ₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5d7e63]">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#173827]">Update Status:</span>
                          <select
                            value={order.status}
                            onChange={(e) => void handleOrderStatusChange(order.id, e.target.value as Order['status'])}
                            className="rounded-full border border-[#dfe8dd] bg-white px-3 py-1 text-xs font-medium text-[#173827] outline-none"
                          >
                            {(['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'] as const).map((s) => (
                              <option key={s} value={s}>
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-wrap gap-4">
                          <span>Subtotal ₹{order.subtotal.toLocaleString('en-IN')}</span>
                          {order.discount ? <span className="text-[#2d7a47]">Discount ({order.couponCode}) -₹{order.discount.toLocaleString('en-IN')}</span> : null}
                          <span>Shipping ₹{order.shipping.toLocaleString('en-IN')}</span>
                          <span>Tax ₹{order.tax.toLocaleString('en-IN')}</span>
                          <span className="font-semibold text-[#173827]">Total ₹{order.total.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* CUSTOMERS & SUBSCRIBERS TAB */}
        {activeTab === 'customers' && (
          <motion.div
            key="customers"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid gap-6 lg:grid-cols-12"
          >
            <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/85 p-5 shadow-sm lg:col-span-8">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#173827]">Registered Customers</h3>
                <span className="rounded-full bg-[#edf4ea] px-3 py-1 text-xs font-semibold text-[#1d3d2b]">
                  {customers.length} total
                </span>
              </div>
              {customers.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#5d7e63]">No registered customers yet.</p>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-[#ebf0ea]">
                  <table className="min-w-full divide-y divide-[#ebf0ea] text-left text-sm">
                    <thead className="bg-[#f7faf6] text-[#4d6752]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Customer</th>
                        <th className="px-4 py-3 font-medium">Phone</th>
                        <th className="px-4 py-3 font-medium">Orders</th>
                        <th className="px-4 py-3 font-medium">Total Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ebf0ea] bg-white">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-[#f8faf7]">
                          <td className="px-4 py-3">
                            <p className="font-medium text-[#173827]">{c.fullName}</p>
                            <p className="text-xs text-[#5d7e63]">{c.email}</p>
                          </td>
                          <td className="px-4 py-3 text-xs text-[#536758]">{c.phone || '—'}</td>
                          <td className="px-4 py-3 font-semibold text-[#1d3d2b]">{c.orderCount}</td>
                          <td className="px-4 py-3 font-semibold text-[#1d3d2b]">₹{c.totalSpent.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/85 p-5 shadow-sm lg:col-span-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#173827]">Newsletter Subscribers</h3>
                <span className="rounded-full bg-[#edf4ea] px-3 py-1 text-xs font-semibold text-[#1d3d2b]">
                  {subscribers.length}
                </span>
              </div>
              {subscribers.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#5d7e63]">No newsletter subscribers yet.</p>
              ) : (
                <div className="max-h-[400px] space-y-2 overflow-y-auto">
                  {subscribers.map((sub) => (
                    <div key={sub.id} className="flex items-center justify-between rounded-xl border border-[#ebf0ea] bg-[#f8faf7] px-3.5 py-2.5 text-xs">
                      <span className="truncate font-medium text-[#173827]">{sub.email}</span>
                      <span className="shrink-0 text-[#8da890]">
                        {new Date(sub.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* COUPONS TAB */}
        {activeTab === 'coupons' && (
          <motion.div
            key="coupons"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid gap-6 lg:grid-cols-12"
          >
            <form onSubmit={handleCreateCoupon} className="space-y-4 rounded-[2rem] border border-[#dfe8dd] bg-white/85 p-6 shadow-sm lg:col-span-4">
              <h3 className="text-lg font-semibold text-[#173827]">Create Promo Code</h3>
              <label className="block space-y-1 text-xs font-medium text-[#486455]">
                <span>Code</span>
                <input
                  required
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                  placeholder="PLANT20"
                  className="w-full rounded-xl border border-[#dfe8dd] bg-[#f8faf7] px-3.5 py-2.5 text-sm uppercase text-[#173827] outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-medium text-[#486455]">
                  <span>Discount (%)</span>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    required
                    value={newCouponPct}
                    onChange={(e) => setNewCouponPct(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#dfe8dd] bg-[#f8faf7] px-3.5 py-2.5 text-sm text-[#173827] outline-none"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium text-[#486455]">
                  <span>Min Order (₹)</span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newCouponMin}
                    onChange={(e) => setNewCouponMin(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#dfe8dd] bg-[#f8faf7] px-3.5 py-2.5 text-sm text-[#173827] outline-none"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={isSavingCoupon}
                className="w-full rounded-full bg-[#1d3d2b] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#153425] disabled:opacity-50"
              >
                {isSavingCoupon ? 'Creating…' : 'Create Coupon'}
              </button>
            </form>

            <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/85 p-6 shadow-sm lg:col-span-8">
              <h3 className="mb-4 text-lg font-semibold text-[#173827]">Active &amp; Past Coupons</h3>
              <div className="space-y-2.5">
                {coupons.map((coupon) => (
                  <div key={coupon.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ebf0ea] bg-[#f8faf7] px-4 py-3 text-sm">
                    <div>
                      <p className="font-mono font-bold text-[#173827]">{coupon.code}</p>
                      <p className="text-xs text-[#5d7e63]">
                        {coupon.discountPct}% off · Min ₹{coupon.minOrder} · Used {coupon.usageCount} times
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleCoupon(coupon)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          coupon.active
                            ? 'bg-[#edf9ee] text-[#1f5c3e]'
                            : 'bg-[#f5f5f5] text-[#666]'
                        }`}
                      >
                        {coupon.active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteCoupon(coupon.id)}
                        aria-label={`Delete ${coupon.code}`}
                        className="rounded-lg border border-[#f1d9d6] bg-[#fff7f5] p-1.5 text-[#b65145] hover:bg-[#ffe8e5]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-6"
          >
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Revenue chart */}
              <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-5 shadow-[0_18px_40px_rgba(25,41,31,0.06)]">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[#173827]">Revenue Trend</h3>
                  <TrendingUp className="h-5 w-5 text-[#5da84e]" />
                </div>
                <p className="mb-3 text-sm text-[#5d7e63]">Last {Math.min(10, paidOrders.length)} paid orders</p>
                <RevenueSparkline orders={orders} />
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-[#f5faf5] p-3">
                    <p className="text-lg font-bold text-[#173827]">₹{totalOrderValue.toLocaleString('en-IN')}</p>
                    <p className="text-[10px] text-[#5d7e63]">Total revenue</p>
                  </div>
                  <div className="rounded-xl bg-[#f5faf5] p-3">
                    <p className="text-lg font-bold text-[#173827]">
                      ₹{paidOrders.length > 0 ? Math.round(totalOrderValue / paidOrders.length).toLocaleString('en-IN') : '—'}
                    </p>
                    <p className="text-[10px] text-[#5d7e63]">Avg. order value</p>
                  </div>
                  <div className="rounded-xl bg-[#f5faf5] p-3">
                    <p className="text-lg font-bold text-[#173827]">{paidOrders.length}</p>
                    <p className="text-[10px] text-[#5d7e63]">Paid orders</p>
                  </div>
                </div>
              </div>

              {/* Category distribution */}
              <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-5 shadow-[0_18px_40px_rgba(25,41,31,0.06)]">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[#173827]">Catalog by Category</h3>
                  <BarChart3 className="h-5 w-5 text-[#5da84e]" />
                </div>
                <CategoryChart products={products} />
              </div>
            </div>

            {/* Top products */}
            <div className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-5 shadow-[0_18px_40px_rgba(25,41,31,0.06)]">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#173827]">Top Products by Inventory Value</h3>
                <Tag className="h-5 w-5 text-[#5da84e]" />
              </div>
              <div className="space-y-3">
                {[...products]
                  .sort((a, b) => b.price * b.stock - a.price * a.stock)
                  .slice(0, 5)
                  .map((product, i) => {
                    const maxVal = products.reduce((m, p) => Math.max(m, p.price * p.stock), 1)
                    const val = product.price * product.stock
                    return (
                      <div key={product.id} className="flex items-center gap-4">
                        <span className="w-5 text-xs font-bold text-[#5d7e63]">#{i + 1}</span>
                        <img src={product.image} alt={product.name} className="h-10 w-10 rounded-xl object-cover" />
                        <div className="flex-1 min-w-0">
                          <div className="mb-1 flex items-center justify-between">
                            <p className="truncate text-sm font-medium text-[#173827]">{product.name}</p>
                            <p className="ml-2 text-sm font-semibold text-[#1d3d2b]">₹{val.toLocaleString('en-IN')}</p>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-[#edf4ea]">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(val / maxVal) * 100}%` }}
                              transition={{ duration: 0.8, delay: i * 0.1 }}
                              className="h-full rounded-full bg-gradient-to-r from-[#2d6642] to-[#5da84e]"
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
              </div>
            </div>

            <AiInsights products={products} orders={orders} />
          </motion.div>
        )}

        {activeTab === 'chat' && (
          <motion.div
            key="chat"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid gap-6 lg:grid-cols-12"
          >
            {/* Left Thread List */}
            <div className="rounded-[1.75rem] border border-[#dfe8dd] bg-white/85 p-4 shadow-sm lg:col-span-4">
              <div className="mb-3 flex items-center justify-between px-2">
                <h3 className="text-sm font-semibold text-[#173827]">Customer Conversations</h3>
                <span className="rounded-full bg-[#edf4ea] px-2.5 py-0.5 text-[11px] font-semibold text-[#1d3d2b]">
                  {chatThreads.length}
                </span>
              </div>

              {chatThreads.length === 0 ? (
                <p className="rounded-2xl bg-[#f7faf4] p-6 text-center text-xs text-[#5d7e63]">
                  No customer chats yet. Messages from the floating AI Botanist assistant will appear here.
                </p>
              ) : (
                <div className="max-h-[500px] space-y-2 overflow-y-auto pr-1">
                  {chatThreads.map((thread) => {
                    const lastMsg = thread.messages[thread.messages.length - 1]
                    const isSelected = activeThread?.sessionId === thread.sessionId
                    return (
                      <button
                        key={thread.sessionId}
                        type="button"
                        onClick={() => setSelectedSessionId(thread.sessionId)}
                        className={`w-full rounded-2xl border p-3.5 text-left transition ${
                          isSelected
                            ? 'border-[#1d3d2b] bg-[#edf5ea]'
                            : 'border-[#dfe8dd] bg-white hover:bg-[#f7faf4]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-[#173827]">
                            {thread.customerName || 'Guest Visitor'}
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              thread.status === 'needs_admin'
                                ? 'bg-[#fff2dc] text-[#9a5b00]'
                                : thread.status === 'resolved'
                                  ? 'bg-[#e8f4e8] text-[#1d5e33]'
                                  : 'bg-[#eef5fb] text-[#1f5c78]'
                            }`}
                          >
                            {thread.status === 'needs_admin' ? 'Needs Admin' : thread.status}
                          </span>
                        </div>
                        {thread.customerEmail && (
                          <p className="truncate text-[11px] text-[#5d7e63]">{thread.customerEmail}</p>
                        )}
                        <p className="mt-1.5 truncate text-xs text-[#486455]">
                          {lastMsg ? lastMsg.text : 'No messages yet'}
                        </p>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Right Active Conversation & Admin Reply Box */}
            <div className="flex h-[560px] flex-col rounded-[1.75rem] border border-[#dfe8dd] bg-white/90 shadow-sm lg:col-span-8">
              {activeThread ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8f0e8] px-6 py-4">
                    <div>
                      <h3 className="text-base font-semibold text-[#173827]">
                        {activeThread.customerName || 'Guest Visitor'}
                      </h3>
                      <p className="text-xs text-[#5d7e63]">
                        {activeThread.customerEmail || `Session ${activeThread.sessionId}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleResolveThread(activeThread.sessionId)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#dfe8dd] bg-[#f7faf4] px-3.5 py-1.5 text-xs font-semibold text-[#1d3d2b] transition hover:bg-[#e8f3e8]"
                    >
                      <CheckCircle className="h-3.5 w-3.5 text-[#2d7a47]" />
                      Mark Resolved
                    </button>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto p-5">
                    {activeThread.messages.map((msg) => {
                      const isAdmin = msg.role === 'admin'
                      const isAi = msg.role === 'assistant'
                      return (
                        <div
                          key={msg.id}
                          className={`flex gap-2.5 ${isAdmin ? 'flex-row-reverse' : ''}`}
                        >
                          <div
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                              isAdmin
                                ? 'bg-[#1d3d2b] text-[#9fd89b]'
                                : isAi
                                  ? 'bg-[#e8f3e8] text-[#1d3d2b]'
                                  : 'bg-[#eef2f5] text-[#3a5244]'
                            }`}
                          >
                            {isAdmin ? (
                              <ShieldCheck className="h-3.5 w-3.5" />
                            ) : isAi ? (
                              <Bot className="h-3.5 w-3.5" />
                            ) : (
                              <Users className="h-3.5 w-3.5" />
                            )}
                          </div>
                          <div
                            className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                              isAdmin
                                ? 'rounded-tr-sm bg-[#1d3d2b] text-white'
                                : isAi
                                  ? 'rounded-tl-sm border border-[#dfe8dd] bg-[#f7faf4] text-[#3a5244]'
                                  : 'rounded-tl-sm border border-[#dfe8dd] bg-white text-[#173827] shadow-sm'
                            }`}
                          >
                            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider opacity-70">
                              {isAdmin ? 'Admin (You)' : isAi ? 'AI Assistant' : activeThread.customerName || 'Customer'}
                            </p>
                            <p className="whitespace-pre-wrap">{msg.text}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Quick reply presets + Reply form */}
                  <div className="border-t border-[#e8f0e8] bg-[#f8faf7] p-4 rounded-b-[1.75rem]">
                    <div className="mb-2.5 flex flex-wrap gap-1.5">
                      {[
                        'Hi! Water every 7–10 days when top inch feels dry.',
                        'We have fresh stock ready — happy to reserve one for you!',
                        'Keep in bright indirect light and mist leaves twice weekly.',
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAdminReplyText(preset)}
                          className="rounded-full border border-[#dfe8dd] bg-white px-2.5 py-1 text-[10px] text-[#3d6b4f] hover:bg-[#e8f3e8]"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <form onSubmit={handleSendAdminReply} className="flex items-center gap-2">
                      <input
                        value={adminReplyText}
                        onChange={(e) => setAdminReplyText(e.target.value)}
                        placeholder="Reply directly to this customer…"
                        className="flex-1 rounded-full border border-[#dfe8dd] bg-white px-4 py-2.5 text-sm text-[#173827] outline-none focus:border-[#1d3d2b]"
                      />
                      <button
                        type="submit"
                        disabled={!adminReplyText.trim() || isReplying}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1d3d2b] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#153425] disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send Reply
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-[#5d7e63]">
                  <MessageCircle className="h-10 w-10 text-[#9ec4a3]" />
                  <p className="mt-3 text-sm font-medium text-[#173827]">
                    Select a customer conversation to reply
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {editingProduct !== undefined && (
        <ProductEditor
          key={editingProduct?.id ?? 'new'}
          product={editingProduct ?? emptyProduct}
          onClose={() => setEditingProduct(undefined)}
          onSave={handleSaveProduct}
        />
      )}
    </main>
  )
}

export function AdminDashboard({ products, setProducts }: AdminDashboardProps) {
  const { customer: session, loading: isLoading, signIn, signOut } = useCustomerAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([])
  const [customers, setCustomers] = useState<CustomerRecord[]>([])
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([])
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const role = session?.role ?? null

  useEffect(() => {
    if (role !== 'admin') {
      setOrders([])
      setChatThreads([])
      setCustomers([])
      setSubscribers([])
      setCoupons([])
      return
    }
    let active = true
    const loadAdminData = async () => {
      try {
        const [currentOrders, currentChats, customerData, currentCoupons] = await Promise.all([
          fetchOrders(),
          fetchAllChatThreads(),
          fetchCustomersAndSubscribers(),
          fetchCoupons(),
        ])
        if (active) {
          setOrders(currentOrders)
          setChatThreads(currentChats)
          setCustomers(customerData.customers)
          setSubscribers(customerData.subscribers)
          setCoupons(currentCoupons)
        }
      } catch (loadError: unknown) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load admin data')
      }
    }
    const refreshChatThreads = async () => {
      try {
        const currentChats = await fetchAllChatThreads()
        if (active) setChatThreads(currentChats)
      } catch (chatError: unknown) {
        if (active) setError(chatError instanceof Error ? chatError.message : 'Unable to refresh chats')
      }
    }
    void loadAdminData()
    const intervalId = window.setInterval(() => {
      void refreshChatThreads()
    }, 4000)

    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [role])

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    try {
      await signIn(email, password)
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : 'Unable to sign in')
    }
  }

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : 'Unable to sign out')
    }
  }

  if (isLoading) {
    return (
      <main className="section-shell py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#edf4ea]">
          <RefreshCw className="h-6 w-6 animate-spin text-[#1d3d2b]" />
        </div>
        <p className="mt-4 text-[#536758]">Loading admin…</p>
      </main>
    )
  }

  if (!session) {
    return (
      <main className="section-shell py-16">
        <div className="mx-auto max-w-md">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1d3d2b] shadow-xl shadow-[#1d3d2b]/25">
              <Sparkles className="h-7 w-7 text-[#a8d89a]" />
            </div>
            <h2 className="text-3xl font-semibold text-[#173827]">Admin Sign In</h2>
            <p className="mt-2 text-[#5d7e63]">Access your AquaCreatures and Plants store dashboard</p>
          </div>
          <form onSubmit={handleSignIn} className="rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-7 shadow-[0_18px_40px_rgba(25,41,31,0.1)] space-y-4">
            <label className="block space-y-1.5 text-sm text-[#486455]">
              <span className="font-medium">Email</span>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="w-full rounded-xl border border-[#dfe8dd] bg-[#f8faf7] px-4 py-3 text-[#173827] outline-none focus:border-[#1d3d2b] transition" />
            </label>
            <label className="block space-y-1.5 text-sm text-[#486455]">
              <span className="font-medium">Password</span>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="w-full rounded-xl border border-[#dfe8dd] bg-[#f8faf7] px-4 py-3 text-[#173827] outline-none focus:border-[#1d3d2b] transition" />
            </label>
            {error && <p role="alert" className="rounded-xl border border-[#f1d9d6] bg-[#fff7f5] p-3 text-sm text-[#9b3d38]">{error}</p>}
            <button type="submit" className="w-full rounded-full bg-[#1d3d2b] py-3.5 text-sm font-medium text-[#f4efe7] shadow-lg shadow-[#1d3d2b]/20 hover:bg-[#153425] transition">
              Sign in to dashboard
            </button>
          </form>
        </div>
      </main>
    )
  }

  if (role !== 'admin') {
    return (
      <main className="section-shell py-16">
        <div className="mx-auto max-w-md rounded-[2rem] border border-[#dfe8dd] bg-white/80 p-8 text-center shadow-[0_18px_40px_rgba(25,41,31,0.08)]">
          <h2 className="text-2xl font-semibold text-[#173827]">Access denied</h2>
          <p className="mt-3 text-[#536758]">Your account does not have admin privileges. Contact the store owner to request access.</p>
          <button onClick={handleSignOut} className="mt-6 rounded-full border border-[#dfe8dd] bg-white px-5 py-3 text-sm font-medium text-[#173827]">
            Sign out
          </button>
        </div>
      </main>
    )
  }

  return (
    <AdminPanel
      products={products}
      setProducts={setProducts}
      orders={orders}
      setOrders={setOrders}
      chatThreads={chatThreads}
      setChatThreads={setChatThreads}
      customers={customers}
      subscribers={subscribers}
      coupons={coupons}
      setCoupons={setCoupons}
      onSignOut={handleSignOut}
      error={error}
      setError={setError}
    />
  )
}
