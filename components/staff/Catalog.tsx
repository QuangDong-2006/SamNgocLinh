import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Check, ImagePlus, Image as ImageIcon, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react'
import { Alert, Avatar, Busy, Empty, Sheet } from './Elements'
import { api, errorMessage, formatDate, formatNumber, titles, useResource, type Collection, type User } from './data'
import type { Settings as SettingsData } from '@/lib/types'

type RecordData = {
  id:string
  name?:string; title?:string; question?:string; answer?:string; source?:string
  summary?:string; slug?:string; description?:string; content?:string; image?:string
  price?:number|null; categoryId?:string; demo?:boolean; published?:boolean
  email?:string; phone?:string; online?:boolean; role?:User['role']; updatedAt?:string
}
type CollectionProps = {
  kind:Collection; user:User; notify:(s:string)=>void; reloadUser:(user:User|null)=>void
}
const collectionLabels:{
  [key in Collection]:{ noun:string; subtitle:string; col:string }
} = {
  products:{noun:'sản phẩm',subtitle:'Quản lý thông tin, hình ảnh và giá niêm yết.',col:'Đơn giá'},
  categories:{noun:'danh mục',subtitle:'Sắp xếp sản phẩm theo nhóm để khách dễ tìm.',col:''},
  articles:{noun:'bài viết',subtitle:'Biên tập bài viết trước khi công bố trên website.',col:'Đường dẫn'},
  knowledge:{noun:'câu trả lời',subtitle:'Chỉ nội dung được duyệt mới dùng để hỗ trợ khách.',col:'Nguồn tham khảo'},
  parts:{noun:'chú thích',subtitle:'Giải thích đặc điểm từng bộ phận trên mô hình cây sâm.',col:'Vị trí'},
  users:{noun:'nhân viên',subtitle:'Quản lý tài khoản và quyền truy cập.',col:'Vai trò'},
  customers:{noun:'khách hàng',subtitle:'Thông tin liên hệ khách tự nguyện cung cấp khi tư vấn.',col:'Lần cập nhật'},
}
const partLabels: Record<string,string> = {leaf:'Lá',fruit:'Hoa và quả',stem:'Thân cây',rhizome:'Thân rễ',root:'Rễ củ'}
function getTitle(item:RecordData) {return item.name || item.title || item.question || 'Khách chưa đặt tên'}
function normalized(value:string) {
  return value.toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
}
function makeSlug(value:string) {
  return normalized(value).replace(/[^a-z0-9]+/g,'-').slice(0,120).replace(/^-+|-+$/g,'')
}
function usableImage(value:string) {
  return /^(?:https?:\/\/|\/(?!\/))/i.test(value)
}
function Picture({src}: {src?:string}) {
  const [failed,setFailed] = useState('')
  return <span className="st-picture">{src && src!==failed && usableImage(src)
    ? <img src={src} loading="lazy" referrerPolicy="no-referrer" alt="" onError={()=>setFailed(src)}/> : <ImageIcon size={19}/>}</span>
}

function ImageField({ initial='', logo=false, uploading }: {initial?:string,logo?:boolean,uploading:(state:boolean)=>void}) {
  const [value,setValue] = useState(initial)
  const [busy,setBusy] = useState(false)
  const [problem,setProblem] = useState('')
  async function upload(e:ChangeEvent<HTMLInputElement>) {
    const file=e.target.files?.[0]
    if (!file) return
    e.target.value=''
    if (file.size > 8*1024*1024) { setProblem('Ảnh vượt giới hạn 8 MB.');return }
    setBusy(true);uploading(true);setProblem('')
    try {
      const data=new FormData()
      data.append('file',file)
      const {url} = await api<{url:string}>('/admin/upload','POST',data)
      setValue(url)
    } catch(e) {setProblem(errorMessage(e))}
    finally {setBusy(false);uploading(false)}
  }
  return <div className="st-field">
    <span>{logo?'Logo thương hiệu':'Hình ảnh'}</span>
    <div className="st-upload">
      <Picture src={value}/>
      <label className="st-secondary"><Upload size={16}/>{busy?'Đang tải…':'Tải ảnh lên'}
        <input className="st-file" aria-label="Tải ảnh lên" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={upload} disabled={busy}/>
      </label>
      {value && <button className="st-link" type="button" disabled={busy} onClick={()=>setValue('')}>Gỡ ảnh</button>}
    </div>
    <input aria-label="Đường dẫn ảnh" placeholder="Hoặc dán đường dẫn ảnh" name={logo?'logo':'image'} value={value} onChange={e=>setValue(e.target.value)} maxLength={1000} readOnly={busy}/>
    <small>Hỗ trợ JPG, PNG, WebP hoặc AVIF tối đa 8 MB.</small>
    {problem&&<Alert>{problem}</Alert>}
  </div>
}

