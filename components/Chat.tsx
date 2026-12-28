'use client'
import {useEffect,useState,useRef} from 'react'
import {MessageCircleMore,X,SendHorizontal,Headphones,Phone,Leaf,Check} from 'lucide-react'
import {chatApi} from '@/lib/visitor'
import type {Conversation,Settings} from '@/lib/types'
import './chat.css'

function RichText({text}:{text:string}){
 return <>{text.split(/(https?:\/\/[^\s]+)/g).map((part,i)=>/^https?:\/\//.test(part)?<a href={part} target="_blank" key={i} rel="noreferrer">Nguồn · {part.split('/')[2]}</a>:part)}</>
}
export default function Chat({settings,aiEnabled}:{settings:Settings,aiEnabled:boolean}){
 const [open,setOpen]=useState(false),[text,setText]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const [thread,setThread]=useState<Conversation|null>(null)
 const [profile,showProfile]=useState(false),[saved,setSaved]=useState(false),[request,setRequest]=useState(false)
 const input=useRef<HTMLInputElement>(null), log=useRef<HTMLDivElement>(null)
 const ack=useRef(false)
 const status=thread?.status
 const bot=aiEnabled?'Trợ lý AI':'Trợ lý · Chế độ mẫu'
 useEffect(()=>{
   function launch(e:Event){
    const {text:message,human}=(e as CustomEvent).detail
    setOpen(true);setRequest(human);showProfile(false);if(message)setText(message)
    setTimeout(()=>input.current?.focus(),120)
   }
   function esc(e:KeyboardEvent){if(e.key==='Escape')setOpen(false)}
   window.addEventListener('ask-ginseng',launch);window.addEventListener('keydown',esc)
   return ()=>{window.removeEventListener('ask-ginseng',launch);window.removeEventListener('keydown',esc)}
 },[])
 useEffect(()=>{
   if(!open)return
   let live=true, ws:WebSocket|undefined,seq=0
   async function reload(){
    const n=++seq
    try{
      const c=await chatApi('')
      if(!live||ack.current||n!==seq)return
      if(c)setThread(c)
    }catch{if(live)setError('Đang kết nối lại…')}
   }
   reload()
   if(thread?.id){
    const url=process.env.NEXT_PUBLIC_WS_URL||((location.protocol==='https:'?'wss://':'ws://')+location.hostname+(location.port==='3000'?':4000':'')+'/ws')
    ws=new WebSocket(url+'?role=guest')
    ws.onmessage=reload
   }
   const id=setInterval(reload,5000)
   return ()=>{live=false;clearInterval(id);ws?.close()}
 },[open,thread?.id])
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[open,thread?.messages.length,profile,busy,status,thread?.showZalo])
 async function action(path:string,body:object={}){
   if(ack.current)return
   ack.current=true;setBusy(true);setError('')
   try{
    let c=thread
    if(path==='/start'||!thread||thread.status==='CLOSED')c=await chatApi('/start',{})
    if(path==='/profile'){
      const r=await fetch('/api/v1/chat/profile',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      if(!r.ok)throw Error('Kiểm tra lại tên và số điện thoại.')
      c=await r.json();setSaved(true);showProfile(false)
    }else if(path!=='/start')c=await chatApi(path,body)
    setThread(c);if(path==='/messages')setText('')
    if(path==='/start')setSaved(false)
    setRequest(false)
   }catch(err){setError((err as Error).message||'Không thể kết nối. Hãy thử lại.')}
   finally{ack.current=false;setBusy(false);setTimeout(()=>input.current?.focus(),0)}
 }
 function send(value:string){if(value.trim())void action('/messages',{text:value.trim()})}
 if(!open)return <button className="floatChat" aria-label="Mở trò chuyện tư vấn" onClick={()=>setOpen(true)}><MessageCircleMore size={29} strokeWidth={1.8}/><i/></button>
 return <aside className="liveHelp" aria-label="Tư vấn trực tuyến">
   <div className="liveTitle"><div className="leafAvatar">{status==='ACTIVE'?<Headphones/>:<Leaf/>}</div>
    <div><b>{status==='ACTIVE'?thread?.advisorName||'Chuyên viên':settings.brand}</b><span>{status==='ACTIVE'?'Chuyên viên đang tư vấn':status==='WAITING'?'Đang chờ chuyên viên':status==='CLOSED'?'Đã kết thúc':bot}</span></div>
    <button onClick={()=>setOpen(false)} aria-label="Đóng trò chuyện"><X size={22}/></button>
   </div>
   <div className="liveScroll" ref={log} aria-live="polite">
    <p className="liveMsg">Xin chào! Bạn muốn khám phá cây sâm hay cần tư vấn về sản phẩm?</p>
    {!thread?.messages.length&&<>
      <div className="chatHints">{['Sâm Ngọc Linh mọc ở đâu?','Sâm có tác dụng gì?','Giá sâm tươi bao nhiêu?'].map(q=><button key={q} onClick={()=>send(q)} disabled={busy}>{q}</button>)}</div>
      <p className="liveNote">Khi gửi tin hoặc yêu cầu tư vấn, bạn đồng ý cho lưu hội thoại để {aiEnabled?'AI của OpenAI và ':''}chuyên viên hỗ trợ. Xin đừng gửi thông tin sức khỏe riêng tư. <a href="/chinh-sach" target="_blank">Quyền riêng tư</a></p>
    </>}
    {thread?.messages.map(m=><div className={'liveMsg by'+m.sender} key={m.id}><RichText text={m.text}/></div>)}
    {busy&&<div className="liveNote">Đang xử lý…</div>}
    {status==='WAITING'&&<div className="liveAside">
      {thread?.showZalo&&<>{settings.zalo?<a href={settings.zalo} target="_blank" rel="noopener noreferrer">Nhắn tin qua Zalo ↗</a>:<p>Chưa có chuyên viên nhận chat. Cửa hàng chưa cấu hình Zalo. Bạn có thể chờ hoặc để lại số điện thoại.</p>}</>}
      <button onClick={()=>action('/resume')} disabled={busy}>Tiếp tục với trợ lý</button>
    </div>}
    {request&&status!=='ACTIVE'&&status!=='WAITING'&&<button className="liveMain" disabled={busy} onClick={()=>action('/handoff')}>Kết nối chuyên viên ngay</button>}
    {profile&&status!=='CLOSED'&&<form className="liveAside" onSubmit={e=>{e.preventDefault();void action('/profile',Object.fromEntries(new FormData(e.currentTarget)))}}>
      <label>Tên của bạn<input name="visitorName" required maxLength={120} autoComplete="name"/></label>
      <label>Số điện thoại<input type="tel" name="phone" required maxLength={20} autoComplete="tel"/></label>
      <p>Gửi thông tin để chuyên viên liên hệ lại theo yêu cầu của bạn.</p>
      <button disabled={busy}>Gửi thông tin</button>
    </form>}
    {saved&&<div className="liveNote"><Check size={15}/>Đã lưu thông tin liên hệ.</div>}
    {error&&<div role="alert">{error}</div>}
   </div>
   {status==='CLOSED'?<button className="liveMain" onClick={()=>action('/start')}>Bắt đầu cuộc trò chuyện mới</button>:<>
    <div className="liveActions">
     {(!status||status==='BOT')&&<button onClick={()=>action('/handoff')} disabled={busy}><Headphones size={16}/>Gặp chuyên viên</button>}
     <button onClick={()=>showProfile(!profile)}><Phone size={15}/>{profile?'Hủy':'Để lại số điện thoại'}</button>
    </div>
    <form className="liveInput" onSubmit={e=>{e.preventDefault();send(text)}}>
     <input ref={input} aria-label="Nội dung tin nhắn" placeholder="Nhập câu hỏi của bạn…" maxLength={1200} value={text} disabled={busy} onChange={e=>setText(e.target.value)}/>
     <button aria-label="Gửi tin nhắn" disabled={!text.trim()||busy}><SendHorizontal size={21}/></button>
    </form></>}
 </aside>
}
