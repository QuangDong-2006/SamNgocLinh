import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../server/security'
import { articles, categories, knowledge, parts, products } from './content'

const db = new PrismaClient()

async function seed() {
  // A restart must not restore deleted samples or overwrite staff edits.
  if (await db.settings.findUnique({ where: { id: 'site' } })) return

  const staff = await Promise.all((['ADMIN', 'ADVISOR'] as const).map(async role => {
    const email = process.env[role + '_EMAIL']?.trim().toLowerCase()
    const password = process.env[role + '_PASSWORD']
    if (!email?.includes('@') || !password || password.length < 10 || password.length > 128) {
      throw new Error('Cần cấu hình ' + role + '_EMAIL và ' + role + '_PASSWORD (10–128 ký tự) trong .env.')
    }
    return {
      name: role === 'ADMIN' ? 'Quản trị viên' : 'Chuyên viên Ngọc Linh',
      role, email, passwordHash: await hashPassword(password),
    }
  }))
  await db.$transaction(async tx => {
    await tx.settings.create({ data: { brand: 'Sâm Ngọc Linh' } })
    await tx.user.createMany({ data: staff })
    await tx.category.createMany({ data: categories })
    await tx.part.createMany({ data: parts })
    await tx.knowledge.createMany({ data: knowledge.map(k => ({ ...k, published: true })) })
    for (const entry of products) {
      await tx.product.create({ data: { ...entry, demo: true, published: true } })
    }
    for (const entry of articles) {
      await tx.article.create({ data: { ...entry, published: true } })
    }
  })
  console.info('Đã khởi tạo tài khoản và dữ liệu minh họa.')
}

seed().catch(err => {
  console.error(err.message)
  process.exitCode = 1
}).finally(() => db.$disconnect())
