import {ingredients} from '@/prisma/content'
import {ArrowUpRight} from 'lucide-react'
import {TextTitle} from '@/components/Editorial'
export const metadata={title:'Thành phần và giá trị dinh dưỡng'}
export default function Page(){return <main className="contained innerPage"><TextTitle eye="Thành phần" title="Điều gì nằm trong thân rễ?" body="Tìm hiểu các nhóm chất được nghiên cứu và đọc rõ giới hạn của từng loại bằng chứng."/><div className="ingredientGrid">{ingredients.map(item=><article className="ingredientCard" key={item.name}><small>{item.level}</small><h2>{item.name}</h2><b>{item.group}</b><p>{item.body}</p><a className="sourceNote" href={item.source} target="_blank" rel="noreferrer">Xem nguồn <ArrowUpRight size={16}/></a></article>)}</div><div className="notice">Thông tin này nhằm mục đích giáo dục. Thành phần trong một sản phẩm thật cần được xác định bằng phiếu kiểm nghiệm và hồ sơ công bố. Không dùng nội dung này để tự chẩn đoán, điều trị hoặc thay thế thuốc.</div></main>}
