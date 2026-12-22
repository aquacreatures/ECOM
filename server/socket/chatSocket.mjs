import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'aquacreatures-plants-dev-secret'
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)
const SESSION_ID_RE = /^[a-zA-Z0-9_-]{6,64}$/

let ioInstance = null

export function initChatSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: ALLOWED_ORIGINS,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  })

  // Secure socket authentication & room isolation middleware
  ioInstance.use((socket, next) => {
    const token = typeof socket.handshake.auth?.token === 'string' ? socket.handshake.auth.token : ''
    const sessionId =
      typeof socket.handshake.auth?.sessionId === 'string' ? socket.handshake.auth.sessionId : ''

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET)
        socket.data.user = decoded
        if (decoded?.role === 'admin') {
          socket.data.isAdmin = true
        }
      } catch {
        return next(new Error('Unauthorized socket token'))
      }
    }

    if (sessionId) {
      if (!SESSION_ID_RE.test(sessionId)) {
        return next(new Error('Invalid chat session identifier'))
      }
      socket.data.sessionId = sessionId
    }

    if (!socket.data.isAdmin && !socket.data.sessionId) {
      return next(new Error('Socket authentication or valid sessionId required'))
    }

    return next()
  })

  ioInstance.on('connection', (socket) => {
    if (socket.data.isAdmin) {
      socket.join('admin-room')
    }
    if (socket.data.sessionId) {
      socket.join(`session:${socket.data.sessionId}`)
    }
  })

  return ioInstance
}

export function emitThreadUpdate(thread) {
  if (!ioInstance || !thread?.sessionId) return
  ioInstance.to(`session:${thread.sessionId}`).emit('chat:thread_updated', thread)
  ioInstance.to('admin-room').emit('chat:thread_updated', thread)
}
