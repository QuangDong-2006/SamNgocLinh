import type {FastifyInstance,preHandlerHookHandler} from 'fastify'
import multipart from '@fastify/multipart'
import {randomUUID} from 'node:crypto'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import {fail} from './core'

const dir = path.resolve('uploads')
export async function registerMedia(app: FastifyInstance, requireAdmin:preHandlerHookHandler) {
  await app.register(multipart, {limits:{fileSize: 8*1024*1024,files:1,fields:2}})
  app.post('/api/v1/admin/upload',{preHandler:requireAdmin},async req=>{
    const file=await req.file()
    if(!file || file.fieldname!=='file')fail(400,'Hãy chọn một ảnh.')
    const data=await file.toBuffer()
    const image=sharp(data,{limitInputPixels:32000000,failOn:'warning'})
    const info=await image.metadata().catch(()=>null)
    if(!info||!['jpeg','png','webp','avif','heif'].includes(info.format))fail(400,'Chọn ảnh JPG, PNG, WebP hoặc AVIF hợp lệ.')
    const body=await image.rotate().resize(1800,1800,{fit:'inside',withoutEnlargement:true}).webp({quality:88}).toBuffer()
    const name=randomUUID()+'.webp'
    if(process.env.BLOB_READ_WRITE_TOKEN){
      const {put}=await import('@vercel/blob')
      const {url}=await put('images/'+name,body,{access:'public',contentType:'image/webp'})
      return {url}
    }
    if(process.env.AWS_S3_BUCKET && process.env.CDN_ORIGIN) {
      const {S3Client,PutObjectCommand}=await import('@aws-sdk/client-s3')
      const Key='images/'+name
      await new S3Client({}).send(new PutObjectCommand({Bucket:process.env.AWS_S3_BUCKET,Key,ContentType:'image/webp',Body:body}))
      return {url:new URL(Key, process.env.CDN_ORIGIN).href}
    }
    if(process.env.RENDER)fail(503,'Cần cấu hình bộ lưu trữ ảnh trước khi tải lên.')
    await mkdir(dir,{recursive:true})
    await writeFile(path.join(dir,name),body,{flag:'wx'})
    return {url:'/api/v1/media/'+name}
  })
  app.get<{Params:{name:string}}>('/api/v1/media/:name',async (req,reply)=>{
    const {name}=req.params
    if(!/^[0-9a-f-]{36}\.webp$/.test(name))fail(404,'Không có ảnh.')
    const buf=await readFile(path.join(dir,name)).catch(()=>null)
    if(!buf)fail(404,'Không có ảnh.')
    return reply.type('image/webp').header('Cache-Control','public, max-age=31536000, immutable').send(buf)
  })
}
