import {botany,cells,mice} from '@/prisma/content'
import {TextTitle} from '@/components/Editorial'
import {Share,Talk} from '@/components/Actions'
import {ArrowUpRight} from 'lucide-react'
export const metadata={title:'Công dụng và bằng chứng khoa học',description:'Phân biệt kinh nghiệm dân gian, hoạt chất trong sâm và kết quả nghiên cứu trong phòng thí nghiệm.'}
const entries=[
 ['Y học dân gian','Bồi bổ cơ thể','Theo kinh nghiệm dân gian, sâm được dùng để bồi bổ khi mệt mỏi. Tập quán sử dụng là một gợi ý để nghiên cứu, chưa đủ để dự đoán hiệu quả cho từng người.','Ghi nhận trong nghiên cứu của Jeong và cộng sự',cells],
 ['Phân tích dược liệu','Hoạt chất trong thân rễ','Saponin là một nhóm hợp chất tự nhiên. Nhóm nghiên cứu của Viện Dược liệu đã phân tích các chất như majonoside R2, ginsenoside Rg1 và Rb1 trong thân rễ. Hàm lượng của một chất riêng lẻ chưa cho biết hiệu quả khi sử dụng.','Đọc báo cáo của Viện Dược liệu',botany],
 ['Nghiên cứu trên tế bào','Phản ứng viêm','Trong một thí nghiệm trên tế bào miễn dịch của chuột, majonoside R2 và một số chất chuyển hóa làm giảm một số tín hiệu viêm. Kết quả này chỉ mô tả phản ứng trong điều kiện thí nghiệm.','Nghiên cứu về tế bào miễn dịch · PubMed',cells],
 ['Nghiên cứu trên động vật','Khả năng chịu đựng','Chuột được dùng chiết xuất sâm có sức chịu đựng tốt hơn trong thử nghiệm bơi nước lạnh. Nghiên cứu này chưa chứng minh tác dụng giảm mệt mỏi ở người.','Journal of Ginseng Research · PubMed',mice]
]
export default function Page(){
 return <main className="contained innerPage">
 <TextTitle eye="Công dụng" title="Từ kinh nghiệm đến bằng chứng" body="Một kết quả thu được trên tế bào có ý nghĩa gì với người dùng? Hãy xem đối tượng và giới hạn của từng nghiên cứu."/>
 <div className="scienceText"><div><img src="/images/root.webp" alt="Thân rễ sâm minh họa"/><p>Thông tin chỉ nhằm mục đích tham khảo. Nếu đang điều trị hoặc dùng thuốc, hãy trao đổi với bác sĩ hay dược sĩ trước khi sử dụng.</p></div>
 <section>{entries.map(([type,title,body,label,url])=><div key={title}><small>{type}</small><h2>{title}</h2><p>{body}</p><a className="sourceNote" target="_blank" rel="noreferrer" href={url}>{label}<ArrowUpRight size={16}/></a></div>)}
 <div className="actionRow"><Talk label="Hỏi trợ lý" text="Sâm Ngọc Linh có tác dụng gì?"/><Share/></div></section></div>
 </main>
}
