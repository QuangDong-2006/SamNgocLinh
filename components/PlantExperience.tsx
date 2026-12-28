'use client'
import dynamic from 'next/dynamic'
import type {Part} from '@/lib/types'
import {ask} from '@/lib/visitor'
const Explorer=dynamic(()=>import('./explorer/Explorer'),{ssr:false,loading:()=> <div className="waitingPlant"><img src="/model/panax.webp" alt="Mô hình cây sâm Ngọc Linh"/>Đang mở mô hình 3D…</div>})
export default function PlantExperience({parts}:{parts:Part[]}) {
 return <main><Explorer parts={parts} onAsk={question=>ask(question)}/></main>
}
