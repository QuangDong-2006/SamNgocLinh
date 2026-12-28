/** Keep explicit visitor decisions independent of any external AI service. */
export function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim()
}

export function detectSignals(message: string) {
  const text = normalize(message)
  const declines = /\b(khong|chua|ko|k|dung|khoi|chang|ngung) (co (nhu cau|y dinh) |can |muon |dinh )?(mua|dat|chot|lay|tu van|lien he|chuyen|goi|gap|ket noi|noi chuyen|giao hang|ship|van chuyen)\b|\b(chi (xem|hoi|tham khao|tim hieu)|xem thoi|hoi cho biet|tu choi|huy don|chua co nhu cau|khong co nhu cau|chua quyet dinh)\b/.test(text)
  const asksForAgent = /\b(gap|ket noi|noi chuyen|chuyen|lien lac|lien he|goi|chat|can|tim)\b.{0,28}\b(nguoi that|chuyen vien|nhan vien|tu van vien|nhan su|quan tri vien|cua hang)|\b(nguoi that|chuyen vien|nhan vien|tu van vien) (dau|oi|tu van|ho tro)|^(tu van vien|nguoi that|chuyen vien|nhan vien)$/.test(text)
  const wantsPurchase = /\b((muon|can|dinh|se|xin) (dat |chon |di )?(mua|lay|chot|dat)|cho (toi|minh|em|anh|chi|co|chu) (mua|lay|dat)|dat (mua|hang|don|ngay|truoc)|chot (don|hang|mua|giup|cho)|mua ngay|giao hang|giao (ve|den|toi)|ship|van chuyen|thanh toan|chuyen khoan|phi giao|cod)\b|\b(mua|dat|lay|cho (toi|minh|em|anh|chi|co|chu)) \d+(g|kg|gam|lang|cu)?\b/.test(text)
  const considers = /\b(gia|san pham|bao nhieu tien|mua|tuoi va|va sam kho|so sanh|khac nhau|con hang|uu dai|khuyen mai|tu van|goi y|chon loai|qua tang|lam qua|ban o dau)\b/.test(text)
  const health = /\b(benh|dieu tri|thuoc|kham benh|lieu (dung|luong|trinh|bao nhieu)|uong|chua khoi|chua duoc|ung thu|huyet ap|tieu duong|mang thai|co thai|thai ky|ba bau|cho con bu|tre em|di ung|tac dung phu|suc khoe|dung (may|bao nhieu|duoc khong)|hoi chung|suy than|tac hai|tim mach|chong chi dinh)\b/.test(text)
  return { text, declines, asksForAgent, wantsPurchase, considers, health }
}
