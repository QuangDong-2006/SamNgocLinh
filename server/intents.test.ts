import { describe, expect, it } from 'vitest'
import { detectSignals } from './intents'
import { hashPassword, verifyPassword } from './security'

describe('Nhận diện ý định của khách', () => {
  it.each(['Tôi muốn mua 100g sâm tươi', 'Có giao hàng về Hà Nội không?', 'Cho em đặt một củ', 'minh can mua sam'])('chuyển khi rõ ý • %s', input => {
    expect(detectSignals(input)).toMatchObject({ wantsPurchase: true, declines: false })
  })
  it.each(['Tôi chưa muốn mua', 'Chỉ tham khảo giá', 'Đừng chuyển cho chuyên viên', 'Tôi không có nhu cầu mua'])('tôn trọng yêu cầu từ chối • %s', input => {
    expect(detectSignals(input).declines).toBe(true)
  })
  it('gặp chuyên viên trực tiếp', () => {
    expect(detectSignals('Tôi muốn gặp người thật').asksForAgent).toBe(true)
  })
  it('chỉ hỏi giá', () => {
    expect(detectSignals('Giá sâm tươi bao nhiêu?')).toMatchObject({ considers: true, wantsPurchase: false })
  })
  it('không tư vấn liều', () => {
    expect(detectSignals('Tôi đang uống thuốc, có dùng sâm được không?').health).toBe(true)
  })
})

it('xác thực mật khẩu với muối riêng cho mỗi tài khoản', async () => {
  const password = 'mật khẩu dùng riêng cho kiểm thử'
  const hash = await hashPassword(password)
  expect(hash).not.toContain(password)
  expect(await verifyPassword(password, hash)).toBe(true)
  expect(await verifyPassword(password + '!', hash)).toBe(false)
}, 15_000)
