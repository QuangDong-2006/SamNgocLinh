'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowRight, BookOpen, Box, ChevronRight, CircleUserRound, ContactRound, Eye, EyeOff,
  FilePenLine, Folder, Inbox, LayoutGrid, LockKeyhole, LogOut, Mail, Menu, Package,
  RefreshCw, Settings2, UsersRound, X, type LucideIcon,
} from 'lucide-react'
import { api, errorMessage, titles, useConversations, type Section, type User } from './data'
import { Alert, Avatar, BackLink, Brand, Busy, Mountains, Toast } from './Elements'
import { Dashboard } from './Dashboard'
import { Desk } from './Desk'
import { Catalog, Settings } from './Catalog'

function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const [visible,setVisible] = useState(false)
  const [ready,setReady] = useState(false)
  useEffect(()=>setReady(true),[])
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    setError('')
    try {
      const result = await api<User>('/auth/login','POST',body)
      onLogin(result)
    } catch (e) {
      setError(errorMessage(e))
    } finally { setBusy(false) }
  }
  return <div className="st-login">
    <div className="st-landscape">
      <Brand/>
      <div>
        <span className="st-eyebrow">Không gian làm việc</span>
        <h1>Gắn kết<br/><em>từ nguồn cội.</em></h1>
      </div>
      <Mountains/>
    </div>
    <div className="st-login-side">
      <BackLink/>
      <form className="st-form" method="post" onSubmit={submit}>
        <span className="st-lock"><LockKeyhole size={24}/></span>
        <div><h2>Đăng nhập</h2><p>Dành cho chuyên viên tư vấn và quản trị viên.</p></div>
        <label className="st-field">Email
          <span className="st-control"><Mail size={18}/><input name="email" type="email" placeholder="Email làm việc" required maxLength={254} autoComplete="username"/></span>
        </label>
        <label className="st-field">Mật khẩu
          <span className="st-control"><LockKeyhole size={18}/><input name="password" placeholder="Nhập mật khẩu" type={visible?'text':'password'} required autoComplete="current-password" maxLength={128}/>
            <button className="st-icon" type="button" onClick={()=>setVisible(!visible)} aria-label={visible?'Ẩn mật khẩu':'Hiện mật khẩu'}>{visible?<EyeOff size={17}/>:<Eye size={17}/>}</button>
          </span>
        </label>
        {error && <Alert>{error}</Alert>}
        <button className="st-primary" type="submit" disabled={busy||!ready}>{busy?'Đang đăng nhập…':'Đăng nhập'} <ArrowRight size={18}/></button>
        {process.env.NODE_ENV === 'development' && <p className="st-small">Bản chạy thử dùng thông tin tài khoản nhân viên trong tệp .env của dự án.</p>}
      </form>
    </div>
  </div>
}