function PublicFields({kind,row,uploading}: {kind:'products'|'articles',row:RecordData,uploading:(s:boolean)=>void}) {
  const product = kind==='products'
  const [slug,setSlug] = useState(row.slug||'')
  const [manual,setManual] = useState(Boolean(row.slug))
  return <>
    <label className="st-field">{product?'Tên sản phẩm':'Tiêu đề'}
      <input name={product?'name':'title'} required maxLength={product?120:200} defaultValue={product?row.name:row.title}
        onChange={e=>{if (!manual) setSlug(makeSlug(e.target.value))}}/>
    </label>
    <label className="st-field">Đường dẫn
      <input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" title="Chữ thường không dấu, số và gạch nối" maxLength={120} value={slug}
        onChange={e=>{setManual(Boolean(e.target.value));setSlug(e.target.value)}}/>
    </label>
    {product ? <>
      <CategoryField initial={row.categoryId}/>
      <label className="st-field">Giá bán (đồng)<input type="number" min="0" step="1" max="999999999999" name="price" placeholder="Để trống để khách hỏi giá" defaultValue={row.price??''}/></label>
      <label className="st-field">Mô tả<textarea name="description" required rows={5} maxLength={2000} defaultValue={row.description}/></label>
    </> : <>
      <label className="st-field">Tóm tắt<textarea name="summary" required rows={3} maxLength={500} defaultValue={row.summary}/></label>
      <label className="st-field">Nội dung<textarea name="content" required rows={10} maxLength={10000} defaultValue={row.content}/><small>Xuống dòng hai lần để ngắt đoạn.</small></label>
    </>}
    <ImageField initial={row.image} uploading={uploading}/>
    {product && <label className="st-check"><input type="checkbox" name="demo" defaultChecked={row.demo??true}/>Sản phẩm minh họa</label>}
  </>
}

function CategoryField({initial}:{initial?:string}) {
  const {value,error} = useResource<RecordData[]>('/admin/categories')
  if (error) return <Alert>{error}</Alert>
  return <label className="st-field">Danh mục
    <select key={value?'ready':'loading'} name="categoryId" required defaultValue={initial||''}>
      <option disabled value="">{!value?'Đang tải…':value.length?'Chọn danh mục':'Hãy thêm danh mục trước khi tạo sản phẩm'}</option>
      {value?.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}
    </select>
  </label>
}

function Editor({row,kind,user,close,saved}: {
  row:RecordData; kind:Collection; user:User; close:()=>void; saved:()=>void
}) {
  const editing = Boolean(row.id)
  const [problem,setProblem] = useState('')
  const [uploading,setUploading] = useState(false)
  const [saving,setSaving] = useState(false)
  const publishable = ['articles','products','knowledge'].includes(kind)
  const busy = saving||uploading
  async function save(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const body: Record<string,string|boolean|number|null> = {}
    for (const [k,v] of form) if(typeof v==='string') body[k]=k==='password'? v : v.trim()
    if (publishable) body.published=form.has('published')
    if (kind==='products') {
      body.demo=form.has('demo')
      body.price=body.price===''?null:Number(body.price)
    }
    if (kind==='users') {
      if (!body.password) delete body.password
      if (row.id===user.id) delete body.role
    }
    setSaving(true);setProblem('')
    try {
      await api('/admin/'+kind+(editing?'/'+row.id:''),editing?'PATCH':'POST',body)
      saved()
    } catch (e) {setProblem(errorMessage(e))}
    finally {setSaving(false)}
  }
  return <Sheet title={(editing?'Sửa ':'Thêm ')+collectionLabels[kind].noun} close={()=>{if(!busy)close()}}>
    <form className="st-form" onSubmit={save}>
      {(kind==='products'||kind==='articles') && <PublicFields kind={kind} row={row} uploading={setUploading}/>}
      {['users','customers','categories','parts'].includes(kind) && <label className="st-field">
        {kind==='users'||kind==='customers'?'Họ và tên':kind==='parts'?'Tên bộ phận':'Tên danh mục'}
        <input name="name" defaultValue={row.name} required={kind!=='customers'} maxLength={120}/>
      </label>}
      {kind==='users' && <>
        <label className="st-field">Email<input type="email" name="email" required defaultValue={row.email} maxLength={254}/></label>
        <label className="st-field">Vai trò<select name="role" disabled={row.id===user.id} defaultValue={row.role||'ADVISOR'}>
          <option value="ADVISOR">Chuyên viên</option>
          <option value="ADMIN">Quản trị viên</option>
        </select></label>
        <label className="st-field">{editing?'Mật khẩu mới':'Mật khẩu'}
          <input type="password" name="password" autoComplete="new-password" placeholder={editing?'Để trống để giữ mật khẩu cũ':'Ít nhất 10 ký tự'} minLength={10} maxLength={128} required={!editing}/>
        </label>
      </>}
      {kind==='customers' && <label className="st-field">Số điện thoại<input name="phone" type="tel" defaultValue={row.phone} required maxLength={20}/></label>}
      {kind==='parts' && <label className="st-field">Chú thích<textarea name="description" required rows={8} maxLength={2000} defaultValue={row.description}/></label>}
      {kind==='knowledge' && <>
        <label className="st-field">Câu hỏi<textarea name="question" required rows={3} maxLength={500} defaultValue={row.question}/></label>
        <label className="st-field">Câu trả lời<textarea name="answer" required rows={8} maxLength={2000} defaultValue={row.answer}/></label>
        <label className="st-field">Nguồn tham khảo<input name="source" type="url" placeholder="https://…" maxLength={1000} defaultValue={row.source}/></label>
      </>}
      {publishable && <label className="st-check"><input type="checkbox" name="published" defaultChecked={row.published}/>{kind==='knowledge'?'Phê duyệt cho AI sử dụng':'Hiển thị trên website'}</label>}
      {problem && <Alert>{problem}</Alert>}
      <div className="st-actions">
        <button className="st-secondary" type="button" disabled={busy} onClick={close}>Hủy</button>
        <button className="st-primary" type="submit" disabled={busy}><Check size={17}/>{saving?'Đang lưu…':'Lưu thay đổi'}</button>
      </div>
    </form>
  </Sheet>
}

