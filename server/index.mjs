import 'dotenv/config'
import fs from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'

import { connectDatabase } from './config/db.mjs'
import { seedInitialData } from './seed/initialData.mjs'
import { initChatSocket } from './socket/chatSocket.mjs'
import authRoutes from './routes/auth.mjs'
import productRoutes from './routes/products.mjs'
import orderRoutes from './routes/orders.mjs'
import newsletterRoutes from './routes/newsletter.mjs'
import chatRoutes from './routes/chat.mjs'
import couponRoutes from './routes/coupons.mjs'
import customerRoutes from './routes/customers.mjs'

const PORT = Number(process.env.PORT) || 5000
const MONGODB_URI = process.env.MONGODB_URI || ''
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)
const SSL_KEY_PATH = process.env.SSL_KEY_PATH || ''
const SSL_CERT_PATH = process.env.SSL_CERT_PATH || ''

const app = express()
const useTls = Boolean(SSL_KEY_PATH && SSL_CERT_PATH && fs.existsSync(SSL_KEY_PATH) && fs.existsSync(SSL_CERT_PATH))

// Transport & HTTP security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  if (useTls) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
  next()
})

app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) => {
  res.json({
    ok: mongoose.connection.readyState === 1,
    database: 'mongodb-atlas',
    tls: useTls,
    socketLayer: 'secured',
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

async function start() {
  const connected = await connectDatabase(MONGODB_URI)
  if (connected) {
    await seedInitialData()
  }

  const server = useTls
    ? https.createServer(
        {
          key: fs.readFileSync(SSL_KEY_PATH),
          cert: fs.readFileSync(SSL_CERT_PATH),
        },
        app,
      )
    : http.createServer(app)

  initChatSocket(server)

  server.listen(PORT, () => {
    const proto = useTls ? 'https' : 'http'
    console.log(`AquaCreatures & Plants API + Secure Socket Layer listening on ${proto}://localhost:${PORT}`)
  })
}

start()
