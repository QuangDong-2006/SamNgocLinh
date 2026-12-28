import {cache} from 'react'
import type {PublicData} from './types'
export const origin = process.env.WEB_ORIGIN || 'http://127.0.0.1:3000'
export const site = cache(async():Promise<PublicData>=>{
  const res=await fetch(new URL('/api/v1/public',process.env.API_ORIGIN||'http://127.0.0.1:4000'),{cache:'no-store',signal:AbortSignal.timeout(process.env.VERCEL?75000:8000)})
  if(!res.ok) throw new Error('Dữ liệu chưa sẵn sàng.')
  return res.json()
})
