import 'dotenv/config'
import Fastify from 'fastify'
import cookie from '@fastify/cookie'
import websocket from '@fastify/websocket'
import { registerCore, requireAdmin } from './core'
import { registerAuth } from './auth'
import { registerCatalog } from './catalog'
import { registerChat } from './chat'
import { registerMedia } from './media'

export async function createApp() {
  const app = Fastify({ logger: { level: 'warn' }, bodyLimit: 128 * 1024 })
  await app.register(cookie)
  await app.register(websocket, { options: { maxPayload: 1024 } })
  registerCore(app)
  registerAuth(app)
  registerCatalog(app)
  registerChat(app)
  await registerMedia(app, requireAdmin)
  return app
}
