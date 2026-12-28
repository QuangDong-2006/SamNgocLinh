import {site,origin} from '@/lib/site'
import {notFound} from 'next/navigation'
import Link from 'next/link'
import {Talk,Share} from '@/components/Actions'
import {Price,Flag} from '@/components/Editorial'
import {sampleProducts} from '@/prisma/content'
type Route={params:Promise<{slug:string}>}
async function load({params}:Route){
 const {slug}=await params
 const p=(await site()).products.find(p=>p.slug===slug) ?? (()=>{const s=sampleProducts.find(p=>p.slug===slug); return s&&{...s,id:'sample-'+s.slug,categoryId:'sample',published:true,demo:true}})()
 if(!p)notFound()
 return p
}
export async function generateMetadata(props:Route) {
 const p=await load(props)
 return {title:p.name,description:p.description.slice(0,160),robots:p.demo?{index:false}:undefined,openGraph:{title:p.name,images:[p.image||'/images/root.webp']}}
}
export default async function Page(props:Route){
 const p=await load(props)
 const sampleDetails=sampleProducts.find(item=>item.slug===p.slug)?.details
 const schema={'@context':'https://schema.org','@type':'Product',name:p.name,image:new URL(p.image||'/images/root.webp',origin).href,description:p.description,offers:p.price?{'@type':'Offer',price:p.price,priceCurrency:'VND'}:undefined}
 return <main className="contained innerPage">
  {!p.demo&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>}
  <Link href="/san-pham" className="bread">← Tất cả sản phẩm</Link>
  <div className="productInfo">
   <img src={p.image||'/images/root.webp'} alt={p.name}/>
   <div><Flag>{p.demo?'Sản phẩm minh họa':'Sản phẩm'}</Flag><h1 className="productTitle">{p.name}</h1>
    <p>{p.description}</p>
    {sampleDetails&&<p className="productDetails"><strong>Thông tin chi tiết</strong><br/>{sampleDetails}</p>}
    <strong><Price item={p}/></strong>
    {p.demo&&<small>Thông tin mẫu để trải nghiệm tư vấn. Sản phẩm chưa mở bán.</small>}
    <div className="actionRow"><Talk label="Hỏi về sản phẩm" text={'Tôi muốn tìm hiểu thêm về '+p.name}/><Share productId={p.id}/></div>
   </div>
  </div>
 </main>
}
