import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useCustomerAuth } from '../hooks/useCustomerAuth'

const SAMPLE_ADMIN = {
  email: 'admin@aquacreaturesplants.com',
  password: 'Admin@1234',
}

export function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { signIn, signOut } = useCustomerAuth()

  const fillSampleAdmin = () => {
    setEmail(SAMPLE_ADMIN.email)
    setPassword(SAMPLE_ADMIN.password)
    setError('')
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const user = await signIn(email, password)
      if (user.role !== 'admin') {
        await signOut()
        throw new Error('This account does not have administrator privileges.')
      }
      navigate('/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in to admin portal.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="section-shell py-14 sm:py-20">
      <div className="mx-auto max-w-md overflow-hidden rounded-[2.25rem] border border-[#153422]/15 bg-[#0f2418] p-8 text-[#f4efe6] shadow-[0_30px_80px_rgba(12,30,20,0.3)] sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f4efe6]/20 bg-[#183826] text-[#8fcf82]">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9ec4a3]">
            Restricted Portal · MongoDB Atlas
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-white">
            Administrator Sign In
          </h1>
          <p className="mt-2 text-xs text-[#b8d4b5]">
            Authorized store owners only. Public registration is disabled.
          </p>
        </div>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-[#e08b84]/35 bg-[#3b1b18] px-4 py-3 text-xs text-[#ffd2ce]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-1.5 text-xs font-medium text-[#cfe0cd]">
            <span>Admin Email</span>
            <div className="flex items-center gap-2.5 rounded-xl border border-[#f4efe6]/15 bg-[#163122] px-3.5 py-2.5 focus-within:border-[#8fcf82]">
              <Mail className="h-4 w-4 text-[#8fcf82]" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aquacreaturesplants.com"
                className="w-full bg-transparent text-sm text-white placeholder:text-[#86a68a] outline-none"
              />
            </div>
          </label>

          <label className="block space-y-1.5 text-xs font-medium text-[#cfe0cd]">
            <span>Password</span>
            <div className="flex items-center gap-2.5 rounded-xl border border-[#f4efe6]/15 bg-[#163122] px-3.5 py-2.5 focus-within:border-[#8fcf82]">
              <Lock className="h-4 w-4 text-[#8fcf82]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent text-sm text-white placeholder:text-[#86a68a] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-[#9ec4a3] hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#f4efe6] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#0f2418] transition hover:bg-white disabled:opacity-60"
          >
            {submitting ? 'Verifying…' : 'Access Admin Dashboard'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 space-y-4 border-t border-[#f4efe6]/10 pt-5">
          <div className="rounded-2xl border border-[#8fcf82]/25 bg-[#153121] p-3.5 text-left text-xs text-[#cfe0cd]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold uppercase tracking-[0.16em] text-[#9ec4a3]">
                Sample Admin Login
              </span>
              <button
                type="button"
                onClick={fillSampleAdmin}
                className="rounded-full bg-[#f4efe6]/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#f4efe6]/25"
              >
                Fill Demo
              </button>
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-white">
              {SAMPLE_ADMIN.email} / {SAMPLE_ADMIN.password}
            </p>
          </div>

          <p className="text-center text-xs text-[#9ec4a3]">
            Shopping for plants?{' '}
            <Link to="/login" className="font-semibold text-white underline-offset-4 hover:underline">
              Customer Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}
