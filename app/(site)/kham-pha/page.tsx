import {site} from '@/lib/site'
import PlantExperience from '@/components/PlantExperience'
export const metadata={title:'Khám phá cây sâm 3D'}
export default async function Page(){return <PlantExperience parts={(await site()).parts}/>}
