export interface BlogArticle {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  publishedAt: string;
  readTime: string;
  accent: "sage" | "sand" | "rose" | "ink";
  content: string[];
}

export const blogArticles: BlogArticle[] = [
  {
    slug: "lyys-store-tu-guong-kinh-den-phong-cach-rieng",
    title: "Lyys Store: từ một chiếc gọng kính đến phong cách rất riêng",
    category: "Câu chuyện thương hiệu",
    excerpt:
      "Chúng tôi tin chiếc kính phù hợp không chỉ giúp bạn nhìn rõ hơn, mà còn kể câu chuyện bạn muốn chia sẻ với thế giới.",
    publishedAt: "2026-11-18",
    readTime: "4 phút đọc",
    accent: "sage",
    content: [
      "Lyys Store bắt đầu từ một câu hỏi giản dị: điều gì khiến một chiếc kính trở thành món đồ bạn muốn đeo mỗi ngày? Câu trả lời không nằm ở một xu hướng duy nhất, mà ở cảm giác vừa vặn với gương mặt, nhịp sống và cá tính của mỗi người.",
      "Vì vậy, chúng tôi chọn xây dựng một nơi để bạn có thể khám phá nhiều dáng gọng, chất liệu và sắc độ khác nhau. Mỗi lựa chọn đều bắt đầu bằng sự thoải mái và kết thúc bằng cảm giác tự tin khi soi mình trong gương.",
      "Hành trình của Lyys Store vẫn đang tiếp tục cùng những người yêu kính mắt. Cảm ơn bạn đã để chúng tôi đồng hành trong những khoảnh khắc thường ngày của mình.",
    ],
  },
  {
    slug: "chon-kinh-mat-cho-ngay-nang",
    title: "Chọn kính mát cho ngày nắng: cân bằng giữa bảo vệ và phong cách",
    category: "Cẩm nang phong cách",
    excerpt:
      "Một vài gợi ý để chọn tròng kính, màu gọng và phom dáng phù hợp với lịch trình mùa nắng của bạn.",
    publishedAt: "2026-11-10",
    readTime: "5 phút đọc",
    accent: "sand",
    content: [
      "Kính mát đồng hành cùng bạn khi di chuyển ngoài trời, vì thế hãy ưu tiên tròng kính có khả năng chống tia UV và cảm giác đeo dễ chịu. Thông số bảo vệ nên được kiểm tra rõ ràng trước khi chọn mua.",
      "Về kiểu dáng, hãy thử nhiều phom gọng trong ánh sáng tự nhiên. Gọng vuông tạo đường nét rõ ràng, dáng oval đem lại cảm giác mềm mại, còn phom mắt mèo thường tạo điểm nhấn cho trang phục tối giản.",
      "Cuối cùng, chọn màu sắc bạn có thể phối với phần lớn tủ đồ. Một chiếc kính phù hợp là chiếc kính bạn muốn mang theo từ buổi dạo phố đến chuyến đi cuối tuần.",
    ],
  },
  {
    slug: "phoi-kinh-voi-trang-phuc-hang-ngay",
    title: "Phối kính với trang phục hằng ngày theo cách tự nhiên",
    category: "Cẩm nang phong cách",
    excerpt:
      "Từ trang phục công sở đến cuối tuần, chiếc kính có thể trở thành điểm nhấn vừa đủ cho tổng thể.",
    publishedAt: "2026-10-28",
    readTime: "3 phút đọc",
    accent: "rose",
    content: [
      "Với trang phục công sở, gọng kim loại mảnh hoặc acetate tông trung tính giúp tổng thể gọn gàng mà không đơn điệu. Nếu quần áo đã có nhiều chi tiết, hãy để chiếc kính giữ vai trò cân bằng.",
      "Cuối tuần là lúc thử nghiệm màu sắc và phom dáng. Một chiếc gọng nổi bật có thể kết hợp đẹp với áo phông, sơ mi rộng hoặc những lớp trang phục đơn sắc.",
      "Không cần phối mọi thứ theo một công thức cứng nhắc. Hãy xem kính như một phụ kiện thể hiện tâm trạng và chọn chiếc khiến bạn cảm thấy thoải mái nhất.",
    ],
  },
  {
    slug: "chat-lieu-gong-kinh-va-cam-giac-deo",
    title: "Acetate, kim loại hay titanium: hiểu chất liệu gọng kính",
    category: "Cẩm nang phong cách",
    excerpt:
      "Tìm hiểu nhanh ưu điểm của từng chất liệu để lựa chọn chiếc gọng phù hợp với thói quen sử dụng.",
    publishedAt: "2026-10-12",
    readTime: "4 phút đọc",
    accent: "ink",
    content: [
      "Gọng acetate thường có bảng màu phong phú và tạo cảm giác nổi bật. Đây là lựa chọn đáng thử nếu bạn thích phụ kiện có cá tính hoặc muốn tạo điểm nhấn cho khuôn mặt.",
      "Gọng kim loại thường thanh thoát, dễ phối với nhiều phong cách. Titanium được ưa chuộng bởi cảm giác nhẹ và khả năng phù hợp với người đeo kính trong thời gian dài.",
      "Mỗi chất liệu có đặc điểm riêng, nhưng độ vừa vặn vẫn quan trọng nhất. Hãy thử gọng trực tiếp và nhờ nhân viên điều chỉnh để kính nằm ổn định, thoải mái.",
    ],
  },
  {
    slug: "bo-suu-tap-kinh-toi-gian-cho-moi-ngay",
    title: "Bộ sưu tập tối giản: những đường nét dành cho mọi ngày",
    category: "Bộ sưu tập",
    excerpt:
      "Khám phá cảm hứng phía sau những thiết kế dễ phối, tập trung vào phom dáng và sự thoải mái.",
    publishedAt: "2026-09-30",
    readTime: "3 phút đọc",
    accent: "sage",
    content: [
      "Bộ sưu tập tối giản tập trung vào những phom gọng cân đối và màu sắc dễ kết hợp. Các chi tiết được tiết chế để chiếc kính có thể đồng hành cùng nhiều kiểu trang phục.",
      "Từ những gam màu trung tính đến đường nét gọn gàng, mỗi thiết kế đều hướng đến trải nghiệm đeo thoải mái trong lịch trình thường nhật.",
      "Ghé Lyys Store để thử các kiểu dáng khác nhau và tìm chiếc kính khiến bạn muốn sử dụng mỗi ngày.",
    ],
  },
  {
    slug: "cap-nhat-trai-nghiem-tai-cua-hang-lyys",
    title: "Cập nhật trải nghiệm chọn kính tại cửa hàng Lyys Store",
    category: "Tin cửa hàng",
    excerpt:
      "Không gian thử kính và đội ngũ tư vấn luôn sẵn sàng giúp bạn tìm được lựa chọn vừa vặn với mình.",
    publishedAt: "2026-09-14",
    readTime: "2 phút đọc",
    accent: "sand",
    content: [
      "Tại cửa hàng Lyys Store, bạn có thể dành thời gian thử nhiều kiểu gọng và so sánh chúng trong ánh sáng khác nhau. Đội ngũ tư vấn sẵn sàng hỗ trợ để bạn có thêm thông tin trước khi quyết định.",
      "Nếu đã có một kiểu dáng trong đầu, hãy chia sẻ nhu cầu sử dụng và thói quen hằng ngày. Tư vấn bắt đầu từ điều bạn cần, để chiếc kính phù hợp cả khi đeo lẫn khi phối đồ.",
      "Theo dõi trang cửa hàng để cập nhật thời gian hoạt động và những thông tin mới nhất từ Lyys Store.",
    ],
  },
];
