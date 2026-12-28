import Link from 'next/link'
import {Box,ArrowUpRight} from 'lucide-react'
import {site} from '@/lib/site'
import {botany} from '@/prisma/content'
import Hero from '@/components/Hero'
import {Products,Articles,Flag,More} from '@/components/Editorial'
import {Share} from '@/components/Actions'
export default async function Page(){
 const data=await site()
 const origin=data.articles.find(a=>a.slug==='nguon-goc-sam-ngoc-linh')
 return <main className="showcase">
  <Hero parts={data.parts}/>
  <section className="contained chapter introBlock" id="nguon-goc">
    <div className="scenery"><img loading="lazy" src="/images/forest.webp" alt="Minh họa những lớp rừng dưới nắng sớm trên núi Ngọc Linh"/></div>
    <div><Flag>Nguồn gốc</Flag><h2>Dưới tán rừng <em>Ngọc Linh</em></h2>
    <p>Ở miền Trung Việt Nam, dưới tán rừng ẩm mát của khối núi Ngọc Linh, một vòng lá nhỏ xòe ra sát mặt đất. Đó là sâm Ngọc Linh, tên khoa học <i>Panax vietnamensis</i>.</p>
    <p>Lớp mùn sâu giữ ẩm cho thân rễ qua những tháng thân và lá lụi đi. Khi mùa mới tới, một chồi non lại vươn lên.</p>
    <div className="detailFacts"><span><b>1.800–2.000 m</b>Độ cao thường gặp</span><span><b>Tháng 4–6</b>Mùa hoa</span></div>
    {origin?<More href={'/kien-thuc/'+origin.slug}>Đọc câu chuyện</More>:<a className="subtleLink" href={botany}>Nguồn tham khảo <ArrowUpRight size={16}/></a>}</div>
  </section>
  <section className="specimen"><div className="contained chapter introBlock">
    <div><Flag>Khám phá 3D</Flag><h2>Từ tán lá đến <em>thân rễ</em></h2>
    <p>Xoay cây để quan sát các lá chét, xem hoa chuyển thành quả, rồi mở lớp đất để phân biệt thân rễ với rễ củ.</p>
    <Link className="pill green" href="/kham-pha"><Box size={20}/>Mở mô hình 3D</Link></div>
    <Link className="specArt" href="/kham-pha"><img loading="lazy" src="/model/panax.webp" alt="Xem toàn cây sâm Ngọc Linh trong không gian 3D"/></Link>
  </div></section>
  <section className="scienceBanner"><div className="contained chapter"><Flag>Công dụng</Flag><h2>Sâm Ngọc Linh qua <em>nghiên cứu</em></h2>
   <p>Từ kinh nghiệm bồi bổ trong dân gian đến nghiên cứu về saponin, mỗi kết quả cho ta biết điều gì và còn những giới hạn nào?</p>
   <More href="/cong-dung">Xem bằng chứng khoa học</More>
  </div></section>
  <section className="contained chapter"><Flag>Câu chuyện</Flag><div className="topic"><h2>Hành trình hơn <em>50 năm</em></h2><More href="/lich-su">Đọc lịch sử phát hiện</More></div></section>
  <section className="contained chapter"><Flag>Sản phẩm</Flag><div className="topic"><h2>Các dạng sâm</h2><More href="/san-pham">Xem tất cả</More></div><Products items={data.products.slice(0,2)}/></section>
  <section className="contained chapter withLine"><Flag>Kiến thức</Flag><div className="topic"><h2>Sổ tay thực vật</h2><More href="/kien-thuc">Tất cả bài viết</More></div><Articles items={data.articles.slice(0,3)}/><Share/></section>
 </main>
}
