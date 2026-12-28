import {site} from '@/lib/site'
import {Talk} from '@/components/Actions'
import {TextTitle} from '@/components/Editorial'
export const metadata={title:'Quyền riêng tư'}
export default async function Page(){
 const {aiEnabled}=await site()
 return <main className="contained innerPage pageCopy"><TextTitle eye="Thông tin" title="Quyền riêng tư" body="Bạn có thể đọc bài viết và xem mô hình 3D mà không cần cung cấp tên hay số điện thoại."/>
 <p>Trang ghi nhận lượt ghé thăm, lượt khám phá mô hình và lượt xem sản phẩm để thống kê. Khi bạn bắt đầu chat, một cookie giúp bạn quay lại đúng cuộc trò chuyện. Hệ thống lưu tin nhắn, sản phẩm quan tâm, nhu cầu mua và kết quả tư vấn trong cơ sở dữ liệu của trang.</p>
 <p>{aiEnabled?'Trợ lý sử dụng OpenAI để phân tích câu hỏi và trả lời dựa trên tài liệu đã duyệt. Một phần hội thoại có thể được gửi tới OpenAI.':'Phiên bản hiện tại dùng kịch bản cục bộ để hỗ trợ. Khi bật AI, một phần hội thoại có thể được gửi tới OpenAI để phân tích nhu cầu và soạn câu trả lời.'} Vui lòng tránh chia sẻ bệnh án hoặc thông tin nhạy cảm trong tin nhắn.</p>
 <p>Khi bạn muốn mua hàng hoặc yêu cầu hỗ trợ, chuyên viên có thể đọc cuộc trò chuyện để tư vấn tiếp. Bạn có thể tự nguyện gửi tên và số điện thoại qua biểu mẫu riêng. Liên kết Zalo sẽ mở dịch vụ bên ngoài.</p>
 <p>Để yêu cầu xem lại, sửa hoặc xóa thông tin của mình, vui lòng liên hệ chuyên viên trong cuộc trò chuyện.</p><Talk human label="Gặp chuyên viên"/>
 </main>
}
