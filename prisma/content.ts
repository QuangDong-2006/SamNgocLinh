export const botany = 'https://vista.gov.vn/vi/news/cac-linh-vuc-khoa-hoc-va-cong-nghe/khai-thac-va-phat-trien-nguon-gen-sam-ngoc-linh-panax-vietnamensis-ha-et-grushv-570.html'
export const cells = 'https://pubmed.ncbi.nlm.nih.gov/26256699/'
export const mice = 'https://pubmed.ncbi.nlm.nih.gov/28413325/'
export const historySources = {
  discovery: 'https://cttdt.danangportal.gov.vn/vi/w/lich-su-phat-hien-cay-sam-ngoc-linh',
  science: 'https://vkist.gov.vn/vi/ctype-service_news/sam-viet-nam--panax-vietnamensis-ha-grushv--cay-thuoc-quy-cua-viet-nam-103.htm',
  market: 'https://www.dms.gov.vn/vi/web/guest/tin-chi-tiet/-/chi-tiet/sam-ngoc-linh-tu-bau-vat-dai-ngan-den-khat-vong-xay-dung-thuong-hieu-duoc-lieu-viet-nam-102089-1.html',
  taxonomy: 'https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:906793-1/general-information',
}
export const historyEvents = [
  { year: 'Trước 1973', title: 'Cây thuốc được người bản địa gìn giữ', text: 'Người Xơ Đăng đã biết đến cây thuốc bản địa trong đời sống và những chuyến đi rừng. Tri thức ấy là phần mở đầu của câu chuyện sâm Việt Nam.', source: historySources.discovery },
  { year: '19.03.1973', title: 'Phát hiện trong rừng Ngọc Linh', text: 'Đoàn điều tra dược liệu do dược sĩ Đào Kim Long dẫn đầu phát hiện những cây sâm ở độ cao khoảng 1.800 mét trên núi Ngọc Linh.', source: historySources.discovery },
  { year: '1978', title: 'Nghiên cứu có hệ thống', text: 'Các chương trình nghiên cứu bắt đầu quan tâm đến hình thái, sinh thái, trồng trọt, hóa học và dược lý của loài sâm mới.', source: historySources.science },
  { year: '1985', title: 'Có tên trong khoa học', text: 'Loài được công bố với tên khoa học Panax vietnamensis Ha et Grushv., khẳng định vị trí riêng trong chi Panax.', source: historySources.taxonomy },
  { year: 'Hôm nay', title: 'Bảo tồn để phát triển', text: 'Câu chuyện hiện đại gắn việc gây trồng và chế biến với bảo tồn rừng, minh bạch nguồn gốc và sinh kế của cộng đồng vùng núi.', source: historySources.market },
]
export const ingredients = [
  { name: 'Saponin', group: 'Nhóm hợp chất tự nhiên', body: 'Là nhóm thành phần được quan tâm trong các nghiên cứu về sâm Ngọc Linh, đặc biệt ở thân rễ và rễ.', level: 'Phân tích dược liệu', source: botany },
  { name: 'Majonoside R2', group: 'Saponin ocotillol', body: 'Một chất đánh dấu thường được phân tích trong thân rễ. Một hàm lượng riêng lẻ không đủ để dự đoán hiệu quả cho người dùng.', level: 'Phân tích và tiền lâm sàng', source: 'https://pubmed.ncbi.nlm.nih.gov/8293525/' },
  { name: 'Ginsenoside Rg1 và Rb1', group: 'Saponin dammarane', body: 'Được ghi nhận trong các phân tích mẫu sâm. Dữ liệu cần được đọc cùng nguồn mẫu và phương pháp phân tích.', level: 'Phân tích dược liệu', source: botany },
  { name: 'Giá trị dinh dưỡng', group: 'Cách nhìn an toàn', body: 'Sản phẩm từ sâm có thể khác nhau theo bộ phận, tuổi cây, độ ẩm và cách chế biến. Website không tự công bố bảng dinh dưỡng khi chưa có phiếu kiểm nghiệm.', level: 'Cần kiểm nghiệm theo lô', source: botany },
]
export const sampleProducts = [
  { name: 'Trà lá sâm Ngọc Linh', slug: 'tra-la-sam', price: 390000, description: 'Trà mẫu từ lá sâm, vị dịu và dễ pha trong sinh hoạt hằng ngày. Quy cách mẫu 20 túi lọc, chưa phải sản phẩm mở bán.', image: '/images/fresh.webp', category: 'Trà và đồ uống', details: 'Thành phần mẫu: lá sâm Ngọc Linh sấy nhẹ. Bảo quản kín, tránh ẩm và ánh nắng. Giá chỉ dùng để minh họa giao diện.' },
  { name: 'Sâm Ngọc Linh ngâm mật ong', slug: 'sam-mat-ong', price: 1250000, description: 'Mẫu kết hợp lát sâm và mật ong, được trình bày như một sản phẩm quà tặng tiện dụng. Tỷ lệ phối trộn cần được kiểm nghiệm trước khi mở bán.', image: '/images/hero.webp', category: 'Sản phẩm chế biến', details: 'Quy cách mẫu 250 ml. Không dùng thông tin này để suy ra công dụng điều trị. Người dùng cần đọc thành phần và cảnh báo trên nhãn thật.' },
  { name: 'Cao sâm Ngọc Linh', slug: 'cao-sam', price: 890000, description: 'Mẫu sản phẩm cô đặc từ nguyên liệu sâm, dùng để minh họa nhóm cao dược liệu. Chưa công bố hàm lượng hay quy cách thương mại.', image: '/images/root.webp', category: 'Sản phẩm chế biến', details: 'Quy cách mẫu 30 g. Chỉ được phát hành sau khi có hồ sơ công bố, phiếu kiểm nghiệm và hướng dẫn bảo quản được duyệt.' },
  { name: 'Hộp quà sâm Ngọc Linh', slug: 'hop-qua-sam', price: 1690000, description: 'Mẫu hộp quà gồm sản phẩm nguyên liệu, thiệp giới thiệu rừng Ngọc Linh và tài liệu truy xuất nguồn gốc.', image: '/images/dried.webp', category: 'Quà tặng', details: 'Bộ mẫu gồm sâm khô thái lát, trà lá và thẻ nguồn gốc. Thành phần cuối cùng sẽ thay đổi theo từng lô sản phẩm thật.' },
]