function Details({item,kind}: {item:RecordData, kind:Collection}) {
  switch(kind) {
    case 'products': return typeof item.price==='number'?formatNumber(item.price)+' ₫':'Liên hệ'
    case 'articles': return item.slug
    case 'knowledge': return item.source && /^https?:\/\//i.test(item.source) ? <a className="st-link" target="_blank" rel="noreferrer" href={item.source}>Xem nguồn ↗</a> : '—'
    case 'users': return item.role==='ADMIN'?'Quản trị viên':'Chuyên viên'
    case 'customers': return item.updatedAt && formatDate(item.updatedAt)
    case 'parts': return partLabels[item.id]||item.id
    default: return null
  }
}

export function Catalog({kind,user,notify,reloadUser}: CollectionProps) {
  const {value,error,refresh} = useResource<RecordData[]>('/admin/'+kind)
  const [search,setSearch]=useState('')
  const [editing,setEditing]=useState<RecordData>()
  const [remove,setRemove]=useState<RecordData>()
  const [problem,setProblem]=useState('')
  const [waiting,setWaiting]=useState(false)
  const labels = collectionLabels[kind]
  const canCreate = !['customers','parts'].includes(kind)
  const withState = ['articles','knowledge','products','users'].includes(kind)
  const result = (value||[]).filter(item=>normalized([getTitle(item),item.email,item.phone,item.slug].join(' ')).includes(normalized(search.trim())))
  const deleteVerb = kind==='users'?'Vô hiệu hóa':kind==='customers'?'Xóa liên hệ':'Xóa'
  async function removeRow(item:RecordData) {
    setWaiting(true)
    setProblem('')
    try {
      const path='/admin/'+kind+'/'+item.id
      if (kind==='customers') await api(path,'PATCH',{name:'',phone:''})
      else await api(path,'DELETE')
      notify(kind==='users'?'Đã vô hiệu hóa tài khoản.':'Đã xóa dữ liệu.')
      setRemove(undefined)
      await refresh()
    } catch(e) {setProblem(errorMessage(e))}
    finally {setWaiting(false)}
  }
  function saved() {
    setEditing(undefined)
    notify('Đã lưu thay đổi.')
    void refresh()
    if (kind==='users' && user.id===editing?.id) {
      api<User|null>('/auth/me').then(reloadUser).catch(()=>reloadUser(null))
    }
  }
  return <div className="st-catalog">
    <div className="st-row st-catalog-top">
      <div><h2>{titles[kind]} {value && <span className="st-tally">{value.length}</span>}</h2><p>{labels.subtitle}</p></div>
      {canCreate && <button className="st-primary" onClick={()=>setEditing({id:''})}><Plus size={18}/>Thêm {labels.noun}</button>}
    </div>
    <section className="st-table-card">
      <div className="st-search"><span className="st-control"><Search size={17}/><input type="search" aria-label={'Tìm '+labels.noun} placeholder={'Tìm '+labels.noun+'…'} value={search} onChange={e=>setSearch(e.target.value)}/></span></div>
      {error && <Alert>{error}</Alert>}
      {!value&&!error ? <Busy/> : result.length ? <table className="st-table">
        <thead><tr><th>{kind==='knowledge'?'Câu hỏi':titles[kind]}</th>{labels.col && <th>{labels.col}</th>}
          {withState && <th>Trạng thái</th>}<th>Thao tác</th></tr></thead>
        <tbody>
          {result.map(item=>{
            const name = getTitle(item)
            const state = kind==='users'?item.online:item.published
            const detail = item.email||item.phone||item.description||item.summary||item.answer
            return <tr key={item.id}>
              <td>
                <div className="st-record">
                  {(kind==='products'||kind==='articles') && <Picture src={item.image}/>}
                  {(kind==='users'||kind==='customers') && <Avatar name={name}/>}
                  <div><strong>{name}</strong>{item.demo && <small>Minh họa</small>}{detail && <span>{detail}</span>}</div>
                </div>
              </td>
              {labels.col && <td><Details kind={kind} item={item}/></td>}
              {withState && <td><span className={'st-tag'+(state?' st-ACTIVE':'')}>{kind==='users'?(state?'Đang trực':'Vắng mặt'):kind==='knowledge'?(state?'Đã duyệt':'Chưa duyệt'):state?'Đã đăng':'Đang ẩn'}</span></td>}
              <td>
                <div className="st-record-actions">
                  <button className="st-icon" aria-label={'Sửa '+name} title="Sửa" onClick={()=>setEditing(item)}><Pencil size={16}/></button>
                  {kind!=='parts' && !(kind==='users'&&item.id===user.id) && <button className="st-icon st-delete" aria-label={deleteVerb+' '+name} title={deleteVerb} onClick={()=>{setProblem('');setRemove(item)}}><Trash2 size={16}/></button>}
                </div>
              </td>
            </tr>
          })}
        </tbody>
      </table> : !error && <Empty>{search?'Không có kết quả phù hợp.':'Chưa có '+labels.noun+'.'}</Empty>}
    </section>
    {editing && <Editor row={editing} kind={kind} user={user} close={()=>setEditing(undefined)} saved={saved}/>}
    {remove && <Sheet title={deleteVerb+' '+(kind==='customers'?'khách hàng':labels.noun)} close={()=>{if(!waiting)setRemove(undefined)}}>
      <div className="st-form">
        <p>Xác nhận {deleteVerb.toLowerCase()} <b>{getTitle(remove)}</b>?</p>
        {kind==='customers' && <p>Tên và số điện thoại sẽ được xóa khỏi hồ sơ. Lịch sử trò chuyện vẫn được giữ lại.</p>}
        {problem && <Alert>{problem}</Alert>}
        <div className="st-actions">
          <button disabled={waiting} className="st-secondary" onClick={()=>setRemove(undefined)}>Hủy</button>
          <button disabled={waiting} className="st-primary st-danger" onClick={()=>void removeRow(remove)}>{deleteVerb}</button>
        </div>
      </div>
    </Sheet>}
  </div>
}

