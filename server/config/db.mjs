import mongoose from 'mongoose'

export async function connectDatabase(uri) {
  if (!uri) {
    console.warn('MONGODB_URI is not set in .env — API running without database connection.')
    return false
  }
  try {
    await mongoose.connect(uri)
    console.log('Connected to MongoDB Atlas.')
    return true
  } catch (err) {
    console.error('MongoDB Atlas connection failed:', err instanceof Error ? err.message : err)
    return false
  }
}

export function requireDb(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error: 'MongoDB Atlas is not connected. Set MONGODB_URI in .env and restart the server.',
    })
  }
  next()
}
