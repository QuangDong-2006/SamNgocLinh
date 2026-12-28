/** Run manually with "tsx server/integration.ts". Creates its own temporary schema on local PostgreSQL only. */
import 'dotenv/config'
import { randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { strict as assert } from 'node:assert'
import { PrismaClient } from '@prisma/client'

async function verify() {
  const url = new URL(process.env.DATABASE_URL || '')
  assert(['localhost', '127.0.0.1'].includes(url.hostname), 'Tests only support a local database.')
  const schema = 'test_' + randomUUID().replaceAll('-', '')
  url.searchParams.set('schema', schema)
  Object.assign(process.env, {
    DATABASE_URL: url.toString(), OPENAI_API_KEY: '', ADMIN_EMAIL: 'admin@example.test',
    ADMIN_PASSWORD: randomUUID(), ADVISOR_EMAIL: 'advisor@example.test', ADVISOR_PASSWORD: randomUUID(),
  })
  const control = new PrismaClient()
  await control.$executeRawUnsafe('CREATE SCHEMA "' + schema + '"')
  try {
    execFileSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], { stdio: 'inherit' })
    execFileSync(process.execPath, ['--import', 'tsx', 'prisma/seed.ts'], { stdio: 'inherit' })
    const { createApp } = await import('./app')
    const { db } = await import('./core')
    const app = await createApp()
    function browser(cookies: Record<string, string> = {}) {
      return async (path: string, body?: object, status = 200, method?: 'GET' | 'POST' | 'PATCH' | 'DELETE') => {
        const result = await app.inject({
          method: method || (body ? 'POST' : 'GET'), url: '/api/v1' + path, cookies, payload: body,
        })
        assert.equal(result.statusCode, status, path + ' • ' + result.statusCode + ' ' + (result.json()?.error || ''))
        for (const entry of result.cookies) cookies[entry.name] = entry.value
        return result.json()
      }
    }
    const visitorJar: Record<string, string> = {}, advisorJar: Record<string, string> = {}
    const admin = browser(), advisor = browser(advisorJar), guest = browser(visitorJar), other = browser()
    try {
      assert.equal((await guest('/public')).products.length, 2)
      await guest('/admin/stats', undefined, 401)
      await admin('/auth/login', { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })
      await advisor('/auth/login', { email: process.env.ADVISOR_EMAIL, password: process.env.ADVISOR_PASSWORD })
      await advisor('/admin/stats', undefined, 403)
      const category = await admin('/admin/categories', { name: 'Test' })
      const product = await admin('/admin/products', { name: 'Test', categoryId: category.id, slug: 'test', description: 'Test', image: '/images/test.webp', price: 100000, published: true, demo: false })
      assert.equal((await guest('/public')).products.length, 3)
      await admin('/admin/categories/' + category.id, undefined, 409, 'DELETE')
      await guest('/events', { type: 'product', productId: product.id })
      assert.equal((await admin('/admin/stats')).topProducts[0].count, 1)
      await admin('/admin/products/' + product.id, undefined, 200, 'DELETE')
      await admin('/admin/categories/' + category.id, undefined, 200, 'DELETE')
      const { id } = await guest('/chat/start', {})
      assert.equal((await guest('/chat/start', {})).id, id)
      await other('/socket-ticket', { role:'guest' }, 401)
      await guest('/socket-ticket', { role:'staff' }, 401)
      const guestTicket = await guest('/socket-ticket', { role:'guest' })
      const staffTicket = await advisor('/socket-ticket', { role:'staff' })
      const visitorWS = await app.injectWS('/ws?ticket=1')
      const advisorWS = await app.injectWS('/ws?ticket=1')
      const ready = Promise.all([visitorWS,advisorWS].map(ws=>new Promise(resolve=>ws.once('message',resolve))))
      visitorWS.send(guestTicket.ticket)
      advisorWS.send(staffTicket.ticket)
      await ready
      const replay = await app.injectWS('/ws?ticket=1')
      const closed = new Promise(resolve=>replay.once('close',resolve))
      replay.send(guestTicket.ticket)
      assert.equal(await closed,1008)
      let visitorEvents = 0, staffEvents = 0
      visitorWS.on('message', packet => {
        assert.deepEqual(JSON.parse(packet.toString()), { type: 'refresh' })
        visitorEvents++
      })
      advisorWS.on('message', () => { staffEvents++ })
      assert.equal(await other('/chat'), null)
      await other('/chat/messages', { text: 'không có phiên' }, 401)
      await guest('/chat/profile', { visitorName: 'Khách thử', phone: '0900000000' }, 200, 'PATCH')
      assert.equal((await admin('/admin/customers'))[0].name, 'Khách thử')
      const send = (text: string) => guest('/chat/messages', { text })
      const answer = await send('Sâm có tác dụng gì?')
      assert.match(answer.messages.at(-1).text, /pubmed/)
      const publicData = await guest('/public')
      for (const part of publicData.parts) {
        const result = await send('Cho tôi tìm hiểu về ' + part.name + ' của sâm Ngọc Linh.')
        assert.ok(result.messages.at(-1).text.includes(part.description))
      }
      const item = publicData.products[0]
      const productReply = await send('Tôi muốn tìm hiểu thêm về ' + item.name)
      assert.ok(productReply.messages.at(-1).text.includes(item.description))
      assert.equal(productReply.intent, 'MEDIUM')
      assert.equal((await send('Giá sâm tươi bao nhiêu?')).intent, 'MEDIUM')
      assert.equal((await send('Tôi không mua')).intent, 'LOW')
      assert.match((await send('Liều dùng cho người có bệnh là gì?')).messages.at(-1).text, /bác sĩ/)
      assert.equal((await send('Tôi muốn mua 100g')).showZalo, true)
      assert.equal((await guest('/chat/resume', {})).status, 'BOT')
      await advisor('/auth/status', { online: true }, 200, 'PATCH')
      await admin('/auth/status', { online: true }, 200, 'PATCH')
      assert.equal((await guest('/chat/handoff', {})).showZalo, false)
      await db.conversation.update({ where: { id }, data: { waitingAt: new Date(Date.now() - 61_000) } })
      assert.equal((await guest('/chat')).showZalo, true)
      const path = '/staff/chats/' + id
      const claims = await Promise.allSettled([advisor(path + '/accept', {}), admin(path + '/accept', {})])
      assert.equal(claims.filter(r => r.status === 'fulfilled').length, 1)
      const owner = claims[0].status === 'fulfilled' ? advisor : admin
      const nonOwner = owner === advisor ? admin : advisor
      await nonOwner(path + '/messages', { text: 'Test' }, 409)
      await owner(path + '/notes', { notes: 'Ghi chú riêng' })
      const active = await send('Tôi muốn tìm hiểu thêm')
      assert.equal(active.messages.at(-1).sender, 'VISITOR')
      assert.equal(active.notes, undefined)
      assert.equal(active.phone, undefined)
      await owner(path + '/messages', { text: 'Tôi có thể giúp gì?' })
      assert.equal((await guest('/chat')).messages.at(-1).sender, 'ADVISOR')
      assert.ok(visitorEvents > 0 && staffEvents > 0)
      visitorWS.terminate()
      advisorWS.terminate()
      await owner(path + '/close', { outcome: 'Tư vấn xong' })
      assert.equal((await guest('/chat')).status, 'CLOSED')
      assert.notEqual((await guest('/chat/start', {})).id, id)
      await admin('/auth/logout', {})
      await admin('/auth/me', undefined, 401)
      console.info('Passed local API, database, authentication, authorization, chat, WebSocket, handoff and catalog checks.')
    } finally { await app.close() }
  } finally {
    await control.$executeRawUnsafe('DROP SCHEMA "' + schema + '" CASCADE')
    await control.$disconnect()
  }
}

verify().catch(error => { console.error(error); process.exitCode = 1 })
