'use client'
import {ask,track} from '@/lib/visitor'
import {useState,useEffect} from 'react'
import {Headphones,Share2,Check,MessageCircle} from 'lucide-react'
export function Talk({text='',label='Tư vấn ngay',human=false}:{text?:string,label?:string,human?:boolean}){
 return <button className="pill green" onClick={()=>ask(text,human)}>{human?<Headphones size={19}/>:<MessageCircle size={19}/>}{label}</button>
}
export function Share({productId}:{productId?:string}){
 const [done,setDone]=useState(false)
 useEffect(()=>{if(productId)track('product',productId)},[productId])
 async function share(){
   try{
    if(navigator.share){await navigator.share({title:document.title,url:location.href});return}
    await navigator.clipboard.writeText(location.href);setDone(true);setTimeout(()=>setDone(false),2500)
   } catch(e){if((e as Error).name!=='AbortError')window.prompt('Sao chép liên kết',location.href)}
 }
 return <button className="subtleLink shareIt" onClick={share}>{done?<Check size={17}/>:<Share2 size={17}/>}{done?'Đã sao chép':'Chia sẻ'}</button>
}
