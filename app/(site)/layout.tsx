import {site} from '@/lib/site'
import Shell from '@/components/Shell'
import './public.css'
import './reading.css'
export default async function Layout({children}:{children:React.ReactNode}) {
 const {settings,aiEnabled}=await site()
 return <Shell settings={settings} aiEnabled={aiEnabled}>{children}</Shell>
}
