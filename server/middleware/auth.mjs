import jwt from 'jsonwebtoken'

const configuredSecret = process.env.JWT_SECRET
if (!configuredSecret && (process.env.NODE_ENV === 'production' || process.env.VERCEL)) {
  throw new Error('JWT_SECRET must be set in production.')
}

const JWT_SECRET = configuredSecret || 'aquacreatures-plants-dev-secret'

export function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' },
  )
}

export function formatUser(user) {
  return {
    id: user._id.toString(),
    email: user.email,
    fullName: user.fullName,
    phone: user.phone || '',
    role: user.role,
  }
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return res.status(401).json({ error: 'Authentication required' })
  try {
    req.auth = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' })
  }
}

export function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.auth?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin privileges required' })
    }
    next()
  })
}
