import type { FastifyInstance, FastifyRequest } from 'fastify'
import { Prisma, type Conversation } from '@prisma/client'
import { z } from 'zod'
import { api, cookieOpts, db, fail, getGuest, guestCookie, notify, requireStaff } from './core'
import { createToken, digestToken } from './security'
import { profile } from './catalog'
import { consult } from './assistant'
import { detectSignals } from './intents'

const details = {
  advisor: { select: { name: true } },
  messages: {
    orderBy: [{ createdAt: 'asc' as const }, { id: 'asc' as const }],
    select: { id: true, text: true, createdAt: true, sender: true },
  },
} satisfies Prisma.ConversationInclude
type Thread = Prisma.ConversationGetPayload<{ include: typeof details }>
const textBody = z.object({ text: z.string().trim().min(1).max(2000) })
const threadId = (req: FastifyRequest) => z.object({ id: z.string().min(1).max(120) }).parse(req.params).id
const pendingReplies = new Set<string>()
const transfer = 'Mình đã chuyển yêu cầu tới chuyên viên. Bạn có thể tiếp tục nhắn trong cửa sổ này.'
const transferOffline = 'Hiện chưa có chuyên viên trực. Yêu cầu của bạn đã vào hàng chờ. Bạn có thể nhắn thêm hoặc tiếp tục với trợ lý.'

async function anyStaffOnline() {
  return Boolean(await db.user.findFirst({
    where: {
      online: true, disabled: false, lastSeen: { gt: new Date(Date.now() - 95_000) },
      sessions: { some: { expiresAt: { gt: new Date() } } },
    },
    select: { id: true },
  }))
}

function present(chat: Thread, staff: boolean, available: boolean) {
  const { id, visitorName, status, updatedAt, advisorId, intent, messages } = chat
  return {
    id, visitorName, status, updatedAt, advisorId, intent, messages,
    advisorName: chat.advisor?.name ?? null,
    summary: staff ? chat.summary : '',
    showZalo: status === 'WAITING' && (!available || Date.now() - (chat.waitingAt?.getTime() ?? 0) >= 60_000),
    ...(staff ? { phone: chat.phone, notes: chat.notes, outcome: chat.outcome } : {}),
  }
}

async function view(chat: Thread, staff = false) {
  return present(chat, staff, chat.status !== 'WAITING' || await anyStaffOnline())
}

async function existing(req: FastifyRequest) {
  const guestHash = getGuest(req)
  return guestHash ? db.conversation.findUnique({ where: { guestHash }, include: details }) : null
}

async function requireThread(req: FastifyRequest) {
  const current = await existing(req)
  if (!current) fail(401, 'Hãy bắt đầu cuộc trò chuyện trước.')
  if (current.status === 'CLOSED') fail(409, 'Cuộc trò chuyện đã kết thúc. Vui lòng bắt đầu cuộc trò chuyện mới.')
  return current
}

async function fresh(id: string, staff = false) {
  const row = await db.conversation.findUniqueOrThrow({ where: { id }, include: details })
  notify(row.guestHash)
  return view(row, staff)
}

/** Atomic compare-and-set. Only a waiting conversation without an owner can be claimed. */
async function staffChange(req: FastifyRequest, action: 'accept' | 'notes' | 'messages' | 'close') {
  const id = threadId(req)
  const staffId = req.staff.id
  const accepting = action === 'accept'
  const data: Prisma.ConversationUpdateManyMutationInput = { updatedAt: new Date() }
  let text = ''
  if (accepting) {
    if (!req.staff.online) fail(409, 'Vui lòng bật trạng thái trực để nhận cuộc trò chuyện.')
    data.status = 'ACTIVE'
    data.acceptedAt = new Date()
    data.waitingAt = null
    text = req.staff.name + ' đã tiếp nhận. Từ bây giờ bạn đang trò chuyện trực tiếp với chuyên viên.'
  } else if (action === 'notes') {
    data.notes = z.object({ notes: z.string().trim().max(2000) }).parse(req.body).notes
  } else if (action === 'messages') {
    text = textBody.parse(req.body).text
  } else {
    data.status = 'CLOSED'
    data.outcome = z.object({ outcome: z.string().trim().min(1).max(500) }).parse(req.body).outcome
    text = 'Cuộc tư vấn đã kết thúc. Cảm ơn bạn đã trò chuyện cùng chúng tôi.'
  }
  await db.$transaction(async tx => {
    const { count } = await tx.conversation.updateMany({
      where: accepting ? { id, status: 'WAITING', advisorId: null } : { id, status: 'ACTIVE', advisorId: staffId },
      data: accepting ? { ...data, advisorId: staffId } : data,
    })
    if (!count) fail(409, 'Cuộc trò chuyện không còn chờ nhận hoặc chưa được giao cho bạn.')
    if (text) await tx.message.create({ data: { conversationId: id, sender: action === 'messages' ? 'ADVISOR' : 'SYSTEM', text } })
    if (action !== 'messages') await tx.audit.create({ data: { action: 'chat.' + action, targetId: id, userId: staffId } })
  })
  return fresh(id, true)
}

