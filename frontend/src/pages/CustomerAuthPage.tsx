import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Leaf, Lock, Mail, Phone, Shield, User } from 'lucide-react'
import { useCustomerAuth } from '../hooks/useCustomerAuth'

interface CustomerAuthPageProps {
  initialMode?: 'login' | 'register'
}

const SAMPLE_CUSTOMER = {
  email: 'customer@aquacreaturesplants.com',
  password: 'Customer@1234',
}

export function CustomerAuthPage({ initialMode = 'login' }: CustomerAuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const navigate = useNavigate()
  const { signIn, register } = useCustomerAuth()

  const switchMode = (next: 'login' | 'register') => {
    setMode(next)
    setError('')
    setInfo('')
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setInfo('')

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'login') {
        await signIn(email, password)
        navigate('/account')
      } else {
        await register({ fullName, email, phone, password })
        navigate('/account')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete authentication.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="section-shell py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2.25rem] border border-[#153422]/15 bg-white/85 shadow-[0_28px_70px_rgba(21,52,34,0.12)] backdrop-blur-xl lg:grid-cols-12">
        {/* Left Botanical Editorial Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-[#122b1d] via-[#1b402b] to-[#23543a] p-8 text-[#f4efe6] sm:p-10 lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9fd89b]">
              <Leaf className="h-3.5 w-3.5" />
              Customer Portal
            </div>

            <h2 className="mt-6 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl">
              {mode === 'login'
                ? 'Welcome back to your botanical sanctuary.'
                : 'Begin your living collection.'}
            </h2>
            <p className="mt-3 text-sm font-light leading-relaxed text-[#c9dec6]">
              {mode === 'login'
                ? 'Sign in to access your saved wishlist, plant care history, and express checkout.'
                : 'Create a customer account to save favorite specimens, track orders, and personalize care reminders.'}
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-xs text-[#b8d4b5]">
            <p>• Curated 3D botanical specimens &amp; planters</p>
            <p>• Personalized AI Plant Care &amp; hydration tips</p>
            <div className="pt-2">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 font-medium text-[#9fd89b] transition hover:text-white"
              >
                <Shield className="h-3.5 w-3.5" />
                Store Administrator? Sign in here
              </Link>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7">
          {/* Mode Switcher */}
          <div className="mb-7 inline-flex rounded-full border border-[#153422]/15 bg-[#eef5ea] p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition ${
                mode === 'login'
                  ? 'bg-[#153422] text-white shadow-sm'
                  : 'text-[#3a5c44] hover:text-[#153422]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition ${
                mode === 'register'
                  ? 'bg-[#153422] text-white shadow-sm'
                  : 'text-[#3a5c44] hover:text-[#153422]'
              }`}
            >
              Register
            </button>
          </div>

          <h3 className="font-serif text-2xl font-semibold text-[#11281b]">
            {mode === 'login' ? 'Customer Sign In' : 'Create Customer Account'}
          </h3>
          <p className="mt-1 text-xs text-[#456b50]">
            Secured by MongoDB Atlas &amp; JWT authentication.
          </p>

          {error && (
            <div role="alert" className="mt-4 rounded-xl border border-[#f1d9d6] bg-[#fff7f5] px-4 py-3 text-xs text-[#9b3d38]">
              {error}
            </div>
          )}
          {info && (
            <div role="status" className="mt-4 rounded-xl border border-[#cde3c9] bg-[#eef7ec] px-4 py-3 text-xs text-[#1d5e33]">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-xs font-medium text-[#2d4e39]">
                  <span>Full Name</span>
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#153422]/15 bg-[#f7faf4] px-3.5 py-2.5 focus-within:border-[#153422]">
                    <User className="h-4 w-4 text-[#5d7e63]" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full bg-transparent text-sm text-[#11281b] outline-none"
                    />
                  </div>
                </label>

                <label className="block space-y-1.5 text-xs font-medium text-[#2d4e39]">
                  <span>Phone (Optional)</span>
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#153422]/15 bg-[#f7faf4] px-3.5 py-2.5 focus-within:border-[#153422]">
                    <Phone className="h-4 w-4 text-[#5d7e63]" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-transparent text-sm text-[#11281b] outline-none"
                    />
                  </div>
                </label>
              </div>
            )}

            <label className="block space-y-1.5 text-xs font-medium text-[#2d4e39]">
              <span>Email Address</span>
              <div className="flex items-center gap-2.5 rounded-xl border border-[#153422]/15 bg-[#f7faf4] px-3.5 py-2.5 focus-within:border-[#153422]">
                <Mail className="h-4 w-4 text-[#5d7e63]" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full bg-transparent text-sm text-[#11281b] outline-none"
                />
              </div>
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-[#2d4e39]">
              <span>Password</span>
              <div className="flex items-center gap-2.5 rounded-xl border border-[#153422]/15 bg-[#f7faf4] px-3.5 py-2.5 focus-within:border-[#153422]">
                <Lock className="h-4 w-4 text-[#5d7e63]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full bg-transparent text-sm text-[#11281b] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-[#5d7e63] hover:text-[#153422]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {mode === 'register' && (
              <label className="block space-y-1.5 text-xs font-medium text-[#2d4e39]">
                <span>Confirm Password</span>
                <div className="flex items-center gap-2.5 rounded-xl border border-[#153422]/15 bg-[#f7faf4] px-3.5 py-2.5 focus-within:border-[#153422]">
                  <Lock className="h-4 w-4 text-[#5d7e63]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full bg-transparent text-sm text-[#11281b] outline-none"
                  />
                </div>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#153422] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-lg transition hover:bg-[#1e4630] disabled:opacity-60"
            >
              {submitting
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Sign In to Account'
                  : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>

            {mode === 'login' && (
              <div className="rounded-2xl border border-[#153422]/15 bg-[#eef5ea] p-3.5 text-xs text-[#254431]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold uppercase tracking-[0.16em] text-[#3a6647]">
                    Sample Customer Login
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(SAMPLE_CUSTOMER.email)
                      setPassword(SAMPLE_CUSTOMER.password)
                      setError('')
                    }}
                    className="rounded-full bg-[#153422] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#1e4630]"
                  >
                    Fill Demo
                  </button>
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-[#11281b]">
                  {SAMPLE_CUSTOMER.email} / {SAMPLE_CUSTOMER.password}
                </p>
              </div>
            )}
          </form>
        </div>
      </div>
    </main>
  )
}
