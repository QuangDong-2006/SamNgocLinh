import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { Prisma } from '@prisma/client'
import { z } from 'zod'
import { api, db, endStaffSockets, fail, notify, publicUser, requireAdmin } from './core'
import { emailField } from './auth'
import { hashPassword } from './security'

const text = (n: number) => z.string().trim().min(1).max(n)
const url = z.string().trim().max(1000).refine(value => {
  if (!value) return true
  try { return ['http:', 'https:'].includes(new URL(value).protocol) } catch { return false }
})
const image = z.union([url, z.string().max(1000).regex(/^\/(?:images|api\/v1\/media)\/[\w.\/-]+$/).refine(path => !path.includes('..'))])
const slug = text(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
export const profile = z.object({
  visitorName: z.string().trim().max(120),
  phone: z.string().trim().max(20).refine(v => !v || (/^\+?[0-9 ().-]+$/.test(v) && v.replace(/\D/g, '').length >= 8)),
})
const schemas = {
  products: z.object({
    name: text(120), slug, description: text(2000), categoryId: text(120),
    price: z.number().int().nonnegative().max(999999999999).nullable().optional(),
    image: image.optional(), published: z.boolean().optional(), demo: z.boolean().optional(),
  }),
  categories: z.object({ name: text(120) }),
  articles: z.object({
    title: text(200), summary: text(500), slug, content: text(10000),
    image: image.optional(), published: z.boolean().optional(),
  }),
  parts: z.object({ name: text(120), description: text(2000) }),
  knowledge: z.object({ question: text(500), answer: text(2000), source: url.optional(), published: z.boolean().optional() }),
  settings: z.object({
    brand: text(120), phone: z.string().trim().max(20), email: z.union([emailField, z.literal('')]),
    logo: image, zalo: z.string().trim().max(1000).refine(v => !v || /^https:\/\/(?:www\.)?zalo\.me\/[\w./?%&=-]+$/.test(v)),
  }),
  users: z.object({
    name: text(120), email: emailField, role: z.enum(['ADVISOR', 'ADMIN']), password: z.string().min(10).max(128), online: z.boolean().optional(),
  }),
}

const customerSelect = { id: true, phone: true, visitorName: true, updatedAt: true, intent: true, status: true } as const
const siteFields = { brand: true, phone: true, email: true, logo: true, zalo: true } as const
const siteSettings = () => db.settings.findUniqueOrThrow({ where: { id: 'site' }, select: siteFields })
const paramId = (req: FastifyRequest) => z.object({ id: text(120) }).parse(req.params).id
const allParts = async () => {
  const list = await db.part.findMany()
  const order = ['leaf', 'stem', 'fruit', 'rhizome', 'root']
  return list.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
}
const audit = (tx: Prisma.TransactionClient, req: FastifyRequest, id: string) =>
  tx.audit.create({ data: { userId: req.staff.id, action: req.method + ' ' + req.routeOptions.url, targetId: id } })

async function stats() {
  const [visits, explores, chats, hot, handedOff, accepted, aiCalls, top] = await Promise.all([
    db.event.count({ where: { type: 'visit' } }),
    db.event.count({ where: { type: 'explore' } }),
    db.conversation.count(),
    db.conversation.count({ where: { highAt: { not: null } } }),
    db.conversation.count({ where: { requestedAt: { not: null } } }),
    db.conversation.count({ where: { acceptedAt: { not: null } } }),
    db.event.count({ where: { type: 'ai' } }),
    db.product.findMany({ select: { name: true, _count: { select: { events: true } } }, orderBy: { events: { _count: 'desc' } }, take: 8 }),
  ])
  return { visits, explores, chats, hot, handedOff, accepted, aiCalls, topProducts: top.map(p => ({ name: p.name, count: p._count.events })) }
}

export function registerCatalog(app: FastifyInstance) {
  app.get(api + '/public', async () => {
    const [settings, products, categories, articles, parts] = await Promise.all([
      siteSettings(),
      db.product.findMany({ where: { published: true }, orderBy: { createdAt: 'asc' } }),
      db.category.findMany({ orderBy: { name: 'asc' } }),
      db.article.findMany({ where: { published: true }, orderBy: { createdAt: 'asc' } }),
      allParts(),
    ])
    return { settings, products, categories, articles, parts, aiEnabled: Boolean(process.env.OPENAI_API_KEY?.trim()) }
  })
  app.post(api + '/events', async req => {
    const { type, productId } = z.object({ type: z.enum(['visit', 'explore', 'product']), productId: text(120).optional() }).parse(req.body)
    if (type === 'product' && (!productId || !await db.product.count({ where: { id: productId, published: true } }))) {
      fail(400, 'Sản phẩm chưa được công bố.')
    }
    await db.event.create({ data: { type, productId: type === 'product' ? productId : null } })
    return { ok: true }
  })

  const base = api + '/admin/'
  const auth = { preHandler: requireAdmin }
  app.get(base + 'stats', auth, async () => stats())
  app.get(base + 'settings', auth, async () => siteSettings())
  app.get(base + 'products', auth, async () => db.product.findMany({ orderBy: { createdAt: 'asc' } }))
  app.get(base + 'categories', auth, async () => db.category.findMany({ orderBy: { name: 'asc' } }))
  app.get(base + 'articles', auth, async () => db.article.findMany({ orderBy: { createdAt: 'asc' } }))
  app.get(base + 'parts', auth, async () => allParts())
  app.get(base + 'knowledge', auth, async () => db.knowledge.findMany({ orderBy: { id: 'asc' } }))
  app.get(base + 'users', auth, async () => db.user.findMany({ where: { disabled: false }, select: publicUser, orderBy: { createdAt: 'asc' } }))
  app.get(base + 'customers', auth, async () => {
    const rows = await db.conversation.findMany({
      where: { OR: [{ phone: { not: '' } }, { visitorName: { not: '' } }] },
      select: customerSelect, orderBy: { updatedAt: 'desc' },
    })
    return rows.map(row => ({ ...row, name: row.visitorName }))
  })
  app.patch(base + 'settings', auth, async req => db.$transaction(async tx => {
    const data = schemas.settings.partial().parse(req.body)
    const result = await tx.settings.update({ where: { id: 'site' }, data, select: siteFields })
    await audit(tx, req, 'site')
    return result
  }))
  app.patch(base + 'customers/:id', auth, async req => {
    const id = paramId(req)
    const body = z.object({ name: z.string().optional() }).passthrough().parse(req.body)
    const data = profile.partial().parse({ ...body, visitorName: body.name ?? body.visitorName })
    const row = await db.$transaction(async tx => {
      const updated = await tx.conversation.update({ where: { id }, data, select: customerSelect })
      await audit(tx, req, id)
      return updated
    })
    notify()
    return { ...row, name: row.visitorName }
  })

  for (const resource of ['products', 'categories', 'articles', 'knowledge', 'parts'] as const) {
    app.patch(base + resource + '/:id', auth, async req => db.$transaction(async tx => {
      const id = paramId(req)
      const where = { id }
      await audit(tx, req, id)
      switch (resource) {
        case 'products': return tx.product.update({ where, data: schemas.products.partial().parse(req.body) })
        case 'categories': return tx.category.update({ where, data: schemas.categories.partial().parse(req.body) })
        case 'articles': return tx.article.update({ where, data: schemas.articles.partial().parse(req.body) })
        case 'knowledge': return tx.knowledge.update({ where, data: schemas.knowledge.partial().parse(req.body) })
        case 'parts': return tx.part.update({ where, data: schemas.parts.partial().parse(req.body) })
      }
    }))
    if (resource === 'parts') continue
    app.post(base + resource, auth, async req => db.$transaction(async tx => {
      const result = resource === 'products' ? await tx.product.create({ data: schemas.products.parse(req.body) })
        : resource === 'categories' ? await tx.category.create({ data: schemas.categories.parse(req.body) })
        : resource === 'articles' ? await tx.article.create({ data: schemas.articles.parse(req.body) })
        : await tx.knowledge.create({ data: schemas.knowledge.parse(req.body) })
      await audit(tx, req, result.id)
      return result
    }))
    app.delete(base + resource + '/:id', auth, async req => db.$transaction(async tx => {
      const where = { id: paramId(req) }
      switch (resource) {
        case 'products': await tx.product.delete({ where }); break
        case 'articles': await tx.article.delete({ where }); break
        case 'knowledge': await tx.knowledge.delete({ where }); break
        case 'categories':
          if (await tx.product.count({ where: { categoryId: where.id } })) {
            fail(409, 'Hãy chuyển các sản phẩm sang danh mục khác trước khi xóa.')
          }
          await tx.category.delete({ where })
          break
      }
      await audit(tx, req, where.id)
      return { ok: true }
    }))
  }

  app.post(base + 'users', auth, async req => {
    const { password, ...fields } = schemas.users.parse(req.body)
    const passwordHash = await hashPassword(password)
    return db.$transaction(async tx => {
      const user = await tx.user.create({ data: { ...fields, passwordHash }, select: publicUser })
      await audit(tx, req, user.id)
      return user
    })
  })
  app.patch(base + 'users/:id', auth, async req => {
    const id = paramId(req)
    const { password, ...fields } = schemas.users.partial().parse(req.body)
    if (id === req.staff.id && fields.role === 'ADVISOR') fail(400, 'Bạn không thể tự hạ quyền của mình.')
    const passwordHash = password ? await hashPassword(password) : undefined
    const user = await db.$transaction(async tx => {
      const result = await tx.user.update({ where: { id, disabled: false }, data: { ...fields, passwordHash }, select: publicUser })
      if (passwordHash) await tx.session.deleteMany({ where: { userId: id } })
      await audit(tx, req, id)
      return result
    })
    if (passwordHash) endStaffSockets(id)
    notify()
    return user
  })
  app.delete(base + 'users/:id', auth, async req => {
    const id = paramId(req)
    if (id === req.staff.id) fail(400, 'Bạn không thể xóa tài khoản đang sử dụng.')
    await db.$transaction(async tx => {
      if (await tx.conversation.count({ where: { advisorId: id, status: 'ACTIVE' } })) {
        fail(409, 'Hãy kết thúc các cuộc tư vấn đang hoạt động trước.')
      }
      await tx.user.update({ where: { id }, data: { disabled: true, online: false, email: id + '@disabled.invalid' } })
      await tx.session.deleteMany({ where: { userId: id } })
      await audit(tx, req, id)
    })
    endStaffSockets(id)
    notify()
    return { ok: true }
  })
}
