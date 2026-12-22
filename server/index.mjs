import 'dotenv/config'
import fs from 'node:fs'
import http from 'node:http'
import https from 'node:https'

import { connectDatabase } from './config/db.mjs'
import { seedInitialData } from './seed/initialData.mjs'
import app from './app.mjs'

const PORT = Number(process.env.PORT) || 5000
const MONGODB_URI = process.env.MONGODB_URI || ''
const SSL_KEY_PATH = process.env.SSL_KEY_PATH || ''
const SSL_CERT_PATH = process.env.SSL_CERT_PATH || ''

const useTls = Boolean(SSL_KEY_PATH && SSL_CERT_PATH && fs.existsSync(SSL_KEY_PATH) && fs.existsSync(SSL_CERT_PATH))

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

  server.listen(PORT, () => {
    const proto = useTls ? 'https' : 'http'
    console.log(`AquaCreatures & Plants API listening on ${proto}://localhost:${PORT}`)
  })
}

start()
