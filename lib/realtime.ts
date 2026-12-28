export function subscribe(role:'guest'|'staff',refresh:()=>void,status?:(online:boolean)=>void) {
  let stopped=false, socket:WebSocket|undefined, retry:ReturnType<typeof setTimeout>|undefined
  const controller=new AbortController()
  function reconnect(){
    if(stopped)return
    status?.(false)
    retry=setTimeout(connect,6000)
  }
  async function connect(){
    try{
      const response=await fetch('/api/v1/socket-ticket',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role}),signal:controller.signal})
      if(!response.ok)return reconnect()
      const {ticket}=await response.json()
      if(stopped)return
      const url=process.env.NEXT_PUBLIC_WS_URL||'ws://'+location.hostname+':4000/ws'
      const ws=socket=new WebSocket(url+'?ticket=1')
      ws.onopen=()=>ws.send(ticket)
      ws.onmessage=()=>{if(!stopped){status?.(true);refresh()}}
      ws.onclose=reconnect
    }catch{reconnect()}
  }
  void connect()
  return ()=>{stopped=true;controller.abort();clearTimeout(retry);socket?.close()}
}
