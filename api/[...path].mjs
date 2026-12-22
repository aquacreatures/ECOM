import app from '../server/app.mjs'
import { connectDatabase } from '../server/config/db.mjs'
import { seedInitialData } from '../server/seed/initialData.mjs'

const MONGODB_URI = process.env.MONGODB_URI || ''
let seedPromise

function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

async function initializeDatabase() {
  if (!MONGODB_URI) return false

  const connected = await connectDatabase(MONGODB_URI)
  if (!connected) return false

  if (!seedPromise) {
    seedPromise = seedInitialData().catch((error) => {
      seedPromise = undefined
      throw error
    })
  }
  await seedPromise
  return true
}

export default async function handler(req, res) {
  try {
    const connected = await initializeDatabase()
    const requestPath = new URL(req.url || '/', 'http://localhost').pathname

    if (!connected && requestPath !== '/api/health') {
      return sendJson(res, 503, { error: 'MongoDB Atlas is unavailable. Check MONGODB_URI and database access.' })
    }

    return app(req, res)
  } catch (error) {
    console.error('API initialization failed:', error)
    return sendJson(res, 503, {
      error: 'The API could not initialize. Check its environment variables and database.',
    })
  }
}
