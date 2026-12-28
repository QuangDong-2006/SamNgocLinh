import {site} from '@/lib/site'
import {TextTitle} from '@/components/Editorial'
import {Talk} from '@/components/Actions'
export const metadata={title:'Liên hệ tư vấn'}
export default async function Page(){
 const {settings:s}=await site()
 return <main className="contained innerPage">
 <TextTitle eye={s.brand} title="Liên hệ tư vấn" body="Bắt đầu với một câu hỏi về cây sâm hoặc trao đổi trực tiếp với chuyên viên ngay trên trang."/>
 <div className="contacts">{s.phone&&<a href={'tel:'+s.phone}>Điện thoại · {s.phone}</a>}{s.email&&<a href={'mailto:'+s.email}>{s.email}</a>}{s.zalo&&<a href={s.zalo} target="_blank" rel="noreferrer">Nhắn qua Zalo ↗</a>}</div>
 <div className="actionRow"><Talk label="Gặp chuyên viên" human/><Talk label="Hỏi trợ lý"/></div>
 </main>
}
