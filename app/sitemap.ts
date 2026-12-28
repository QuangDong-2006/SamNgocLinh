import {site,origin} from '@/lib/site'
import type {MetadataRoute} from 'next'
export const dynamic='force-dynamic'
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const data=await site()
 return ['/','/kham-pha','/san-pham','/cong-dung','/thanh-phan','/lich-su','/kien-thuc','/lien-he',...data.articles.map(a=>'/kien-thuc/'+a.slug),...data.products.filter(p=>!p.demo).map(p=>'/san-pham/'+p.slug)].map(path=>({url:new URL(path,origin).href}))
}
