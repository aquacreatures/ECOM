import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Brain, Heart, Leaf, LogOut, ShoppingBag, Sparkles, User } from 'lucide-react'
import { useCustomerAuth } from '../hooks/useCustomerAuth'

interface CustomerAccountPageProps {
  favoritesCount: number
  cartCount: number
}

export function CustomerAccountPage({ favoritesCount, cartCount }: CustomerAccountPageProps) {
  const { customer, loading, signOut } = useCustomerAuth()
  const navigate = useNavigate()

  if (loading) {
    return (
      <main className="section-shell py-20 text-center text-sm text-[#456b50]">
        Loading your botanical profile…
      </main>
    )
  }

  if (!customer) {
    return (
      <main className="section-shell py-16">
        <div className="mx-auto max-w-lg rounded-[2rem] border border-[#153422]/15 bg-white/85 p-8 text-center shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e4f0df] text-[#153422]">
            <User className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-serif text-3xl font-semibold text-[#11281b]">
            Sign in to view your account
          </h2>
          <p className="mt-2 text-sm text-[#456b50]">
            Access your saved plants, cart summary, and personalized care portal.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#153422] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white"
            >
              Sign In
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-full border border-[#153422]/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#153422]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <main className="section-shell py-12 sm:py-16">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Profile Header Card */}
        <div className="flex flex-col justify-between gap-6 rounded-[2rem] border border-[#153422]/15 bg-gradient-to-br from-[#132d1f] to-[#214f36] p-7 text-white shadow-xl sm:flex-row sm:items-center sm:p-9">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 font-serif text-2xl font-semibold text-[#9fd89b]">
              {customer.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9fd89b]">
                <Sparkles className="h-3 w-3" />
                Botanical Member
              </span>
              <h1 className="mt-2 font-serif text-3xl font-semibold text-white">
                {customer.fullName}
              </h1>
              <p className="text-sm text-[#c7dec5]">
                {customer.email}
                {customer.phone ? ` · ${customer.phone}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-white/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {/* Quick Dashboard Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/wishlist"
            className="group rounded-3xl border border-[#153422]/12 bg-white/85 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <Heart className="h-5 w-5 text-[#d94f55]" />
            <p className="mt-3 text-2xl font-bold text-[#11281b]">{favoritesCount}</p>
            <p className="text-xs font-medium text-[#456b50]">Saved Wishlist Plants</p>
          </Link>

          <Link
            to="/checkout"
            className="group rounded-3xl border border-[#153422]/12 bg-white/85 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <ShoppingBag className="h-5 w-5 text-[#153422]" />
            <p className="mt-3 text-2xl font-bold text-[#11281b]">{cartCount}</p>
            <p className="text-xs font-medium text-[#456b50]">Items in Cart</p>
          </Link>

          <Link
            to="/shop"
            className="group rounded-3xl border border-[#153422]/12 bg-white/85 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <Leaf className="h-5 w-5 text-[#2d7a47]" />
            <p className="mt-3 font-serif text-lg font-semibold text-[#11281b]">Explore Catalog</p>
            <p className="text-xs font-medium text-[#456b50]">Browse 3D &amp; indoor plants</p>
          </Link>

          <Link
            to="/care-advisor"
            className="group rounded-3xl border border-[#153422]/12 bg-white/85 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <Brain className="h-5 w-5 text-[#2c93b8]" />
            <p className="mt-3 font-serif text-lg font-semibold text-[#11281b]">AI Care Advisor</p>
            <p className="text-xs font-medium text-[#456b50]">Diagnose &amp; care tips</p>
          </Link>
        </div>
      </div>
    </main>
  )
}
