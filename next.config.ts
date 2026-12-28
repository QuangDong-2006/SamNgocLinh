import type { NextConfig } from 'next'
const api=new URL(process.env.API_ORIGIN||'http://127.0.0.1:4000')
if(process.env.VERCEL && (api.protocol!=='https:' || !process.env.WEB_ORIGIN?.startsWith('https://'))) {
  throw new Error('Set API_ORIGIN and WEB_ORIGIN to the public HTTPS origins before deploying')
}
const config:NextConfig={
  env:{NEXT_PUBLIC_WS_URL:process.env.NEXT_PUBLIC_WS_URL || (api.protocol==='https:'?'wss://'+api.host+'/ws':'')},
  devIndicators:false,
  poweredByHeader:false,
  outputFileTracingRoot:process.cwd(),
  experimental:{cpus:3},
  async rewrites(){return [{source:'/api/v1/:slug*',destination:api.origin+'/api/v1/:slug*'}]}
}
export default config
