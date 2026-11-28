'use client'

import { io, Socket } from 'socket.io-client'
import { getValidAccessToken } from './api'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

let socket: Socket | null = null

export function getCallSocket(): Socket {
  if (!socket) {
    socket = io(`${API_URL}/calls`, {
      // Read on every (re)connect, so a reconnect after 15 minutes uses a renewed token
      auth: (cb) => {
        void getValidAccessToken().then((token) => cb({ token }))
      },
      transports: ['websocket'],
      autoConnect: false,
    })
  }
  return socket
}

export function disconnectCallSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
