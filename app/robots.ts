import {origin} from '@/lib/site'
export default function robots(){return {rules:{userAgent:'*',allow:'/',disallow:['/quan-tri','/api/']},sitemap:origin+'/sitemap.xml'}}
