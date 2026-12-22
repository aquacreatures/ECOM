import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import gsap from 'gsap'
import { ArrowRight, ShoppingBag } from 'lucide-react'

import { initialProducts, type Product } from './data/products'
import { fetchProducts } from './lib/store'
import { apiRequest } from './lib/api'
import { formatPrice } from './utils/format'
import { useCart } from './hooks/useCart'
import { useFavorites } from './hooks/useFavorites'

import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { QuickViewModal } from './components/ui/QuickViewModal'

import { HomePage } from './pages/HomePage'
import { ShopPage } from './pages/ShopPage'
import { WishlistPage } from './pages/WishlistPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { CareAdvisorPage } from './pages/CareAdvisorPage'
import { CustomerAuthPage } from './pages/CustomerAuthPage'
import { CustomerAccountPage } from './pages/CustomerAccountPage'
import { AdminLoginPage } from './pages/AdminLoginPage'

const AdminDashboard = lazy(() =>
  import('./admin/AdminDashboard').then(({ AdminDashboard: D }) => ({ default: D })),
)
const AiChatbot = lazy(() => import('./components/ai/AiChatbot'))

// ── Inner shell — knows current route ───────────────────────────────────────
function AppShell({
  products,
  setProducts,
  favorites,
  cartItems,
  subtotal,
  itemCount,
  shipping,
  tax,
  total,
  toggleFavorite,
  addToCart,
  adjustQuantity,
  removeFromCart,
  startCheckout,
  subscribeToNewsletter,
  backendError,
  isCatalogLoading,
}: {
  products: Product[]
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>
  favorites: number[]
  cartItems: Array<Product & { quantity: number }>
  subtotal: number
  itemCount: number
  shipping: number
  tax: number
  total: number
  toggleFavorite: (id: number) => void
  addToCart: (product: Product, quantity?: number) => void
  adjustQuantity: (id: number, delta: number) => void
  removeFromCart: (id: number) => void
  startCheckout: (input: {
    customer: { name: string; email: string; phone: string; city: string; address: string; instructions: string }
    couponCode?: string
  }) => Promise<string>
  subscribeToNewsletter: (email: string) => Promise<void>
  backendError: string
  isCatalogLoading: boolean
}) {
  const location = useLocation()
  const isHome = location.pathname === '/'
  const [activeQuickView, setActiveQuickView] = useState<Product | null>(null)

  useEffect(() => {
    if (!activeQuickView) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setActiveQuickView(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeQuickView])

  // GSAP reveal (only for non-home pages — home handles its own animations)
  useEffect(() => {
    if (isHome) return
    const targets = gsap.utils.toArray('.reveal-up')
    if (targets.length === 0) return
    const ctx = gsap.context(() => {
      gsap.from(targets, { y: 36, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 })
    })
    return () => ctx.revert()
  }, [location.pathname, isHome])

  const sharedProps = {
    products,
    favorites,
    onToggleFavorite: toggleFavorite,
    onAddToCart: addToCart,
    onQuickView: setActiveQuickView,
  }

  return (
    <div className={`min-h-screen text-slate-900 ${isHome ? '' : 'bg-[#f6f0e6]'}`}>

      <Navbar
        itemCount={itemCount}
        favoritesCount={favorites.length}
      />

      {/* Global alerts */}
      {backendError && (
        <div role="alert" className="section-shell mt-4 rounded-xl border border-[#f1d9d6] bg-[#fff7f5] p-3 text-sm text-[#9b3d38]">
          Store service error: {backendError}
        </div>
      )}
      {isCatalogLoading && (
        <p role="status" className="section-shell py-12 text-center text-[#536758]">
          Loading the plant collection…
        </p>
      )}

      {/* Routes */}
      <Routes>
        <Route
          path="/"
          element={<HomePage {...sharedProps} onSubscribe={subscribeToNewsletter} />}
        />
        <Route path="/shop" element={<ShopPage {...sharedProps} />} />
        <Route path="/wishlist" element={<WishlistPage {...sharedProps} />} />
        <Route
          path="/product/:productId"
          element={
            <ProductDetailPage
              products={products}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onAddToCart={addToCart}
            />
          }
        />
        <Route
          path="/checkout"
          element={
            <CheckoutPage
              cartItems={cartItems}
              subtotal={subtotal}
              shipping={shipping}
              tax={tax}
              total={total}
              onAdjustQuantity={adjustQuantity}
              onRemoveItem={removeFromCart}
              onPlaceOrder={startCheckout}
            />
          }
        />
        <Route path="/care-advisor" element={<CareAdvisorPage />} />
        <Route path="/login" element={<CustomerAuthPage initialMode="login" />} />
        <Route path="/register" element={<CustomerAuthPage initialMode="register" />} />
        <Route
          path="/account"
          element={
            <CustomerAccountPage
              favoritesCount={favorites.length}
              cartCount={itemCount}
            />
          }
        />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <Suspense fallback={<main className="section-shell py-16 text-center text-[#536758]">Loading admin…</main>}>
              <AdminDashboard products={products} setProducts={setProducts} />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <main className="section-shell py-20 text-center">
              <h2 className="text-4xl font-bold text-[#173827]">404</h2>
              <p className="mt-3 text-[#536758]">Page not found.</p>
              <Link to="/" className="mt-6 inline-flex rounded-full bg-[#1d3d2b] px-6 py-3 text-sm font-medium text-[#f2efe8] shadow-md">
                Back to home
              </Link>
            </main>
          }
        />
      </Routes>

      <Footer />

      {/* Quick-view modal */}
      <QuickViewModal
        product={activeQuickView}
        isFavorite={activeQuickView ? favorites.includes(activeQuickView.id) : false}
        onClose={() => setActiveQuickView(null)}
        onToggleFavorite={toggleFavorite}
        onAddToCart={addToCart}
      />

      {/* Floating cart bar */}
      <AnimatePresence>
        {itemCount > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-4 left-4 right-24 z-40 sm:bottom-6 sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
          >
            <Link
              to="/checkout"
              className="flex items-center justify-between gap-2.5 rounded-full bg-[#1d3d2b] px-4 py-3 text-xs font-semibold text-white shadow-2xl shadow-[#1d3d2b]/40 transition hover:-translate-y-1 sm:inline-flex sm:gap-3 sm:px-6 sm:py-3.5 sm:text-sm"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 shrink-0" />
                <span>{itemCount} item{itemCount !== 1 ? 's' : ''}</span>
              </span>
              <span className="hidden h-px w-4 bg-white/30 sm:inline-block" />
              <span className="inline-flex items-center gap-1.5">
                <span>{formatPrice(total)}</span>
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Chatbot */}
      <Suspense fallback={null}>
        <AiChatbot />
      </Suspense>
    </div>
  )
}

