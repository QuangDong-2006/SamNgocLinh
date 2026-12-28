import type {Article,Product} from '@/lib/types'
import {ArrowUpRight,ArrowRight} from 'lucide-react'
import Link from 'next/link'
export function Price({item}:{item:Product}){
 return <>{item.price!=null?new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND'}).format(item.price):'Liên hệ tư vấn'}</>
}
export function Flag({children}:{children:React.ReactNode}){return <div className="eyebrow"><span className="sprig"/>{children}</div>}
export function More({href,children}:{href:string,children:React.ReactNode}){return <Link className="subtleLink" href={href}>{children}<ArrowRight size={18}/></Link>}
export function Products({items}:{items:Product[]}) {
 return <div className="pairings">{items.map(p=><Link className="pair" key={p.id} href={'/san-pham/'+p.slug}>
 <div className="clip"><img loading="lazy" alt={p.name} src={p.image||'/images/root.webp'}/>{p.demo&&<small>Minh họa</small>}</div>
 <div className="pairTitle"><div><h3>{p.name}</h3><span><Price item={p}/></span></div><span className="round"><ArrowUpRight size={20}/></span></div></Link>)}
 {!items.length&&<p>Danh mục đang được cập nhật.</p>}</div>
}
export function Articles({items}:{items:Article[]}){
 return <div className="readGrid">{items.map(p=><Link key={p.id} className="pair" href={'/kien-thuc/'+p.slug}>
  <div className="clip"><img loading="lazy" alt="" src={p.image||'/images/forest.webp'}/></div>
  <h3>{p.title}<ArrowUpRight size={21}/></h3><p>{p.summary}</p>
 </Link>)}{!items.length&&<p>Các bài viết đang được cập nhật.</p>}</div>
}
export function TextTitle({eye,title,body}:{eye:string,title:string,body:string}){
 return <div className="introHead"><Flag>{eye}</Flag><h1>{title}</h1><p>{body}</p></div>
}
