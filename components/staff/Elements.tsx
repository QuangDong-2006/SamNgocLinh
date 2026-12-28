import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Check, ChevronLeft, CircleAlert, Inbox, LoaderCircle, X } from 'lucide-react'

export function Mark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 50 50" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M25 46V29M25 30C13 21 24 7 25 3c2 5 11 18 0 27ZM24 35C10 36 6 25 3 15c12 2 22 7 21 20ZM26 35c14 1 18-10 21-20-12 2-22 7-21 20Z"/>
      <path d="M25 33V14m-14 9 13 12m15-12L26 35M7 37c7 5 13 5 18 3 6 2 11 2 18-3" />
    </svg>
  )
}

export function Brand() {
  return <a href="/" className="st-brand" aria-label="Về trang chủ Sâm Ngọc Linh"><Mark/><strong>Sâm Ngọc Linh</strong></a>
}

export function Mountains() {
  return <svg className="st-mountains" fill="none" viewBox="0 0 550 260" preserveAspectRatio="none" aria-hidden>
    <circle cx="399" cy="79" r="48" stroke="currentColor" opacity=".65"/>
    <circle cx="399" cy="79" r="54" stroke="currentColor" strokeDasharray="1 4" />
    {[0,1,2,3,4,5,6,7,8,9].map(n => (
      <path key={n} d="M-30 165 39 77l28 12L109 41l75 98 85-64 83 47 49-16 38 27 112-67" stroke="currentColor" opacity={.58-n*.045} transform={'translate(0 '+n*6+')'}/>
    ))}
    <path d="M0 101Q72 109 140 170Q221 225 289 159L367 100 427 117 503 66 551 85V270H0Z" fill="#0c3329"/>
    {Array.from({length:14}, (_,n) => <path key={n} d={'M0 '+(111+n*6)+'Q'+(88+n)+' '+(117+n*6)+' 140 '+(175+n*5)+'Q221 '+(231+n*4)+' 289 '+(167+n*7)+'L367 '+(106+n*9)+' 427 '+(123+n*10)+' 503 '+(72+n*9)+' 551 '+(91+n*6)} stroke="currentColor" opacity={.43-n*.022} />)}
  </svg>
}

export function BackLink() {
  return <a className="st-link" href="/"><ChevronLeft size={16}/> Trang chủ</a>
}

export function Empty({children}: {children:ReactNode}) {
  return <div className="st-empty"><Inbox size={28} strokeWidth={1.5}/><span>{children}</span></div>
}

export function Busy() {
  return <div className="st-empty" role="status"><LoaderCircle size={24} className="st-spin"/>Đang tải…</div>
}

export function Alert({children}: {children:ReactNode}) {
  return <div className="st-alert" role="alert"><CircleAlert size={17}/><span>{children}</span></div>
}

export function Avatar({name}: {name:string}) {
  const words = name.trim().split(/\s+/)
  return <span className="st-avatar" aria-hidden>{((words.length > 1 ? words[0][0] : '') + words[words.length-1][0]).toLocaleUpperCase('vi-VN')}</span>
}

export function Toast({text, clear}: {text:string, clear:()=>void}) {
  return <div role="status" className="st-toast"><Check size={18}/>{text}<button aria-label="Đóng thông báo" onClick={clear}><X size={18}/></button></div>
}

export function Sheet({title,close,children}: {title:string,close:()=>void,children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog className="st-sheet" aria-labelledby={id} ref={ref} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if (e.target === e.currentTarget) close()}}>
    <div className="st-dialog-content">
      <header><h2 id={id}>{title}</h2><button aria-label="Đóng" className="st-icon" type="button" onClick={close}><X size={20}/></button></header>
      {children}
    </div>
  </dialog>
}
