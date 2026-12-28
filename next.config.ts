import type { NextConfig } from 'next'
const config:NextConfig={
  devIndicators:false,
  poweredByHeader:false,
  outputFileTracingRoot:process.cwd(),
  experimental:{cpus:3},
  async rewrites(){return [{source:'/api/v1/:slug*',destination:(process.env.API_ORIGIN||'http://127.0.0.1:4000')+'/api/v1/:slug*'}]}
}
export default config
