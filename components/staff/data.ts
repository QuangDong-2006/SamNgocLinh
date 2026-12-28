import { useCallback, useEffect, useRef, useState } from 'react'
import type { Conversation } from '@/lib/types'

export type Role = 'ADMIN' | 'ADVISOR'
export type User = { id: string; name: string; email: string; role: Role; online: boolean }
export type Chat = Conversation & { phone?:string; notes?:string; outcome?:string }
export type Stats = {
  visits: number; explores: number; chats: number; hot: number; handedOff: number
  accepted: number; aiCalls: number; topProducts: Array<{ name: string; count: number }>
}
export const titles = {
  stats: 'Tổng quan',
  chat: 'Hộp thư tư vấn',
  customers: 'Khách hàng',
  products: 'Sản phẩm',
  categories: 'Danh mục',
  articles: 'Bài viết',
  knowledge: 'Kiến thức AI',
  parts: 'Chú thích 3D',
  users: 'Nhân viên',
  settings: 'Cài đặt',
}
export type Section = keyof typeof titles
export type Collection = Exclude<Section, 'chat' | 'stats' | 'settings'>

export const formatDate = (value: string) => new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric',
}).format(new Date(value))
export const formatTime = (value: string) => new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit', minute: '2-digit',
}).format(new Date(value))
export const formatNumber = (n: number) => n.toLocaleString('vi-VN')
export const errorMessage = (e: unknown) => e instanceof Error ? e.message : 'Chưa thể hoàn tất thao tác. Vui lòng thử lại.'

export async function api<T>(path: string, method = 'GET', body?: unknown, signal?: AbortSignal): Promise<T> {
  const multipart = body instanceof FormData
  let response: Response
  try {
    response = await fetch('/api/v1' + path, {
      method,
      headers: body && !multipart ? { 'Content-Type': 'application/json' } : undefined,
      body: multipart ? body : JSON.stringify(body),
      cache: 'no-store', signal,
    })
  } catch (e) {
    if (signal?.aborted) throw e
    throw new Error('Mất kết nối với máy chủ. Hãy kiểm tra mạng và thử lại.')
  }
  const result = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/login') {
      window.dispatchEvent(new Event('staff-session-expired'))
      if (path === '/auth/me') return null as T
    }
    throw new Error(result?.error || 'Máy chủ chưa phản hồi. Vui lòng thử lại.')
  }
  return result as T
}

// Ignore obsolete responses when a notification overtakes an earlier request.
export function useResource<T>(path: string) {
  const [value, setValue] = useState<T>()
  const [error, setError] = useState('')
  const controller = useRef<AbortController | null>(null)
  const refresh = useCallback(async () => {
    controller.current?.abort()
    const current = new AbortController()
    controller.current = current
    try {
      const data = await api<T>(path, 'GET', undefined, current.signal)
      if (!current.signal.aborted) {
        setValue(data)
        setError('')
      }
    } catch (e) {
      if (!current.signal.aborted) setError(errorMessage(e))
    }
  }, [path])
  useEffect(() => {
    void refresh()
    return () => controller.current?.abort()
  }, [refresh])
  return { value, refresh, error }
}

export function useConversations() {
  const [connected, setConnected] = useState(false)
  const resource = useResource<Chat[]>('/staff/chats')
  const { refresh } = resource
  useEffect(() => {
    let stopped = false
    let retry: ReturnType<typeof setTimeout> | undefined
    let socket: WebSocket | undefined
    function connect() {
      if (stopped) return
      const { protocol, hostname, host } = window.location
      const target = (hostname === 'localhost' || hostname === '127.0.0.1') ? hostname + ':4000' : host
      socket = new WebSocket((protocol === 'https:' ? 'wss://' : 'ws://') + target + '/ws?role=staff')
      socket.onopen = () => { if (!stopped) { setConnected(true); void refresh() } }
      socket.onmessage = () => { if (!stopped) void refresh() }
      socket.onclose = () => {
        if (!stopped) { setConnected(false); retry = setTimeout(connect, 6000) }
      }
    }
    connect()
    window.addEventListener('focus', refresh)
    return () => {
      stopped = true
      socket?.close()
      clearTimeout(retry)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])
  useEffect(() => {
    const id = setInterval(refresh, connected ? 45000 : 5000)
    return () => clearInterval(id)
  }, [connected, refresh])
  return { ...resource, connected }
}
