import mongoose from 'mongoose'

let connectionPromise

export async function connectDatabase(uri) {
  if (!uri) {
    console.warn('MONGODB_URI is not set — API is running without a database connection.')
    return false
  }
  if (mongoose.connection.readyState === 1) return true
  if (connectionPromise) return connectionPromise

  connectionPromise = mongoose
    .connect(uri, { serverSelectionTimeoutMS: 10000 })
    .then(() => {
      console.log('Connected to MongoDB Atlas.')
      return true
    })
    .catch((err) => {
      console.error('MongoDB Atlas connection failed:', err instanceof Error ? err.message : err)
      return false
    })
    .finally(() => {
      connectionPromise = undefined
    })

  return connectionPromise
}

export function requireDb(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error: 'MongoDB Atlas is not connected. Set MONGODB_URI in .env and restart the server.',
    })
  }
  next()
}
