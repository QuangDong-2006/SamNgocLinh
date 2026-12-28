import {site} from '@/lib/site'
import {Articles,TextTitle} from '@/components/Editorial'
export const metadata={title:'Kiến thức về sâm Ngọc Linh'}
export default async function Page(){
 return <main className="contained innerPage">
  <TextTitle eye="Kiến thức" title="Sổ tay thực vật" body="Những câu chuyện về cây sâm, từ nơi sinh trưởng đến các nghiên cứu trong phòng thí nghiệm."/>
  <Articles items={(await site()).articles}/>
 </main>
}
