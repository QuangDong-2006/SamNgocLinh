import {site,origin} from '@/lib/site'
import {notFound} from 'next/navigation'
import Link from 'next/link'
import {Talk,Share} from '@/components/Actions'
import {ArrowUpRight} from 'lucide-react'
type Route={params:Promise<{slug:string}>}
async function load({params}:Route){
 const {slug}=await params
 const a=(await site()).articles.find(a=>a.slug===slug)
 if(!a)notFound()
 return a
}
export async function generateMetadata(props:Route){
 const a=await load(props)
 return {title:a.title,description:a.summary,openGraph:{title:a.title,description:a.summary,images:[a.image||'/images/forest.webp'],type:'article'}}
}
export default async function Page(props:Route){
 const a=await load(props)
 const schema={'@context':'https://schema.org','@type':'Article',headline:a.title,image:new URL(a.image||'/images/forest.webp',origin).href,description:a.summary}
 return <main className="contained innerPage">
   <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>
   <article className="articleBody">
   <Link href="/kien-thuc" className="bread">← Sổ tay thực vật</Link>
   <h1 className="copyTitle">{a.title}</h1>
   <p className="lede">{a.summary}</p><img src={a.image||'/images/forest.webp'} alt=""/>
   {a.content.split(/\n\s*\n/).map((line,i)=>{
     const src=line.match(/(?:^|\n)(https?:\/\/\S+)$/)
     return src?<a className="sourceNote" key={i} href={src[1]} target="_blank" rel="noopener noreferrer">{line.replace(src[0],'')||src[1].split('/')[2]} <ArrowUpRight size={16}/></a>:<p key={i}>{line}</p>
   })}
   <div className="actionRow"><Talk label="Hỏi trợ lý" text={'Cho tôi biết thêm về bài “'+a.title+'”'}/><Share/></div>
   </article>
 </main>
}
