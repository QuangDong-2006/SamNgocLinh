export async function chatApi(path:string,data?:object) {
  const res=await fetch('/api/v1/chat'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'})
  const json=await res.json()
  if(!res.ok)throw Error(json.error||'Chưa gửi được tin nhắn.')
  return json
}
export function track(type:'visit'|'product'|'explore',productId?:string) {
  void fetch('/api/v1/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,productId}),keepalive:true}).catch(()=>{})
}
export function ask(text='',human=false) {
  window.dispatchEvent(new CustomEvent('ask-ginseng',{detail:{text,human}}))
}
