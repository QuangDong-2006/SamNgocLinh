import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import StaffApp from '../../components/staff/StaffApp'
import '../../components/staff/staff.css'

export const metadata: Metadata = {
  title: 'Không gian làm việc',
  robots: { index: false, follow: false },
}

export default async function StaffPage() {
  const hasSession = (await cookies()).has('snl_staff')
  return <StaffApp hasSession={hasSession} />
}
