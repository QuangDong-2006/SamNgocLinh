'use client'
export default function ErrorPage({reset}:{reset:()=>void}){return <main style={{padding:'14vh 10vw'}}><h1 style={{font:'600 42px var(--serif)'}}>Chưa thể tải dữ liệu</h1><p>Vui lòng kiểm tra kết nối tới máy chủ và thử lại.</p><button style={{padding:'18px 0',textDecoration:'underline'}} onClick={reset}>Thử lại</button></main>}
