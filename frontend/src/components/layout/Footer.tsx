import { ArrowUp, Leaf, Mail, MapPin, Phone, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="border-t border-[#153422]/15 bg-[#0f2418] text-[#e8efe4]">
      <div className="section-shell py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-5 lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#f4efe6]/20 bg-[#183826] text-[#f4efe6] shadow-md">
                <Leaf className="h-5 w-5 text-[#8fcf82]" />
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#9ec4a3]">
                  Botanical Living
                </p>
                <h4 className="font-serif text-xl font-semibold tracking-[0.06em] text-[#f4efe6]">
                  AquaCreatures and Plants
                </h4>
              </div>
            </Link>

            <p className="max-w-sm text-sm font-light leading-relaxed text-[#c6d8c4]">
              Sculptural indoor plants, greenhouse-acclimated specimens, and guided botanical care crafted for calm, modern interiors.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { label: 'AI Care Guide', icon: Sparkles },
                { label: 'Free Shipping ₹999+', icon: Truck },
                { label: '15-Day Live Guarantee', icon: ShieldCheck },
              ].map(({ label, icon: Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#f4efe6]/15 bg-[#163122] px-3.5 py-1.5 text-[11px] font-medium text-[#d8e8d6]"
                >
                  <Icon className="h-3 w-3 text-[#8fcf82]" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9ec4a3]">
                Explore
              </p>
              <ul className="space-y-2.5 text-[#cfe0cd]">
                <li>
                  <Link to="/shop" className="transition hover:text-white">
                    Indoor Plants
                  </Link>
                </li>
                <li>
                  <Link to="/shop" className="transition hover:text-white">
                    Air Purifying
                  </Link>
                </li>
                <li>
                  <Link to="/care-advisor" className="transition hover:text-white">
                    AI Care Advisor
                  </Link>
                </li>
                <li>
                  <Link to="/wishlist" className="transition hover:text-white">
                    Saved Wishlist
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9ec4a3]">
                Atelier
              </p>
              <ul className="space-y-2.5 text-[#cfe0cd]">
                <li>
                  <Link to="/login" className="transition hover:text-white">
                    Customer Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="transition hover:text-white">
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link to="/checkout" className="transition hover:text-white">
                    Cart &amp; Checkout
                  </Link>
                </li>
                <li>
                  <Link to="/admin/login" className="transition hover:text-white">
                    Admin Login
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9ec4a3]">
                Contact
              </p>
              <ul className="space-y-2.5 text-[#cfe0cd]">
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#8fcf82]" />
                  <span className="truncate">hello@aquacreaturesplants.com</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#8fcf82]" />
                  <span>+91 98676 54321</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8fcf82]" />
                  <span>Daily · 9:00 AM – 7:00 PM</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#f4efe6]/10 bg-[#0b1b12]">
        <div className="section-shell flex flex-col items-center justify-between gap-3 py-5 pr-16 text-xs text-[#95b199] sm:flex-row">
          <p>© 2026 AquaCreatures and Plants. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span className="hidden sm:inline">Botanical Living · Interior Greenery</span>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#f4efe6]/15 bg-[#153021] px-3 py-1.5 text-[11px] font-medium text-[#dcebd9] transition hover:border-[#f4efe6]/35 hover:text-white"
            >
              Top
              <ArrowUp className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
