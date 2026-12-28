import './fonts.css'
import './globals.css'
import type {Metadata} from 'next'
import {origin} from '@/lib/site'
export const metadata:Metadata={
  metadataBase:new URL(origin),
  title:{template:'%s · Sâm Ngọc Linh',default:'Sâm Ngọc Linh – Tinh hoa đại ngàn'},
  description:'Khám phá sâm Ngọc Linh qua mô hình 3D, hành trình dưới tán rừng và những nghiên cứu về Panax vietnamensis.',
  openGraph:{images:['/images/hero.webp'],locale:'vi_VN',type:'website'}
}
export default function Root({children}:{children:React.ReactNode}){
  return <html lang="vi"><body>{children}</body></html>
}
