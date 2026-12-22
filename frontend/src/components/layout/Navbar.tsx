import { AnimatePresence, motion } from 'framer-motion'
import { Brain, Heart, Leaf, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCustomerAuth } from '../../hooks/useCustomerAuth'

type Props = {
  itemCount: number
  favoritesCount: number
}

export function Navbar({ itemCount, favoritesCount }: Props) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const isHome = location.pathname === '/'
  const { customer } = useCustomerAuth()

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur-xl transition-colors duration-300 ${
        isHome
          ? 'border-b border-[#153422]/10 bg-[#e3f0dc]/80 text-[#11281b]'
          : 'border-b border-[#dfe8dc] bg-[#f6f0e6]/85 shadow-sm'
      }`}
    >
      <div className="section-shell flex items-center justify-between gap-2 py-3 sm:py-4">
        {/* Logo */}
        <Link to="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-lg sm:h-11 sm:w-11 ${
              isHome
                ? 'bg-[#153422] text-[#f5f9f2] shadow-[#153422]/20'
                : 'bg-[#1d3d2b] text-[#f4efe6] shadow-[#1d3d2b]/25'
            }`}
          >
            <Leaf className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <p
              className={`hidden text-[10px] font-medium uppercase tracking-[0.32em] sm:block ${
                isHome ? 'text-[#3a6647]' : 'text-[#5e7f67]'
              }`}
            >
              Botanical Living
            </p>
            <h1
              className={`truncate font-bold tracking-[0.04em] ${
                isHome ? 'font-serif text-base font-semibold text-[#0f2418] sm:text-xl' : 'text-sm text-[#163425] sm:text-lg'
              }`}
            >
              AquaCreatures &amp; Plants
            </h1>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav
          className={`hidden items-center gap-7 text-sm md:flex ${
            isHome ? 'text-[#2c4e38]' : 'text-[#425a4a]'
          }`}
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `font-medium transition ${
                isHome
                  ? `hover:text-[#0f2418] ${isActive ? 'text-[#0f2418]' : ''}`
                  : `hover:text-[#183e2c] ${isActive ? 'text-[#183e2c]' : ''}`
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/shop"
            className={({ isActive }) =>
              `font-medium transition ${
                isHome
                  ? `hover:text-[#0f2418] ${isActive ? 'text-[#0f2418]' : ''}`
                  : `hover:text-[#183e2c] ${isActive ? 'text-[#183e2c]' : ''}`
              }`
            }
          >
            Shop
          </NavLink>
          <NavLink
            to="/care-advisor"
            className={({ isActive }) =>
              `flex items-center gap-1.5 font-medium transition ${
                isHome
                  ? `hover:text-[#0f2418] ${isActive ? 'text-[#0f2418]' : ''}`
                  : `hover:text-[#183e2c] ${isActive ? 'text-[#183e2c]' : ''}`
              }`
            }
          >
            <Brain className="h-3.5 w-3.5 text-[#3b7f4d]" />
            AI Care
          </NavLink>
          <NavLink
            to="/admin/login"
            className={({ isActive }) =>
              `font-medium transition ${
                isHome
                  ? `hover:text-[#0f2418] ${isActive ? 'text-[#0f2418]' : ''}`
                  : `hover:text-[#183e2c] ${isActive ? 'text-[#183e2c]' : ''}`
              }`
            }
          >
            Admin
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            to={customer ? '/account' : '/login'}
            aria-label={customer ? 'Customer account' : 'Customer sign in'}
            className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-sm transition hover:shadow-md md:inline-flex ${
              isHome
                ? 'border-[#153422]/15 bg-white/60 text-[#153422] hover:bg-white/85'
                : 'border-[#dfe8dc] bg-white/70 text-[#214634]'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>{customer ? customer.fullName.split(' ')[0] : 'Sign In'}</span>
          </Link>
          <Link
            to="/shop"
            aria-label="Search plants"
            className={`hidden rounded-full border p-2.5 shadow-sm transition hover:shadow-md md:inline-flex ${
              isHome
                ? 'border-[#153422]/15 bg-white/60 text-[#153422] hover:bg-white/85'
                : 'border-[#dfe8dc] bg-white/70 text-[#214634]'
            }`}
          >
            <Search className="h-4 w-4" />
          </Link>

          <Link
            to="/wishlist"
            aria-label="Open wishlist"
            className={`relative hidden rounded-full border p-2.5 shadow-sm transition hover:shadow-md md:inline-flex ${
              isHome
                ? 'border-[#153422]/15 bg-white/60 text-[#153422] hover:bg-white/85'
                : 'border-[#dfe8dc] bg-white/70 text-[#214634]'
            }`}
          >
            <Heart className="h-4 w-4" />
            {favoritesCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d94f55] text-[9px] font-bold text-white">
                {favoritesCount}
              </span>
            )}
          </Link>

          <Link
            to="/checkout"
            className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold shadow-lg transition hover:-translate-y-0.5 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
              isHome
                ? 'bg-[#153422] text-[#f5f9f2] shadow-[#153422]/20'
                : 'bg-[#1d3d2b] text-[#f3f1ea] shadow-[#1d3d2b]/25'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Cart</span>
            <AnimatePresence>
              <motion.span
                key={itemCount}
                initial={{ scale: 1.4 }}
                animate={{ scale: 1 }}
                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                  isHome ? 'bg-[#d5e8ce] text-[#153422]' : 'bg-[#d7e7d6] text-[#183e2c]'
                }`}
              >
                {itemCount}
              </motion.span>
            </AnimatePresence>
          </Link>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((o) => !o)}
            className={`inline-flex rounded-full border p-2.5 shadow-sm md:hidden ${
              isHome
                ? 'border-[#153422]/15 bg-white/60 text-[#153422]'
                : 'border-[#dfe8dc] bg-white/70 text-[#1b2c1f]'
            }`}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`section-shell overflow-hidden pb-4 text-sm ${
              isHome ? 'text-[#2c4e38]' : 'text-[#425a4a]'
            }`}
          >
            <div className="flex flex-col gap-3 pt-2">
              {[
                { to: '/', label: 'Home', end: true },
                { to: '/shop', label: 'Shop' },
                { to: '/care-advisor', label: 'AI Care' },
                { to: '/wishlist', label: `Wishlist (${favoritesCount})` },
                { to: customer ? '/account' : '/login', label: customer ? 'My Account' : 'Customer Sign In' },
                { to: '/register', label: 'Create Account' },
                { to: '/admin/login', label: 'Admin Login' },
              ].map(({ to, label }) => (
                <NavLink key={to} to={to} onClick={() => setMobileMenuOpen(false)} className="font-medium">
                  {label}
                </NavLink>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

    </header>
  )
}
