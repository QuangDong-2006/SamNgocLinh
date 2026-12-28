import { createApp } from './app'
import { db } from './core'

async function main() {
  const app = await createApp()
  await db.$connect()
  const address = await app.listen({ host: process.env.API_HOST || '127.0.0.1', port: Number(process.env.API_PORT || 4000) })
  console.info('API Sâm Ngọc Linh • ' + address)
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.once(signal, () => { void app.close() })
  }
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
