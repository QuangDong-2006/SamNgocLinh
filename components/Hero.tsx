'use client'
import {useState,useEffect} from 'react'
import Link from 'next/link'
import {Box,ArrowRight,ArrowLeft,ChevronDown,Plus,X,ArrowUpRight,Mouse} from 'lucide-react'
import type {Part} from '@/lib/types'
const slides=[
 {image:'hero',eyebrow:'Tinh hoa đại ngàn Việt Nam',heading:'Sâm',accent:'Ngọc Linh',body:'Khám phá cấu tạo, môi trường sống và giá trị dược liệu của loài sâm quý đặc hữu Việt Nam.',href:'#nguon-goc',cta:'Tìm hiểu thêm'},
 {image:'forest',eyebrow:'Nơi cây sâm sinh trưởng',heading:'Dưới tán',accent:'rừng già',body:'Ở độ cao gần 2.000 mét, tầng lá rừng giữ hơi ẩm và che nắng cho những cây sâm bé nhỏ.',href:'/kien-thuc/nguon-goc-sam-ngoc-linh',cta:'Đọc câu chuyện'},
 {image:'root',eyebrow:'Hình thái thực vật',heading:'Bên dưới',accent:'tầng mùn',body:'Lần theo những đốt thân rễ và vết sẹo của mùa trước để hiểu cách cây sâm lớn lên qua từng năm.',href:'/kien-thuc/cau-tao-cay-sam',cta:'Xem cấu tạo'}
]
export default function Hero({parts}:{parts:Part[]}) {
 const [page,setPage]=useState(0),[selected,select]=useState('')
 const item=slides[page]
 function change(n:number){select('');setPage((page+n+slides.length)%slides.length)}
 useEffect(()=>{function esc(e:KeyboardEvent){if(e.key==='Escape')select('')} window.addEventListener('keydown',esc);return ()=>window.removeEventListener('keydown',esc)},[])
 return <section className={'hero hero-'+item.image} aria-label="Câu chuyện cây sâm">
  <div className="heroPhoto" key={item.image}>
    <img className="bg-photo" fetchPriority="high" alt="" src={'/images/'+item.image+'.webp'}/>
    {page===0&&['fruit','leaf'].map(id=>{
      const part=parts.find(p=>p.id===id)
      if(!part)return null
      return <div key={id} className={'botPoint point-'+id+(selected===id?' chosen':'')}>
       <button aria-expanded={selected===id} onClick={()=>select(selected===id?'':id)} aria-label={'Tìm hiểu '+part.name}><span>{selected===id?<X size={16}/>:<Plus size={17}/>}</span><b>{id==='fruit'?'Quả sâm':'Lá kép'}</b></button>
       {selected===id&&<div className="botNote"><strong>{part.name}</strong><p>{part.description}</p><Link href="/kham-pha">Xem mô hình 3D <ArrowUpRight size={15}/></Link></div>}
      </div>
    })}
  </div>
  <div className="heroCore contained">
   <div className="heroText" key={item.heading} aria-live="polite">
    <div className="eyebrow"><span className="sprig"/>{item.eyebrow}</div>
    <h1>{item.heading} <em>{item.accent}</em></h1>
    <p>{item.body}</p>
    <div className="heroBtns">
     <Link className="pill gold" href="/kham-pha"><Box size={22} strokeWidth={1.6}/>Khám phá 3D</Link>
     <Link className="pill storyPill" href="/lich-su">Câu chuyện <ArrowRight size={18}/></Link>
     <Link className="subtleLink" href={item.href}>{item.cta}<ArrowRight size={18}/></Link>
    </div>
   </div>
   <div className="controls">
    <button className="round" aria-label="Ảnh trước" onClick={()=>change(-1)}><ArrowLeft size={18}/></button>
    <button className="round" aria-label="Ảnh tiếp theo" onClick={()=>change(1)}><ArrowRight size={18}/></button>
    <span>0{page+1}</span><div className="progressLine"><i style={{width:((page+1)/3)*100+'%'}}/></div><span>03</span>
   </div>
   <a className="readDown" href="#nguon-goc"><Mouse size={20} strokeWidth={1.5}/>Cuộn để khám phá<ChevronDown size={14}/></a>
  </div>
 </section>
}
