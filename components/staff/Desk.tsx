import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, Bot, CheckCheck, ChevronDown, ClipboardPen, Clock3, MessageCircle, Phone, Search, Send, UserRoundCheck } from 'lucide-react'
import { api, errorMessage, formatDate, formatTime, type Chat, type User } from './data'
import { Alert, Avatar, Empty, Sheet } from './Elements'

const intentLabels = { HIGH:'Muốn mua', MEDIUM:'Đang cân nhắc', LOW:'Tìm hiểu' }
const statusLabels = { ALL:'Tất cả', WAITING:'Chờ nhận', ACTIVE:'Đang tư vấn', CLOSED:'Đã đóng', BOT:'Trợ lý' }
const order = {WAITING:0,ACTIVE:1,BOT:2,CLOSED:3}
const nameOf = (chat:Chat)=>chat.visitorName?.trim() || 'Khách '+chat.id.slice(-5).toUpperCase()
type DeskProps = { user:User, chats:Chat[], refresh:()=>Promise<void>, notify:(text:string)=>void }

export function Desk({ user, chats, refresh, notify }:DeskProps) {
  const [filter, setFilter] = useState<keyof typeof statusLabels>('ALL')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string>()
  const [unread,setUnread] = useState<string[]>([])
  const seen = useRef<Map<string,string> | null>(null)
  const [mobileThread,setMobileThread] = useState(false)
  const filtered = chats.filter(c=> (filter==='ALL'||filter===c.status)
    && [nameOf(c),c.phone,c.summary].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a,b)=>order[a.status]-order[b.status] || Date.parse(b.updatedAt)-Date.parse(a.updatedAt))
  const current = filtered.find(c=>c.id===selected) || filtered[0]
  // A new waiting request must never replace the open conversation mid-reply.
  useEffect(()=>{if (current?.id && !selected) setSelected(current.id)},[current?.id,selected])
  useEffect(()=>{
    const viewing = mobileThread || window.matchMedia('(min-width:761px)').matches ? current?.id : undefined
    const previous = seen.current
    const latest = new Map<string,string>()
    for (const c of chats) {
      const message = c.messages.at(-1)
      if (c.status==='ACTIVE' && c.advisorId===user.id && message?.sender==='VISITOR') latest.set(c.id,message.id)
    }
    if (previous) setUnread(old=>{
      const pending = new Set(old.filter(id=>latest.has(id)))
      for (const [id,message] of latest) if (previous.get(id)!==message) pending.add(id)
      if (viewing) pending.delete(viewing)
      return Array.from(pending)
    })
    seen.current = latest
  }, [chats, current?.id, mobileThread, user.id])
  function openChat(id:string) {
    setSelected(id)
    setMobileThread(true)
  }
  return <div className={'st-desk'+(current && mobileThread?' st-thread-open':'')}>
    <section className="st-list" aria-label="Danh sách cuộc trò chuyện">
      <div className="st-desk-tools">
        <span className="st-control"><Search size={17}/><input type="search" aria-label="Tìm khách" placeholder="Tìm tên, số điện thoại…" value={search} onChange={e=>setSearch(e.target.value)}/></span>
        <div className="st-select">
          <select aria-label="Trạng thái hội thoại" value={filter} onChange={e=>{setFilter(e.target.value as keyof typeof statusLabels);setSelected(undefined)}}>
            {Object.entries(statusLabels).filter(([key])=>user.role==='ADMIN'||key!=='BOT').map(([key,label])=><option value={key} key={key}>{label} ({key==='ALL'?chats.length:chats.filter(c=>c.status===key).length})</option>)}
          </select>
          <ChevronDown size={16}/>
        </div>
      </div>
      <div className="st-list-scroll">
        {filtered.length ? filtered.map(c=>{
          const latest = c.messages.at(-1)
          return <button key={c.id} className="st-thread" aria-current={current.id===c.id?'true':undefined} onClick={()=>openChat(c.id)}>
            <span className="st-row"><strong>{nameOf(c)}</strong><time>{formatDate(c.updatedAt)}</time></span>
            <span>{latest?.text || c.summary || 'Cuộc hội thoại mới'}</span>
            <span className={'st-tag st-'+c.status}>{unread.includes(c.id)?'Tin nhắn mới':statusLabels[c.status]}</span>
          </button>
        }) : <Empty>{chats.length ? 'Không có hội thoại phù hợp.' : 'Chưa có cuộc trò chuyện.'}</Empty>}
      </div>
    </section>
    {current ? <Thread key={current.id} chat={current} user={user} refresh={refresh} notify={notify} back={()=>setMobileThread(false)} keep={(id:string)=>{setSelected(id);setFilter('ALL')}}/>
      : <div className="st-welcome"><MessageCircle size={40} strokeWidth={1}/><h2>Hộp thư tư vấn</h2>
          <p>{user.online?'Cuộc trò chuyện sẽ hiện ở đây khi có khách cần tư vấn.':'Bật trạng thái trực để sẵn sàng nhận khách.'}</p></div>}
  </div>
}

