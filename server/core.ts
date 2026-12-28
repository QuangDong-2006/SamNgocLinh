import { PrismaClient, type Role } from '@prisma/client'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { WebSocket } from 'ws'
import { z, ZodError } from 'zod'
import { createToken, digestToken } from './security'

export const db = new PrismaClient()
export const api = '/api/v1'
export const guestCookie = 'snl_guest'
export const staffCookie = 'snl_staff'
export const site = new URL(process.env.WEB_ORIGIN || 'http://127.0.0.1:3000').origin
export const cookieOpts = { httpOnly: true, path: '/', sameSite: 'lax' as const, secure: site.startsWith('https://') }
export const publicUser = { id: true, name: true, email: true, online: true, role: true } as const
type Staff = { id: string, name: string, email: string, online: boolean, role: Role }
declare module 'fastify' {
  interface FastifyRequest { staff: Staff }
}

export function fail(statusCode: number, message: string): never {
  throw Object.assign(new Error(message), { statusCode, publicError: true })
}

export async function requireStaff(req: FastifyRequest) {
  const token = req.cookies[staffCookie]
  if (!token) fail(401, 'Vui lòng đăng nhập.')
  const session = await db.session.findUnique({
    where: { tokenHash: digestToken(token) },
    include: { user: { select: { ...publicUser, disabled: true, lastSeen: true } } },
  })
  if (!session || session.user.disabled || session.expiresAt.getTime() <= Date.now()) {
    fail(401, 'Phiên đăng nhập đã hết hạn.')
  }
  const { lastSeen, disabled: _disabled, ...staff } = session.user
  if (staff.online && (!lastSeen || Date.now() - lastSeen.getTime() >= 15_000)) {
    await db.user.update({ where: { id: staff.id }, data: { lastSeen: new Date() } })
  }
  req.staff = staff
}

export async function requireAdmin(req: FastifyRequest) {
  await requireStaff(req)
  if (req.staff.role !== 'ADMIN') fail(403, 'Chỉ quản trị viên mới có quyền thực hiện thao tác này.')
}

export function getGuest(req: FastifyRequest) {
  const raw = req.cookies[guestCookie]
  return raw ? digestToken(raw) : null
}

type Owner = { role: 'staff' | 'guest', id: string, tokenHash?: string }
const sockets = new Map<WebSocket, Owner>()

/** Send no conversation content. Every read is separately authorized over HTTP. */
export function notify(guestHash?: string) {
  for (const [ws, owner] of sockets) {
    if (ws.readyState === 1 && (owner.role === 'staff' || owner.id === guestHash)) {
      ws.send('{"type":"refresh"}')
    }
  }
}

export function endStaffSockets(userId: string, tokenHash?: string) {
  for (const [ws, owner] of sockets) {
    if (owner.role === 'staff' && owner.id === userId && (!tokenHash || tokenHash === owner.tokenHash)) ws.close(1000)
  }
}