function waitingFields(chat: Conversation) {
  const now = new Date()
  return {
    status: 'WAITING' as const,
    intent: 'HIGH' as const,
    requestedAt: chat.requestedAt || now,
    highAt: chat.highAt || now,
    waitingAt: now,
  }
}

async function guestMessage(req: FastifyRequest) {
  const { text } = textBody.parse(req.body)
  const chat = await requireThread(req)
  const { id } = chat
  if (pendingReplies.has(id)) fail(409, 'Trợ lý đang trả lời. Vui lòng đợi một chút.')
  pendingReplies.add(id)
  try {
    const updated = await db.$transaction(async tx => {
      // Re-read status under the update lock. An advisor may have just accepted.
      const row = await tx.conversation.update({
        where: { id, status: { not: 'CLOSED' } }, data: { updatedAt: new Date() },
      })
      await tx.message.create({ data: { conversationId: id, sender: 'VISITOR', text } })
      return row
    })
    notify(chat.guestHash)
    // Staff owns active chats exclusively. A waiting visitor can still use /resume.
    if (updated.status === 'ACTIVE') return fresh(id)
    if (updated.status === 'WAITING' && !detectSignals(text).declines) return fresh(id)

    const answer = await consult([...chat.messages, { sender: 'VISITOR', text }])
    const handoff = answer.intent === 'HIGH'
    const responseText = handoff ? (await anyStaffOnline() ? transfer : transferOffline) : answer.text
    await db.$transaction(async tx => {
      // A slow model call must never take a thread back from the human owner.
      const changed = await tx.conversation.updateMany({
        where: { id, status: updated.status, advisorId: null, updatedAt: updated.updatedAt },
        data: {
          summary: answer.summary,
          ...(handoff ? waitingFields(updated) : { status: 'BOT', waitingAt: null, intent: answer.intent }),
        },
      })
      if (changed.count === 1) {
        await tx.message.create({ data: { conversationId: id, sender: handoff ? 'SYSTEM' : 'BOT', text: responseText } })
      }
    })
    return fresh(id)
  } finally {
    pendingReplies.delete(id)
  }
}

export function registerChat(app: FastifyInstance) {
  const path = api + '/chat'
  app.get(path, async req => {
    const chat = await existing(req)
    return chat ? view(chat) : null
  })
  app.post(path + '/start', async (req, reply) => {
    const previous = await existing(req)
    if (previous && previous.status !== 'CLOSED') return view(previous)
    const raw = createToken()
    const chat = await db.conversation.create({
      data: { guestHash: digestToken(raw) }, include: details,
    })
    reply.setCookie(guestCookie, raw, { ...cookieOpts, maxAge: 7 * 86400 })
    notify()
    return view(chat)
  })
  app.post(path + '/messages', guestMessage)
  app.patch(path + '/profile', async req => {
    const chat = await requireThread(req)
    const changes = profile.parse(req.body)
    const updated = await db.conversation.update({
      where: { id: chat.id, status: { not: 'CLOSED' } }, data: changes, include: details,
    })
    notify(chat.guestHash)
    return view(updated)
  })
  app.post(path + '/handoff', async req => {
    const chat = await requireThread(req)
    if (chat.status !== 'BOT') return view(chat)
    const text = await anyStaffOnline() ? transfer : transferOffline
    await db.$transaction(async tx => {
      const changed = await tx.conversation.updateMany({
        where: { id: chat.id, status: 'BOT' },
        data: { ...waitingFields(chat), summary: chat.summary || 'Khách yêu cầu gặp chuyên viên.' },
      })
      if (changed.count) await tx.message.create({ data: { conversationId: chat.id, sender: 'SYSTEM', text } })
    })
    return fresh(chat.id)
  })
  app.post(path + '/resume', async req => {
    const chat = await requireThread(req)
    await db.$transaction(async tx => {
      const changed = await tx.conversation.updateMany({
        where: { id: chat.id, status: 'WAITING', advisorId: null },
        data: { status: 'BOT', waitingAt: null, intent: 'LOW' },
      })
      if (!changed.count) fail(409, 'Cuộc trò chuyện đã được tiếp nhận hoặc không còn trong hàng chờ.')
      await tx.message.create({ data: { conversationId: chat.id, sender: 'SYSTEM', text: 'Đã rời hàng chờ. Trợ lý có thể tiếp tục hỗ trợ bạn.' } })
    })
    return fresh(chat.id)
  })
  const staff = { preHandler: requireStaff }
  const chats = api + '/staff/chats'
  app.get(chats, staff, async req => {
    const rows = await db.conversation.findMany({
      where: req.staff.role === 'ADMIN' ? {} : { OR: [{ status: 'WAITING' }, { advisorId: req.staff.id }] },
      include: details, orderBy: { updatedAt: 'desc' },
    })
    const available = await anyStaffOnline()
    return rows.map(chat => present(chat, true, available))
  })
  for (const action of ['accept', 'messages', 'close', 'notes'] as const) {
    app.post(chats + '/:id/' + action, staff, async req => staffChange(req, action))
  }
}
