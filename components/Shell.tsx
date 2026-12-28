'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useEffect,useState} from 'react'
import {Headphones,Menu,X,ArrowUpRight,ArrowUp} from 'lucide-react'
import {ask,track} from '@/lib/visitor'
import type {Settings} from '@/lib/types'
import Mark from './Mark'
import Chat from './Chat'

const nav=[['Trang chủ','/'],['Khám phá 3D','/kham-pha'],['Công dụng','/cong-dung'],['Thành phần','/thanh-phan'],['Sản phẩm','/san-pham'],['Kiến thức','/kien-thuc']]
export default function Shell({settings,aiEnabled,children}:{settings:Settings;aiEnabled:boolean;children:React.ReactNode}){
 const path=usePathname()
 const [scroll,setScroll]=useState(false),[open,setOpen]=useState(false)
 useEffect(()=>{
   function update(){setScroll(window.scrollY>36)}
   function esc(e:KeyboardEvent){if(e.key==='Escape')setOpen(false)}
   update();window.addEventListener('scroll',update);window.addEventListener('keydown',esc)
   if(!sessionStorage.getItem('visited')){track('visit');sessionStorage.setItem('visited','yes')}
   return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('keydown',esc)}
 },[])
 useEffect(()=>{setOpen(false);if(path==='/kham-pha')track('explore')},[path])
 const brand=<Link className="identity" href="/" onClick={()=>setOpen(false)}>{settings.logo?<img alt="" src={settings.logo}/>:<Mark/>}<span>{settings.brand}</span></Link>
 return <>
 <header className={'topbar '+(path==='/'?'homebar ':'')+((path==='/'&&!scroll&&!open)?'clear':'solid')}>
   <div className="mainbar">{brand}
   <nav aria-label="Điều hướng chính" className={open?'menu-visible':''}>
     {nav.map(([label,href])=><Link key={href} href={href} onClick={()=>setOpen(false)} aria-current={(href==='/'?path==='/':path.startsWith(href))?'page':undefined}>{label}</Link>)}
     <Link className="mobile-contact" href="/lien-he">Liên hệ</Link>
   </nav>
   <div className="topActions"><button className="consultNav" onClick={()=>{setOpen(false);ask()}}><Headphones size={19} strokeWidth={1.7}/>Tư vấn ngay</button>
   <button className="burger" aria-label={open?'Đóng menu':'Mở menu'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
   </div>
 </header>
 {children}
 <footer className="foot"><div className="contained">
    <div className="footrow">{brand}<div className="footlinks">{nav.slice(1).map(([name,url])=><Link key={url} href={url}>{name}</Link>)}<Link href="/lien-he">Liên hệ</Link></div>
    <button className="round up" aria-label="Lên đầu trang" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}><ArrowUp size={18}/></button></div>
    <div className="footrow smallprint"><span>© {new Date().getFullYear()} {settings.brand} · Hình ảnh và mô hình dùng để minh họa.</span>
    <Link href="/chinh-sach">Quyền riêng tư</Link><Link href="/quan-tri">Khu vực nhân viên <ArrowUpRight size={14}/></Link></div>
 </div></footer>
 <Chat settings={settings} aiEnabled={aiEnabled}/>
 </>
}