export const parts = [
  {
    id: 'leaf',
    name: 'Lá kép',
    description: 'Ở đỉnh thân thường có một vòng từ ba đến năm lá kép. Mỗi lá gồm ba đến năm lá chét xòe ra như những ngón tay, với các răng cưa nhỏ dọc mép lá.',
  },
  {
    id: 'stem',
    name: 'Thân khí sinh',
    description: 'Chồi từ thân rễ vươn qua lớp mùn thành một thân thẳng, thường cao 40–60 cm. Cuối mùa sinh trưởng, thân và lá trên mặt đất vàng rồi lụi dần.',
  },
  {
    id: 'fruit',
    name: 'Hoa và quả',
    description: 'Từ giữa tán lá, một cuống vươn lên mang nhiều hoa nhỏ. Hoa thường nở vào tháng 4–6. Đến cuối tháng 8 và đầu tháng 9, quả chuyển màu đỏ tươi, thường có một chấm đen ở đỉnh.',
  },
  {
    id: 'rhizome',
    name: 'Thân rễ',
    description: 'Dưới lớp mùn là phần thân bò ngang, có đốt và có thể phân nhánh. Những vết sẹo tròn trên thân rễ đánh dấu vị trí của thân khí sinh từ các mùa trước.',
  },
  {
    id: 'root',
    name: 'Rễ củ và rễ con',
    description: 'Quan sát phần dưới thân rễ để nhận ra rễ phình to, nơi cây tích lũy chất dự trữ. Từ đây, những rễ nhỏ hơn tỏa vào đất để hút nước và chất khoáng.',
  },
]

export const categories = [
  { id: 'fresh', name: 'Sâm tươi' },
  { id: 'dried', name: 'Sâm khô' },
]