function Thread({chat,user,refresh,notify,back,keep}:Omit<DeskProps,'chats'> & {chat:Chat,back:()=>void,keep:(id:string)=>void}) {
  const [draft,setDraft] = useState('')
  const [action,setAction] = useState<'close'|'notes'>()
  const [sending,setSending] = useState(false)
  const [problem,setProblem] = useState('')
  const [newMessage,setNewMessage] = useState(false)
  const historyRef = useRef<HTMLDivElement>(null)
  const nearBottom = useRef(true)
  const active = chat.status==='ACTIVE' && chat.advisorId===user.id
  const name = nameOf(chat)
  const latest = chat.messages.at(-1)
  function bottom() {
    const el = historyRef.current
    if (el) el.scrollTop = el.scrollHeight
    nearBottom.current = true
    setNewMessage(false)
  }
  useEffect(()=>{
    if (nearBottom.current || latest?.sender==='ADVISOR') bottom()
    else setNewMessage(true)
  }, [latest?.id, latest?.sender])
  async function perform(task:'accept'|'messages'|'close'|'notes',body?:Record<string,string>) {
    if (sending) return
    setSending(true); setProblem('')
    try {
      await api<Chat>('/staff/chats/'+chat.id+'/'+task, 'POST',body ?? {})
      if (task==='messages') setDraft('')
      else {
        notify(task==='accept'?'Đã tiếp nhận cuộc tư vấn.':task==='notes'?'Đã lưu ghi chú nội bộ.':'Đã kết thúc tư vấn.')
        setAction(undefined)
        keep(chat.id)
      }
      await refresh()
    } catch(e) {
      setProblem(errorMessage(e))
      await refresh()
    } finally {setSending(false)}
  }
  function send(e:FormEvent) {
    e.preventDefault()
    if (draft.trim()) void perform('messages',{text:draft.trim()})
  }
  return <section className="st-conversation" aria-label={'Hội thoại với '+name}>
    <div className="st-chat-head">
      <button className="st-icon st-back" onClick={back} aria-label="Quay lại danh sách"><ArrowLeft size={18}/></button>
      <Avatar name={name}/>
      <div><strong>{name}</strong>
        <span>{statusLabels[chat.status]}{chat.advisorName?' · '+chat.advisorName:''}</span>
      </div>
      {active && <button className="st-secondary" disabled={sending} onClick={()=>{setProblem('');setAction('close')}}><CheckCheck size={16}/>Kết thúc</button>}
    </div>
    <div className="st-chat-meta">
      <b className={'st-tag st-'+chat.intent}>{intentLabels[chat.intent]}</b>
      {chat.phone && <a className="st-link" href={'tel:'+chat.phone}><Phone size={14}/>{chat.phone}</a>}
      {active && <button className="st-link" disabled={sending} onClick={()=>{setProblem('');setAction('notes')}}><ClipboardPen size={15}/> Ghi chú</button>}
      {chat.summary && <p><b>Tóm tắt</b> {chat.summary}</p>}
      {chat.notes && <p><b>Nội bộ</b> {chat.notes}</p>}
    </div>
    <div className="st-history" ref={historyRef} role="log" aria-live="polite" onScroll={e=>{
      const el=e.currentTarget
      nearBottom.current=(el.scrollHeight-el.scrollTop-el.clientHeight)<42
      if(nearBottom.current) setNewMessage(false)
    }}>
      {chat.messages.length ? chat.messages.map((message,i)=>{
        const date=new Date(message.createdAt).toLocaleDateString('vi-VN')
        const mine = message.sender==='ADVISOR'
        return <div key={message.id}>
          {(i===0||new Date(chat.messages[i-1].createdAt).toLocaleDateString('vi-VN')!==date) && <div className="st-time">{date}</div>}
          {message.sender==='SYSTEM'?<div className="st-time">{message.text}</div>:
            <div className={'st-bubble'+(mine?' st-mine':'')}>
              <span>{message.sender==='BOT'?<><Bot size={14}/>Trợ lý</>:mine?(chat.advisorName||'Chuyên viên'):name} · {formatTime(message.createdAt)}</span>
              <p>{message.text}</p>
            </div>}
        </div>
      }):<Empty>Chưa có tin nhắn.</Empty>}
    </div>
    {newMessage && <button className="st-new" onClick={bottom}><ChevronDown size={16}/>Tin nhắn mới</button>}
    {problem && !action && <Alert>{problem}</Alert>}
    <div className="st-chat-foot">
      {chat.status==='WAITING' ? <div className="st-row">
        <span><Clock3 size={16}/> {user.online?'Khách đang chờ chuyên viên.':'Bật trạng thái trực để nhận khách.'}</span>
        <button className="st-primary" disabled={!user.online||sending} onClick={()=>void perform('accept')}><UserRoundCheck size={17}/>Tiếp nhận</button>
      </div> : active ? <form onSubmit={send}>
        <textarea aria-label="Tin nhắn" placeholder="Nhập câu trả lời… " value={draft} rows={2} maxLength={2000} readOnly={sending} onChange={e=>setDraft(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e)}}/>
        <button type="submit" className="st-primary" aria-label="Gửi tin nhắn" disabled={sending||!draft.trim()}><Send size={17}/>Gửi</button>
      </form> :
        <span>{chat.status==='CLOSED' ? ('Đã kết thúc tư vấn'+(chat.outcome?' · '+chat.outcome:'.')) : chat.status==='BOT' ? 'Trợ lý đang hỗ trợ khách hàng.' : 'Chuyên viên khác đang tư vấn.'}</span>}
    </div>
    {action && <Sheet title={action==='notes'?'Ghi chú nội bộ':'Kết thúc tư vấn'} close={()=>{if (!sending) { setProblem('');setAction(undefined) }}}>
      <form className="st-form" onSubmit={e=>{
        e.preventDefault()
        const text = String(new FormData(e.currentTarget).get('detail')||'').trim()
        if (action==='close' && !text) { setProblem('Hãy ghi lại kết quả tư vấn.');return }
        void perform(action, action==='close'?{outcome:text}:{notes:text})
      }}>
        <p>Khách hàng <b>{name}</b></p>
        <label className="st-field">{action==='notes'?'Nội dung chỉ hiển thị cho nhân viên':'Kết quả tư vấn'}
          <textarea name="detail" rows={6} defaultValue={action==='notes'?chat.notes:''} required={action==='close'} maxLength={action==='notes'?2000:500}
            placeholder={action==='close'?'Ví dụ, khách đã chọn sản phẩm và cần gọi lại.':'Thông tin cần lưu ý khi tư vấn…'}/>
        </label>
        {problem && <Alert>{problem}</Alert>}
        <button className="st-primary" type="submit" disabled={sending}>{action==='close'?'Xác nhận kết thúc':'Lưu ghi chú'}</button>
      </form>
    </Sheet>}
  </section>
}