export function registerCore(app: FastifyInstance) {
  // One Render instance. Only a short-lived handle crosses the WebSocket origin.
  const tickets = new Map<string, { owner: Owner, expires: number }>()
  const allowed = new Set([site])
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(site)) {
    allowed.add(site.replace('127.0.0.1', 'localhost'))
    allowed.add(site.replace('localhost', '127.0.0.1'))
  }
  const counts = new Map<string, { attempts: number, reset: number }>()
  const timer = setInterval(() => {
    for (const [key, ticket] of tickets) if (ticket.expires <= Date.now()) tickets.delete(key)
    for (const [key, row] of counts) if (Date.now() > row.reset) counts.delete(key)
    void db.session.deleteMany({ where: { expiresAt: { lte: new Date() } } }).catch(() => {})
  }, 60_000)
  timer.unref()
  app.addHook('onClose', async () => {
    clearInterval(timer)
    await db.$disconnect()
  })
  app.addHook('onRequest', async (req, reply) => {
    const path = req.url.split('?')[0]
    if ((path === '/ws' || req.method !== 'GET') && req.headers.origin && !allowed.has(req.headers.origin)) {
      fail(403, 'Nguồn yêu cầu không được phép.')
    }
    reply.header('Cache-Control', 'no-store')
    if (req.method !== 'POST' && path !== '/ws') return
    const login = path === api + '/auth/login'
    const limit = login ? 20 : path === api + '/chat/messages' ? 30 : 120
    const key = req.ip + '|' + (login ? 'auth' : path === api + '/chat/messages' ? 'chat' : 'all')
    const now = Date.now()
    let record = counts.get(key)
    if (!record || now >= record.reset) {
      record = { attempts: 0, reset: now + 60_000 }
      counts.set(key, record)
    }
    if (++record.attempts > limit) {
      reply.header('Retry-After', Math.ceil((record.reset - now) / 1000))
      fail(429, 'Bạn thao tác quá nhanh. Hãy thử lại sau một phút.')
    }
  })
  app.setNotFoundHandler((_, reply) => reply.code(404).send({ error: 'Không tìm thấy đường dẫn.' }))
  app.setErrorHandler((err, req, reply) => {
    if (err instanceof ZodError) {
      const field = err.issues[0]?.path.join('.')
      return reply.code(400).send({ error: field ? 'Dữ liệu chưa hợp lệ ở trường ' + field + '.' : 'Kiểm tra lại thông tin đã nhập.' })
    }
    const issue = err as { code?: string, name?: string, message?: string, publicError?: boolean, statusCode?: number }
    if (issue.publicError) return reply.code(issue.statusCode || 400).send({ error: issue.message })
    if (issue.code === 'P2002') return reply.code(409).send({ error: 'Dữ liệu đã tồn tại. Vui lòng chọn tên, email hoặc đường dẫn khác.' })
    if (issue.code === 'P2025') return reply.code(404).send({ error: 'Dữ liệu không còn tồn tại.' })
    if (issue.code === 'P2003') return reply.code(409).send({ error: 'Hãy kiểm tra các sản phẩm trong danh mục trước khi tiếp tục.' })
    if (issue.statusCode && issue.statusCode >= 400 && issue.statusCode < 500) {
      return reply.code(issue.statusCode).send({ error: issue.statusCode === 413 ? 'Dữ liệu vượt quá kích thước cho phép.' : 'Yêu cầu chưa hợp lệ.' })
    }
    req.log.error({ code: issue.code, name: issue.name }, 'Lỗi xử lý yêu cầu')
    return reply.code(500).send({ error: 'Máy chủ đang gặp sự cố. Xin thử lại sau.' })
  })
  app.post(api + '/socket-ticket', async req => {
    const role = z.object({ role: z.enum(['guest','staff']) }).parse(req.body).role
    let owner: Owner
    if (role === 'staff') {
      await requireStaff(req)
      owner = {role,id:req.staff.id,tokenHash:digestToken(req.cookies[staffCookie]!)}
    } else {
      const id = getGuest(req)
      if (!id || !await db.conversation.findUnique({where:{guestHash:id},select:{id:true}})) fail(401,'Chưa có hội thoại.')
      owner = {role,id}
    }
    const ticket = createToken()
    tickets.set(ticket,{owner, expires:Date.now()+30000})
    return {ticket}
  })
  app.get('/ws', { websocket: true }, (ws, req) => {
    ws.on('error', () => sockets.delete(ws))
    ws.on('close', () => sockets.delete(ws))
    if ((req.query as { ticket?: string }).ticket === '1') {
      const timeout = setTimeout(()=>ws.close(1008),10000)
      ws.once('close',()=>clearTimeout(timeout))
      ws.once('message', packet=>{
        clearTimeout(timeout)
        const key = packet.toString()
        const ticket = tickets.get(key)
        tickets.delete(key)
        if (!ticket || ticket.expires <= Date.now()) return ws.close(1008)
        sockets.set(ws,ticket.owner)
        ws.send('{"type":"refresh"}')
      })
      return
    }
    if ((req.query as { role?: string }).role === 'staff') {
      void requireStaff(req).then(() => {
        if (ws.readyState === 1) sockets.set(ws, { role: 'staff', id: req.staff.id, tokenHash: digestToken(req.cookies[staffCookie]!) })
      }).catch(() => ws.close(1008))
    } else {
      const guestHash = getGuest(req)
      if (guestHash) sockets.set(ws, { role: 'guest', id: guestHash })
      else ws.close(1008)
    }
  })
  app.get(api + '/health', async () => {
    await db.$queryRaw`SELECT 1`
    return { ok: true }
  })
}
