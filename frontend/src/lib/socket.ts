import { io, type Socket } from 'socket.io-client'
import { getAuthToken } from './api'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '/'

export function createSecureChatSocket(options: { sessionId?: string; isAdmin?: boolean }): Socket {
  const token = options.isAdmin ? getAuthToken() : undefined
  return io(SOCKET_URL, {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    auth: {
      ...(token ? { token } : {}),
      ...(options.sessionId ? { sessionId: options.sessionId } : {}),
    },
  })
}