const icons:Record<Section,LucideIcon> = {
  stats: LayoutGrid, chat: Inbox, products: Package, users: UsersRound, customers: ContactRound,
  articles: FilePenLine, categories: Folder, parts: Box, knowledge: BookOpen, settings: Settings2,
}
const groups: [string,Section[]][] = [
  ['Làm việc', ['stats','chat','customers']],
  ['Nội dung', ['products','categories','articles','knowledge','parts']],
  ['Hệ thống', ['users','settings']],
]
function pageFromHash(user: User):Section {
  const value = window.location.hash.slice(1)
  return user.role !== 'ADMIN' ? 'chat' : Object.hasOwn(titles, value) ? value as Section : 'stats'
}
function Workspace({ user, changeUser }: { user:User, changeUser:(user:User|null)=>void }) {
  const [page, setPage] = useState<Section>(()=>pageFromHash(user))
  const [menu, setMenu] = useState(false)
  const [toast, setToast] = useState('')
  const [problem, setProblem] = useState('')
  const [switching, setSwitching] = useState(false)
  const { value, refresh, error, connected } = useConversations()
  const queue = value?.filter(c=>c.status==='WAITING') ?? []
  const lastWaiting = useRef<Set<string>|null>(null)
  const notify = useCallback((message:string)=>setToast(message), [])
  useEffect(()=>{
    const hash = () => {setPage(pageFromHash(user));setMenu(false);window.scrollTo(0, 0)}
    const escape = (e:KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    window.addEventListener('hashchange',hash)
    window.addEventListener('keydown',escape)
    return () => {
      window.removeEventListener('hashchange',hash)
      window.removeEventListener('keydown',escape)
    }
  },[user])
  useEffect(()=>{
    if (value) {
      const pending = value.filter(c=>c.status==='WAITING')
      if (lastWaiting.current && pending.some(c=>!lastWaiting.current?.has(c.id))) notify('Có khách mới đang chờ chuyên viên.')
      lastWaiting.current = new Set(pending.map(c=>c.id))
    }
  },[value, notify])
  useEffect(()=>{
    document.title = (queue.length ? '('+queue.length+') ' : '') + titles[page] + ' · Sâm Ngọc Linh'
  },[queue.length,page])
  useEffect(()=>{
    if (toast) {
      const timer = setTimeout(()=>setToast(''),4200)
      return ()=>clearTimeout(timer)
    }
  },[toast])
  async function toggleDuty() {
    setSwitching(true);setProblem('')
    try {
      const updated = await api<User>('/auth/status','PATCH',{online:!user.online})
      changeUser(updated)
      notify(updated.online?'Bạn đã bắt đầu ca trực.':'Đã chuyển sang trạng thái vắng mặt.')
      await refresh()
    } catch(e) {setProblem(errorMessage(e))} finally {setSwitching(false)}
  }
  async function logout() {
    try {
      await api('/auth/logout','POST')
      window.history.replaceState(null,'',window.location.pathname)
      changeUser(null)
    } catch (e) {setProblem(errorMessage(e));setMenu(false)}
  }
  return <div className="st-work">
    {menu && <button className="st-overlay" aria-label="Đóng trình đơn" onClick={()=>setMenu(false)}/>}
    <aside className={'st-sidebar'+(menu?' st-open':'')}>
      <div className="st-sidebar-head"><Brand/><button className="st-icon st-mobile" aria-label="Đóng" onClick={()=>setMenu(false)}><X size={19}/></button></div>
      <nav aria-label="Quản lý">
        {groups.map(([label,sections])=>{
          const permitted = sections.filter(section=>user.role==='ADMIN'||section==='chat')
          return permitted.length ? <div key={label}>
            <h2>{label}</h2>
            {permitted.map(section=>{
              const Icon = icons[section]
              return <a key={section} href={'#'+section} aria-current={section===page?'page':undefined} onClick={()=>setMenu(false)}>
                <Icon size={18}/>{titles[section]}
                {section==='chat' && queue.length>0 ? <span className="st-count">{queue.length}</span> : section===page && <ChevronRight size={16}/>}
              </a>
            })}
          </div> : null
        })}
      </nav>
      <div className="st-side-bottom">
        <BackLink/>
        <div className="st-account">
          <Avatar name={user.name}/>
          <div><strong>{user.name}</strong><span>{user.role==='ADMIN'?'Quản trị viên':'Chuyên viên'}</span></div>
          <button className="st-icon" onClick={logout} title="Đăng xuất" aria-label="Đăng xuất"><LogOut size={17}/></button>
        </div>
      </div>
    </aside>
    <div className="st-content">
      <header className="st-top">
        <button className="st-icon st-mobile" onClick={()=>setMenu(true)} aria-label="Mở trình đơn"><Menu size={23}/></button>
        <h1>{titles[page]}</h1>
        <div className="st-top-tools">
          <span className={'st-realtime'+(connected?' st-connected':'')}><i/>{connected?'Đã kết nối':'Đang kết nối'}</span>
          <button className="st-duty" role="switch" aria-checked={user.online} aria-label="Trực tư vấn" disabled={switching} onClick={toggleDuty}>
            <span/><b>{switching?'Đang đổi…':user.online?'Đang trực':'Vắng mặt'}</b>
          </button>
          <button className="st-icon st-mobile" onClick={()=>setMenu(true)} aria-label="Tài khoản"><CircleUserRound size={22}/></button>
        </div>
      </header>
      {problem && <Alert>{problem}</Alert>}
      {error && <Alert>{error}</Alert>}
      <main className={'st-main'+(page==='chat'?' st-main-chat':'')}>
        {page==='chat' ? value ? <Desk user={user} chats={value} refresh={refresh} notify={notify}/> : !error && <Busy/>
         : page==='stats' ? <Dashboard user={user} chats={value || []}/>
         : page==='settings' ? <Settings notify={notify}/>
         : <Catalog key={page} kind={page} user={user} notify={notify} reloadUser={changeUser}/>}
      </main>
    </div>
    {toast && <Toast text={toast} clear={()=>setToast('')}/>}
  </div>
}

export default function StaffApp({hasSession}: {hasSession: boolean}) {
  const [user,setUser] = useState<User | null | undefined>(hasSession ? undefined : null)
  const [error,setError] = useState('')
  const load = useCallback(async () => {
    setError('')
    try {setUser(await api<User|null>('/auth/me'))}
    catch(e) {setError(errorMessage(e))}
  },[])
  useEffect(()=>{
    const expire = () => setUser(null)
    window.addEventListener('staff-session-expired',expire)
    if (hasSession) void load()
    return ()=>window.removeEventListener('staff-session-expired',expire)
  },[load,hasSession])
  return <div className="snl-staff">
    {error ? <div className="st-empty"><Alert>{error}</Alert><button className="st-secondary" onClick={load}><RefreshCw size={16}/>Thử lại</button></div> :
      user===undefined ? <Busy/> : user ? <Workspace user={user} changeUser={setUser}/> : <Login onLogin={setUser}/>}
  </div>
}
