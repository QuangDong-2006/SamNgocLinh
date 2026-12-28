import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { api, db, endStaffSockets, cookieOpts, fail, publicUser, requireStaff, staffCookie, notify } from './core'
import { createToken, digestToken, verifyPassword } from './security'

export const emailField = z.string().trim().toLowerCase().max(254).email()

export function registerAuth(app: FastifyInstance) {
  app.post(api + '/auth/login', async (req, reply) => {
    const { email, password } = z.object({ email: emailField, password: z.string().min(1).max(128) }).parse(req.body)
    const found = await db.user.findUnique({ where: { email } })
    const correct = await verifyPassword(password, found?.passwordHash ?? '')
    if (!found || !correct || found.disabled) fail(401, 'Email hoặc mật khẩu không đúng.')
    const raw = createToken()
    const life = 12 * 60 * 60
    const now = new Date()
    const user = await db.user.update({
      where: { id: found.id },
      data: {
        lastSeen: now,
        sessions: { create: { tokenHash: digestToken(raw), expiresAt: new Date(now.getTime() + life * 1000) } },
      },
      select: publicUser,
    })
    reply.setCookie(staffCookie, raw, { ...cookieOpts, maxAge: life })
    return user
  })

  app.get(api + '/auth/me', { preHandler: requireStaff }, async req => req.staff)
  app.patch(api + '/auth/status', { preHandler: requireStaff }, async req => {
    const { online } = z.object({ online: z.boolean() }).parse(req.body)
    const user = await db.user.update({
      where: { id: req.staff.id }, data: { online, lastSeen: new Date() }, select: publicUser,
    })
    notify()
    return user
  })
  app.post(api + '/auth/logout', async (req, reply) => {
    const token = req.cookies[staffCookie]
    if (token) {
      const tokenHash = digestToken(token)
      const session = await db.session.findUnique({ where: { tokenHash } })
      if (session) {
        await db.session.deleteMany({ where: { tokenHash } })
        await db.user.updateMany({
          where: { id: session.userId, sessions: { none: { expiresAt: { gt: new Date() } } } },
          data: { online: false },
        })
        endStaffSockets(session.userId, tokenHash)
      }
    }
    reply.clearCookie(staffCookie, cookieOpts)
    return { ok: true }
  })
}