export function Settings({notify}: {notify:(text:string)=>void}) {
  const {value,error,refresh} = useResource<SettingsData>('/admin/settings')
  const [uploading,setUploading] = useState(false)
  const [saving,setSaving] = useState(false)
  const [problem,setProblem] = useState('')
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = Object.fromEntries([...new FormData(e.currentTarget)].map(([k,v])=>[k,String(v).trim()]))
    setProblem('');setSaving(true)
    try {
      await api('/admin/settings','PATCH',data)
      notify('Đã lưu thông tin thương hiệu.')
      await refresh()
    } catch(e){setProblem(errorMessage(e))}
    finally {setSaving(false)}
  }
  if (error) return <Alert>{error}</Alert>
  if (!value) return <Busy/>
  return <section className="st-card st-settings">
    <div className="st-row"><h2>Thông tin thương hiệu</h2><ImagePlus size={20}/></div>
    <form className="st-form" onSubmit={submit}>
      <label className="st-field">Tên thương hiệu<input name="brand" required maxLength={120} defaultValue={value.brand}/></label>
      <ImageField initial={value.logo} uploading={setUploading} logo/>
      <label className="st-field">Email liên hệ<input type="email" name="email" maxLength={254} defaultValue={value.email}/></label>
      <label className="st-field">Số điện thoại<input type="tel" name="phone" maxLength={20} defaultValue={value.phone}/></label>
      <label className="st-field">Đường dẫn Zalo<input type="url" name="zalo" defaultValue={value.zalo} maxLength={1000} placeholder="https://zalo.me/…"/>
        <small>Khách có thể mở đường dẫn này khi không có chuyên viên tiếp nhận.</small>
      </label>
      {problem && <Alert>{problem}</Alert>}
      <button type="submit" className="st-primary" disabled={uploading||saving}><Check size={18}/>{saving?'Đang lưu…':'Lưu thay đổi'}</button>
    </form>
  </section>
}
