import { useEffect } from 'react'
import { ArrowRight, Box, ChartNoAxesColumn, Bot, Handshake, MessagesSquare, MousePointerClick, RefreshCw, TrendingUp, UserRoundCheck, UsersRound } from 'lucide-react'
import { Alert, Busy, Empty, Mountains } from './Elements'
import { formatNumber, useResource, type Chat, type Stats, type User } from './data'

export function Dashboard({ user, chats }: {user: User, chats: Chat[]}) {
  const { value: stats, error, refresh } = useResource<Stats>('/admin/stats')
  useEffect(()=>{
    const timer = setInterval(refresh, 30000)
    return () => clearInterval(timer)
  }, [refresh])
  const waiting = chats.filter(c=>c.status==='WAITING').length
  const active = chats.filter(c=>c.status==='ACTIVE').length
  const metrics = [
    ['Lượt truy cập',MousePointerClick, stats?.visits],
    ['Tương tác 3D',Box, stats?.explores],
    ['Hội thoại',MessagesSquare, stats?.chats],
    ['Khách muốn mua',TrendingUp, stats?.hot],
    ['Lượt chuyển tư vấn',Handshake, stats?.handedOff],
    ['Đã tiếp nhận',UsersRound, stats?.accepted],
    ['Tỷ lệ tiếp nhận',UserRoundCheck, stats?.handedOff ? Math.round(100 * stats.accepted / stats.handedOff)+'%' : '—'],
    ['Lượt gọi API AI',Bot, stats?.aiCalls],
  ] as const
  const maxCount = Math.max(1, ...(stats?.topProducts || []).map(product=>product.count))
  return <div className="st-dashboard">
    <section className="st-banner">
      <Mountains/>
      <div>
        <h2>Xin chào, {user.name}</h2>
        <p>{waiting ? waiting+' khách đang chờ tư vấn.' : 'Hiện chưa có khách nào trong hàng chờ.'} {active ? active+' cuộc tư vấn đang diễn ra.' : ''}</p>
        <a href="#chat" className="st-cream">Mở hộp thư <ArrowRight size={17}/></a>
      </div>
    </section>
    <div className="st-row st-section-head">
      <h2>Hoạt động website</h2>
      <button className="st-link" onClick={refresh}><RefreshCw size={15}/>Cập nhật</button>
    </div>
    {error && <Alert>{error}</Alert>}
    {!stats && !error ? <Busy/> : stats && <>
      <div className="st-metrics">
        {metrics.map(([label,Icon,value]) => <article key={label}>
          <span><Icon size={17}/>{label}</span>
          <strong>{typeof value==='number' ? formatNumber(value) : value}</strong>
        </article>)}
      </div>
      <div className="st-dashboard-bottom">
        <section className="st-card">
          <div className="st-row"><h3>Sản phẩm được quan tâm</h3><ChartNoAxesColumn size={19}/></div>
          {stats.topProducts.length ? stats.topProducts.map(({name,count},i)=><div className="st-bar" key={name+i}>
            <div className="st-row"><span>{name}</span><b>{formatNumber(count)} lượt</b></div>
            <span><i style={{width: (100*count/maxCount)+'%'}}/></span>
          </div>) : <Empty>Chưa có lượt xem sản phẩm.</Empty>}
        </section>
        <section className="st-card">
          <h3>Quản lý nhanh</h3>
          {[
            ['products','Cập nhật sản phẩm'],['articles','Biên tập bài viết'],['knowledge','Quản lý kiến thức AI'],['settings','Thông tin thương hiệu'],
          ].map(([href,label])=><a key={href} href={'#'+href} className="st-row st-quick">{label}<ArrowRight size={17}/></a>)}
        </section>
      </div>
    </>}
  </div>
}