export const products = [
  {
    name: 'Sâm Ngọc Linh tươi', slug: 'sam-ngoc-linh-tuoi', categoryId: 'fresh',
    image: '/images/fresh.webp',
    description: 'Ở dạng tươi, bạn có thể quan sát thân rễ, các đốt và chùm rễ nhỏ của cây. Khi lựa chọn, hãy hỏi về nguồn gốc lô sâm, thời điểm thu hoạch, khối lượng và cách bảo quản. Chuyên viên sẽ giúp bạn kiểm tra từng thông tin.',
  },
  {
    name: 'Sâm Ngọc Linh khô', slug: 'sam-ngoc-linh-kho', categoryId: 'dried',
    image: '/images/dried.webp',
    description: 'Sâm sau khi làm khô có hình dáng và khối lượng khác với sâm tươi. Trước khi lựa chọn, hãy đối chiếu bộ phận cây được sử dụng, phương pháp làm khô, khối lượng thực và thông tin truy xuất trên bao bì.',
  },
]

export const articles = [
  {
    title: 'Dưới tán rừng Ngọc Linh',
    slug: 'nguon-goc-sam-ngoc-linh',
    summary: 'Vì sao một cây sâm nhỏ lại cần cả tầng rừng phía trên để sinh trưởng?',
    image: '/images/forest.webp',
    content: [
      'Trên khối núi Ngọc Linh ở miền Trung Việt Nam, cây sâm mang tên khoa học Panax vietnamensis sống gần mặt đất. Đứng dưới tán cây lớn, bạn có thể nhìn thấy một vòng lá xòe ra trên chiếc thân mảnh. Đến mùa quả, một chùm đỏ nhỏ nổi bật giữa màu xanh.',
      'Theo nghiên cứu của Viện Dược liệu, cây thường mọc ở độ cao khoảng 1.800–2.000 m, trong môi trường mát, ẩm và ít nắng trực tiếp. Phía trên, tán rừng giúp che bớt ánh sáng. Phía dưới, lá rụng tích lại thành lớp mùn dày và tơi xốp bao quanh thân rễ.',
      'Cây sâm sống nhiều năm nhưng phần nhìn thấy trên mặt đất thay đổi theo mùa. Hoa thường xuất hiện từ tháng 4 đến tháng 6. Đến cuối tháng 8 và nửa đầu tháng 9, nhiều quả bắt đầu chín đỏ. Cuối năm, lá và thân khí sinh vàng đi, còn chồi trên thân rễ tiếp tục một chu kỳ mới.',
      'Việc bảo tồn nguồn giống gắn liền với giữ gìn môi trường sống của cây. Khi tham quan, hãy đi theo lối được hướng dẫn, giữ nguyên lớp mùn và để cây rừng sinh trưởng tự nhiên.',
      'Tài liệu tham khảo của Viện Dược liệu trên Cổng thông tin khoa học và công nghệ Việt Nam.\n' + botany,
    ].join('\n\n'),
  },
  {
    title: 'Saponin trong sâm Ngọc Linh',
    slug: 'saponin-trong-sam',
    summary: 'Từ thành phần hóa học đến công dụng ở người còn những bước nghiên cứu nào?',
    image: '/images/hero.webp',
    content: [
      'Saponin là tên gọi của một nhóm hợp chất tự nhiên. Trong các mẫu thân rễ sâm Ngọc Linh, các nhà nghiên cứu đã phân tích những chất như majonoside R2, ginsenoside Rg1 và ginsenoside Rb1. Kết quả phân tích giúp mô tả mẫu dược liệu. Riêng hàm lượng của một chất chưa đủ để dự đoán hiệu quả cho người sử dụng.',
      'Trong y học dân gian, sâm có truyền thống được dùng để bồi bổ. Để tìm hiểu từng tác dụng được nhắc đến, các nhà khoa học nghiên cứu ở nhiều cấp độ khác nhau.',
      'Ở cấp độ tế bào, một nghiên cứu năm 2015 quan sát thấy majonoside R2 và một số chất chuyển hóa làm giảm một số tín hiệu viêm trong tế bào miễn dịch của chuột được kích thích trong phòng thí nghiệm.',
      'Ở cấp độ động vật, một nghiên cứu đăng trên Journal of Ginseng Research ghi nhận thay đổi về sức chịu đựng của chuột được dùng chiết xuất sâm trong thử nghiệm bơi nước lạnh.',
      'Cả hai công trình đều chưa xác lập hiệu quả điều trị, liều dùng hay độ an toàn ở người. Nếu đang dùng thuốc hoặc có vấn đề sức khỏe, hãy trao đổi với bác sĩ hoặc dược sĩ trước khi sử dụng sản phẩm.',
      'Đọc nghiên cứu về tế bào miễn dịch trên PubMed.\n' + cells,
      'Đọc nghiên cứu trên chuột trên PubMed.\n' + mice,
      'Tham khảo kết quả phân tích mẫu dược liệu.\n' + botany,
    ].join('\n\n'),
  },
  {
    title: 'Phân biệt thân rễ và rễ củ',
    slug: 'cau-tao-cay-sam',
    summary: 'Quan sát các đốt, chồi và sẹo thân để hiểu phần thường được gọi chung là củ sâm.',
    image: '/images/root.webp',
    content: [
      'Một cách để làm quen với cây sâm là nhìn từ ngọn xuống. Tán lá xòe như bàn tay. Mỗi chiếc lá kép lại gồm nhiều lá chét. Ở giữa tán là cuống mang cụm hoa hoặc quả tùy mùa.',
      'Đi dọc theo thân mảnh xuống sát mặt đất, bạn sẽ gặp phần thân rễ nằm ngang trong lớp mùn. Dù tên gọi có chữ “rễ”, bộ phận này có các đốt và chồi của thân. Khi thân trên mặt đất lụi đi, nó có thể để lại một vết sẹo trên thân rễ.',
      'Rễ củ nằm bên dưới, phình to để dự trữ chất dinh dưỡng. Nhiều rễ mảnh lan vào đất xung quanh. Trên mô hình, hãy chọn chế độ xem dưới đất rồi xoay nhẹ để thấy nơi rễ nối với thân rễ.',
      'Hình dáng từng cây thay đổi theo điều kiện sinh trưởng. Khi mua sâm, hãy kiểm tra thêm hồ sơ về nguồn gốc của lô hàng. Chỉ quan sát hình dạng củ hoặc đếm sẹo có thể dẫn đến kết luận sai về xuất xứ và tuổi cây.',
      'Đọc mô tả hình thái trong báo cáo nghiên cứu của Viện Dược liệu.\n' + botany,
    ].join('\n\n'),
  },
]