// ── Root App — data fetching & state ────────────────────────────────────────
function App() {
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [isCatalogLoading, setIsCatalogLoading] = useState(true)
  const [backendError, setBackendError] = useState('')

  const { favorites, toggleFavorite } = useFavorites()
  const {
    cartItems, subtotal, itemCount, shipping, tax, total,
    addToCart, adjustQuantity, removeFromCart, clearCart,
  } = useCart(products)

  // Load catalog from MongoDB Atlas API (falls back to bundled catalog if API is offline)
  useEffect(() => {
    let active = true
    void fetchProducts()
      .then((catalog) => { if (active) setProducts(catalog) })
      .catch((err: unknown) => {
        if (active) setBackendError(err instanceof Error ? err.message : 'Unable to load the catalog')
      })
      .finally(() => { if (active) setIsCatalogLoading(false) })
    return () => { active = false }
  }, [])

  // MongoDB Atlas Checkout
  const startCheckout = async ({ customer, couponCode }: {
    customer: { name: string; email: string; phone: string; city: string; address: string; instructions: string }
    couponCode?: string
  }) => {
    if (cartItems.length === 0) throw new Error('Your cart is empty.')
    const res = await apiRequest<{ orderNumber: string }>('/orders', {
      method: 'POST',
      body: JSON.stringify({
        customer,
        couponCode,
        items: cartItems.map((item) => ({
          productId: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
      }),
    })
    clearCart()
    void fetchProducts().then(setProducts).catch(() => {})
    return res.orderNumber
  }

  const subscribeToNewsletter = async (email: string) => {
    await apiRequest('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  }

  return (
    <BrowserRouter>
      <AppShell
        products={products}
        setProducts={setProducts}
        favorites={favorites}
        cartItems={cartItems}
        subtotal={subtotal}
        itemCount={itemCount}
        shipping={shipping}
        tax={tax}
        total={total}
        toggleFavorite={toggleFavorite}
        addToCart={addToCart}
        adjustQuantity={adjustQuantity}
        removeFromCart={removeFromCart}
        startCheckout={startCheckout}
        subscribeToNewsletter={subscribeToNewsletter}
        backendError={backendError}
        isCatalogLoading={isCatalogLoading}
      />
    </BrowserRouter>
  )
}

export default App
