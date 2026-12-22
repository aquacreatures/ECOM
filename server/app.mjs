import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'

import authRoutes from './routes/auth.mjs'
import productRoutes from './routes/products.mjs'
import orderRoutes from './routes/orders.mjs'
import newsletterRoutes from './routes/newsletter.mjs'
import chatRoutes from './routes/chat.mjs'
import couponRoutes from './routes/coupons.mjs'
import customerRoutes from './routes/customers.mjs'

const allowedOrigins = (process.env.ALLOWED_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

const app = express()

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  const forwardedProto = req.get('x-forwarded-proto')?.split(',')[0].trim()
  if (req.secure || forwardedProto === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
  next()
})

app.use(cors({ origin: allowedOrigins, credentials: true }))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) => {
  res.json({
    ok: mongoose.connection.readyState === 1,
    database: 'mongodb-atlas',
    chatTransport: 'http-polling',
    readyState: mongoose.connection.readyState,
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/coupons', couponRoutes)
app.use('/api/customers', customerRoutes)

app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err)
  console.error('API request failed:', err)
  return res.status(500).json({ error: 'Internal server error' })
})

export default app
