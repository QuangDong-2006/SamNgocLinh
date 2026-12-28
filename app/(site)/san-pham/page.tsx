import {site} from '@/lib/site'
import Link from 'next/link'
import {Products,TextTitle} from '@/components/Editorial'
import {Talk} from '@/components/Actions'
import {sampleProducts} from '@/prisma/content'
export const metadata={title:'Sản phẩm',description:'Tham khảo các dạng sâm Ngọc Linh tươi và khô, hỏi về nguồn gốc và kết nối tư vấn.'}
export default async function Page({searchParams}:{searchParams:Promise<{nhom?:string}>}){
  const {products,categories}=await site()
  const samples=sampleProducts.map((p,i)=>({id:'sample-'+i,name:p.name,slug:p.slug,description:p.description,price:p.price,image:p.image,categoryId:'sample',published:true,demo:true}))
  const {nhom}=await searchParams
  const group=categories.find(c=>c.id===nhom)
  return <main className="contained innerPage">
   <TextTitle eye="Danh mục" title="Sản phẩm" body="Tìm hiểu đặc điểm của từng dạng sâm. Chuyên viên có thể hỗ trợ bạn kiểm tra nguồn gốc, quy cách và giá bán."/>
   <div className="filters"><Link href="/san-pham" aria-current={!group}>Tất cả</Link>{categories.map(c=><Link aria-current={group?.id===c.id} key={c.id} href={'/san-pham?nhom='+encodeURIComponent(c.id)}>{c.name}</Link>)}</div>
   <Products items={[...products.filter(p=>!group||p.categoryId===group.id),...(group?[]:samples)]}/>
   <div className="assist"><span>Bạn muốn so sánh các dạng sâm?</span><Talk text="Sâm tươi và sâm khô khác nhau thế nào?" label="Hỏi trợ lý"/></div>
  </main>
}