export const knowledge = [
  {
    id: 'habitat', question: 'Sâm Ngọc Linh mọc ở đâu?',
    answer: 'Sâm Ngọc Linh (Panax vietnamensis) là cây thân thảo sống nhiều năm trên khối núi Ngọc Linh, miền Trung Việt Nam. Cây ưa khí hậu mát, ẩm và lớp đất nhiều mùn dưới tán rừng, thường ở độ cao khoảng 1.800–2.000 m.',
    source: botany,
  },
  {
    id: 'science', question: 'Sâm Ngọc Linh có tác dụng gì?',
    answer: 'Dân gian dùng sâm để bồi bổ. Các nhà khoa học đã khảo sát một số tín hiệu viêm trên tế bào miễn dịch và sức chịu đựng trong thử nghiệm trên chuột. Những kết quả này chưa chứng minh hiệu quả điều trị hay liều dùng cho người.',
    source: cells,
  },
  {
    id: 'saponins', question: 'Saponin trong sâm Ngọc Linh là gì?',
    answer: 'Saponin là nhóm hợp chất tự nhiên trong cây. Viện Dược liệu đã phân tích majonoside R2, ginsenoside Rg1 và Rb1 trong mẫu thân rễ sâm Ngọc Linh. Hàm lượng của các chất này chưa đủ để kết luận lợi ích sức khỏe ở người.',
    source: botany,
  },
  {
    id: 'anatomy', question: 'Cây sâm Ngọc Linh có cấu tạo thế nào?',
    answer: 'Phía trên mặt đất là thân khí sinh, tán lá kép và cụm hoa hoặc quả tùy mùa. Ở dưới đất, thân rễ có đốt và sẹo thân, còn rễ củ phình to, mang những rễ con mảnh. Bạn có thể chọn từng phần ở mục Khám phá 3D.',
    source: botany,
  },
]
