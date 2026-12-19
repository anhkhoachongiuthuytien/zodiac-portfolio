import { type ZodiacId } from "./zodiac";
import { withBasePath } from "@/lib/assetPath";

/**
 * ============================================================================
 * HỒ SƠ & DỮ LIỆU CHÍNH THỨC — TRỊNH LÊ THUỲ DƯƠNG (MSSV: 25031109)
 * ============================================================================
 * Học phần: Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo (VNU1001)
 * Trường Đại học Khoa học Xã hội và Nhân văn · K70 Nhân học
 */

export type CardinalKey = "north" | "east" | "south" | "west";

export interface CardinalChapter {
  id: CardinalKey;
  compassCode: "N · 000°" | "E · 090°" | "S · 180°" | "W · 270°";
  directionVi: string;
  angle: number;
  zodiacId: ZodiacId;
  topic: string;
  heading: string;
  body: string;
}

export interface OwnerProfile {
  fullName: string;
  identifier: string;
  organization: string;
  avatarImage: string;
  personalZodiac: ZodiacId;
  quote: string;
  editionStamp: string;
  cardinals: CardinalChapter[];
}

export interface ProjectEntry {
  order: number;
  code: string;
  slug: string;
  zodiacId: ZodiacId;
  longitude: number;
  longitudeLabel: string;
  title: string;
  constellationSubtitle: string;
  summary: string;
  extendedNotes: string;
  keywords: string[];
  metrics: { label: string; value: string }[];
  lesson: string;
  plateImage: string;
  plateAlt: string;
  /** Liên kết hiển thị trực tiếp trong khung đọc Observatory Desk */
  embedUrl: string;
  /** Liên kết tải hoặc mở toàn màn hình tài liệu gốc */
  externalUrl: string;
  externalLabel?: string;
  deliverableType: string;
}

export interface ReflectionContent {
  summaryJourney: string;
  coreLesson: string;
  futureDirection: string;
  closingQuote: string;
  archiveUrl: string;
  archiveLabel: string;
}

export interface VirgoStarTrait {
  id: string;
  starName: string;
  bayerCode: string;
  magnitude: string;
  traitTitle: string;
  traitDesc: string;
  x: number;
  y: number;
}

export const VIRGO_SIGNATURE_STARS: VirgoStarTrait[] = [
  {
    id: "spica",
    starName: "Spica · Giác Tú",
    bayerCode: "α Virginis",
    magnitude: "MAG +0.97",
    traitTitle: "Tinh tế & Chuẩn mực Nhân học",
    traitDesc:
      "Ngôi sao sáng nhất chòm Xử Nữ — biểu trưng cho sự tỉ mỉ, nhạy cảm trước từng lát cắt văn hóa, lịch sử và tiếng nói cộng đồng.",
    x: 24,
    y: 74,
  },
  {
    id: "porrima",
    starName: "Porrima · Thái Vi",
    bayerCode: "γ Virginis",
    magnitude: "MAG +2.74",
    traitTitle: "Giao điểm Mộng mơ & Công nghệ",
    traitDesc:
      "Hệ sao đôi hài hòa giữa trực giác nghệ thuật và tư duy hệ thống — kết nối tri thức nhân văn cùng sức mạnh sáng tạo của AI.",
    x: 47,
    y: 54,
  },
  {
    id: "vindemiatrix",
    starName: "Vindemiatrix · Cửu Khanh",
    bayerCode: "ε Virginis",
    magnitude: "MAG +2.83",
    traitTitle: "Sáng tạo giàu Bản sắc & Đa dạng",
    traitDesc:
      "Nguồn cảm hứng từ âm nhạc, văn hóa queer và những không gian nghệ thuật mang màu sắc riêng, không bị giới hạn trong khuôn mẫu.",
    x: 65,
    y: 26,
  },
  {
    id: "zavijava",
    starName: "Zavijava · Hữu Chấp Pháp",
    bayerCode: "β Virginis",
    magnitude: "MAG +3.60",
    traitTitle: "Kỷ luật Quan sát & Phản biện Độc lập",
    traitDesc:
      "Tư duy phân tích sắc bén của Xử Nữ: luôn chọn lọc nguồn tin học thuật, kiểm chứng chéo và làm chủ công cụ AI một cách minh bạch.",
    x: 82,
    y: 57,
  },
];

export const OWNER_PROFILE: OwnerProfile = {
  fullName: "TRỊNH LÊ THUỲ DƯƠNG",
  identifier: "XỬ NỮ (VIRGO) · MSSV: 25031109 · K70 NHÂN HỌC",
  organization: "ĐH KHOA HỌC XÃ HỘI & NHÂN VĂN · VNU-USSH",
  avatarImage: withBasePath("/images/avatar.jpg"),
  personalZodiac: "virgo",
  quote: "“Một chút mộng mơ, một chút công nghệ, vô vàn cách để sáng tạo.”",
  editionStamp: "CHÒM SAO BẢN MỆNH XỬ NỮ · PORTFOLIO AI 2026",
  cardinals: [
    {
      id: "north",
      compassCode: "N · 000°",
      directionVi: "Phương Bắc",
      angle: 0,
      zodiacId: "virgo",
      topic: "Chòm sao bản mệnh Xử Nữ · Giới thiệu & Mục tiêu",
      heading: "Xử Nữ & hành trình kết nối Nhân học với Trí tuệ nhân tạo",
      body: "Mình là Trịnh Lê Thuỳ Dương (MSSV 25031109), sinh viên lớp K70 Nhân học tại Trường Đại học Khoa học Xã hội và Nhân văn — mang tinh thần quan sát tinh tế và chuẩn mực của cung Xử Nữ. Mình muốn hiểu và sử dụng AI một cách linh hoạt trong học tập lẫn sáng tạo: kết nối công nghệ với văn hóa, lịch sử và nghệ thuật, đồng thời rèn luyện tư duy phản biện, chọn lọc và kiểm chứng thông tin để luôn giữ vững góc nhìn độc lập.",
    },
    {
      id: "east",
      compassCode: "E · 090°",
      directionVi: "Phương Đông",
      angle: 90,
      zodiacId: "sagittarius",
      topic: "Định hướng phát triển cá nhân",
      heading: "Cởi mở, giàu trí tưởng tượng & dám thử nghiệm",
      body: "Mình muốn phát triển theo hướng cởi mở, giàu trí tưởng tượng và không ngại thử nghiệm. Mình mong kết hợp sự nhạy cảm với các vấn đề văn hóa, xã hội và nghệ thuật cùng năng lực làm chủ công nghệ để kiến tạo những sản phẩm mang màu sắc riêng — đặc biệt ở điểm giao giữa tri thức nhân văn, hình ảnh, âm thanh và trí tuệ nhân tạo, thay vì đi theo một khuôn mẫu có sẵn.",
    },
    {
      id: "south",
      compassCode: "S · 180°",
      directionVi: "Phương Nam",
      angle: 180,
      zodiacId: "leo",
      topic: "Bản sắc & Không gian sáng tạo",
      heading: "Âm nhạc, văn hóa queer & những góc nhìn khác biệt",
      body: "Mình yêu thích âm nhạc, sự sáng tạo và những không gian nghệ thuật mang màu sắc riêng. Mình cũng đặc biệt quan tâm đến văn hóa queer và sự đa dạng trong cách mỗi người thể hiện bản thân. Chính vì vậy, mình luôn bị thu hút bởi những ý tưởng mới lạ, những góc nhìn khác biệt và những hình thức kể chuyện không bị giới hạn trong khuôn mẫu quen thuộc.",
    },
    {
      id: "west",
      compassCode: "W · 270°",
      directionVi: "Phương Tây",
      angle: 270,
      zodiacId: "aquarius",
      topic: "Mục tiêu Portfolio",
      heading: "Lưu trữ hành trình thử nghiệm & dấu ấn con người",
      body: "Portfolio này là nơi lưu giữ 07 bài tập, báo cáo và sản phẩm thử nghiệm trong học phần Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo. Mình xem AI như một người bạn đồng hành giúp mở rộng khả năng tưởng tượng và gợi ra nhiều hướng tiếp cận, nhưng ý tưởng, sự lựa chọn và dấu ấn nhân văn cuối cùng vẫn luôn đến từ con người.",
    },
  ],
};

export const PROJECTS: ProjectEntry[] = [
  {
    order: 1,
    code: "AST-01",
    slug: "du-an-1",
    zodiacId: "virgo",
    longitude: 30,
    longitudeLabel: "030.0°",
    title: "Quy trình 12 Thao tác Quản trị Tệp tin Số",
    constellationSubtitle: "Xử Nữ · Chuẩn hóa & Cấu trúc",
    summary:
      "Thực hành chuẩn hóa 12 thao tác quản trị hệ thống tệp tin và thư mục trên Windows File Explorer: từ khởi tạo cây thư mục, đặt tên chuẩn, sao chép–di chuyển đến xóa an toàn và khôi phục dữ liệu từ Thùng rác.",
    extendedNotes:
      "Hệ thống hóa đầy đủ 12 hồ sơ thao tác thực hành kèm ảnh chụp màn hình từng bước (Mở File Explorer, Truy cập ổ đĩa, Tạo thư mục gốc & thư mục con TaiLieu, Tạo/Đổi tên GhiChuQuanTrong.txt, Copy/Cut–Paste, Xóa mềm, Shift+Delete xóa vĩnh viễn và Restore khôi phục dữ liệu).",
    keywords: ["File Explorer", "12 Thao tác", "Cấu trúc thư mục", "Quản trị dữ liệu"],
    metrics: [
      { label: "Phạm vi", value: "12 bước thực hành" },
      { label: "Minh chứng", value: "12 tệp ảnh chụp trực tiếp" },
    ],
    lesson:
      "Kỷ luật tổ chức tệp tin ngay từ thao tác nền tảng giúp toàn bộ quy trình học tập và lưu trữ học thuật trở nên mạch lạc, an toàn và không thất lạc dữ liệu.",
    plateImage: withBasePath("/images/celestial/bai-1-virgo.jpg"),
    plateAlt: "Bản khắc thiên văn chòm sao Xử Nữ cho Dự án 1",
    embedUrl: withBasePath("/docs/du-an-1.html"),
    externalUrl: withBasePath("/docs/du-an-1.html"),
    externalLabel: "Mở toàn bộ 12 bước ↗",
    deliverableType: "Hồ sơ thực hành 12 bước quản trị tệp tin & minh chứng",
  },
  {
    order: 2,
    code: "AST-02",
    slug: "du-an-2",
    zodiacId: "sagittarius",
    longitude: 90,
    longitudeLabel: "090.0°",
    title: "Khảo cứu Học thuật: Bản sắc Văn hóa Người Mông",
    constellationSubtitle: "Nhân Mã · Khảo cứu & Mở rộng",
    summary:
      "Tìm kiếm, đánh giá theo 6 tiêu chí học thuật và tổng hợp 11 công trình uy tín về đề tài “Biến đổi văn hóa và bản sắc tộc người trong bối cảnh hiện đại hóa ở Việt Nam: Trường hợp người Mông”.",
    extendedNotes:
      "Phân loại 4 nhóm nguồn (cơ sở dữ liệu học thuật, tạp chí chuyên ngành có DOI, sách chuyên khảo và nguồn mở tra cứu), tổng hợp từ Michaud (2012), Ngô (2021), Turner & Delisle (2021) đến Yu, Ma & Bo (2026) để chỉ ra 4 hướng nghiên cứu cốt lõi và khoảng trống về thanh niên người Mông trong không gian số.",
    keywords: ["Nhân học", "11 Nguồn học thuật", "DOI & Google Scholar", "Văn hóa người Mông"],
    metrics: [
      { label: "Nguồn khảo cứu", value: "11 công trình chuẩn DOI" },
      { label: "Trọng tâm", value: "4 hướng & khoảng trống NC" },
    ],
    lesson:
      "Bản sắc tộc người không phải hệ thống bất biến mà liên tục được thương lượng qua thực hành đời sống — biết đánh giá nguồn tin theo tiêu chí học thuật giúp luận điểm Nhân học sâu sắc và vững chắc hơn.",
    plateImage: withBasePath("/images/celestial/bai-2-sagittarius.jpg"),
    plateAlt: "Bản khắc thiên văn chòm sao Nhân Mã cho Dự án 2",
    embedUrl: withBasePath("/docs/du-an-2.html"),
    externalUrl: withBasePath("/downloads/du-an-2.docx"),
    externalLabel: "Tải báo cáo gốc (.docx) ↓",
    deliverableType: "Báo cáo tìm kiếm, đánh giá & tổng hợp 11 nguồn tin học thuật",
  },
  {
    order: 3,
    code: "AST-03",
    slug: "du-an-3",
    zodiacId: "aquarius",
    longitude: 150,
    longitudeLabel: "150.0°",
    title: "Kỹ thuật Viết Prompt Hiệu quả cho Tác vụ Học tập",
    constellationSubtitle: "Bảo Bình · Thực nghiệm & Đổi mới",
    summary:
      "Thiết kế và thực nghiệm 3 cấp độ Prompt (Cơ bản → Cải tiến → Nâng cao) trên 3 tác vụ học tập cốt lõi về chủ đề “Hệ điều hành máy tính”, từ đó rút ra bộ 8 nguyên tắc viết Prompt hiệu quả.",
    extendedNotes:
      "So sánh trực tiếp đầu ra của LLM trên 3 tác vụ: Tóm tắt tài liệu (100–120 từ có kiểm chứng căn cứ), Giải thích khái niệm Bộ nhớ ảo (Virtual Memory) theo lộ trình sư phạm kèm phản biện ngộ nhận, và Tạo bộ 8 câu hỏi ôn tập theo ma trận độ khó nhận thức kèm ảnh minh chứng thử nghiệm trên ChatGPT.",
    keywords: ["Prompt Engineering", "Role & Few-shot", "3 Cấp độ", "8 Nguyên tắc"],
    metrics: [
      { label: "Thực nghiệm", value: "3 tác vụ × 3 cấp độ" },
      { label: "Đúc kết", value: "8 nguyên tắc viết Prompt" },
    ],
    lesson:
      "Prompt dài không tự động tốt hơn — chất lượng đầu ra của AI phụ thuộc vào mục tiêu rõ ràng, vai trò phù hợp, định dạng đầu ra chặt chẽ và bước kiểm chứng chéo của người học.",
    plateImage: withBasePath("/images/celestial/bai-3-aquarius.jpg"),
    plateAlt: "Bản khắc thiên văn chòm sao Bảo Bình cho Dự án 3",
    embedUrl: withBasePath("/docs/du-an-3.html"),
    externalUrl: withBasePath("/downloads/du-an-3.docx"),
    externalLabel: "Tải báo cáo gốc (.docx) ↓",
    deliverableType: "Báo cáo thực nghiệm Prompt (Chương 3) & ảnh chụp ChatGPT",
  },
  {
    order: 4,
    code: "AST-04",
    slug: "du-an-4",
    zodiacId: "gemini",
    longitude: 210,
    longitudeLabel: "210.0°",
    title: "Điều phối Hợp tác Số — Dự án Workshop Gen Z (Nhóm 06)",
    constellationSubtitle: "Song Tử · Cộng tác & Kết nối",
    summary:
      "Đảm nhận vai trò Trưởng nhóm & Điều phối (Project Lead) cho Nhóm 06 (5 thành viên) tổ chức kế hoạch Workshop trực tuyến “Sinh viên Gen Z với Tư duy dữ liệu và Chuyển đổi số” bằng hệ sinh thái 4 công cụ.",
    extendedNotes:
      "Vận hành đồng bộ bảng Kanban Trello 5 cột (4 thẻ nhiệm vụ T-01..T-04), biên tập chuẩn hóa Microsoft Word bằng Track Changes & Comments, thiết kế cây thư mục 3 cấp trên Google Drive có phân quyền Editor/Viewer, điều phối 11 lượt tương tác Zalo & Zoom 20 phút cùng 3 giải pháp xử lý sự cố thực tế và 09 ảnh minh chứng.",
    keywords: ["Project Lead", "Trello Kanban", "Google Drive 3 cấp", "Zoom & Zalo"],
    metrics: [
      { label: "Vai trò", value: "Trưởng nhóm (5 TV)" },
      { label: "Minh chứng", value: "11 tương tác · 09 ảnh" },
    ],
    lesson:
      "Vai trò điều phối không chỉ là chia việc trên công cụ số, mà là sự chủ động tiên phong tháo gỡ nút thắt kỹ thuật và chuẩn hóa dữ liệu để tập thể về đích đồng bộ.",
    plateImage: withBasePath("/images/celestial/bai-4-gemini.jpg"),
    plateAlt: "Bản khắc thiên văn chòm sao Song Tử cho Dự án 4",
    embedUrl: withBasePath("/docs/du-an-4.html"),
    externalUrl: withBasePath("/downloads/du-an-4.docx"),
    externalLabel: "Tải báo cáo gốc (.docx) ↓",
    deliverableType: "Báo cáo hợp tác trực tuyến Nhóm 06 & Phụ lục 09 ảnh minh chứng",
  },
  {
    order: 5,
    code: "AST-05",
    slug: "du-an-5",
    zodiacId: "leo",
    longitude: 255,
    longitudeLabel: "255.0°",
    title: "Trang Sử Màu Điệp — AI Tạo sinh & Di sản Tranh Đông Hồ",
    constellationSubtitle: "Sư Tử · Sáng tạo & Trình diễn",
    summary:
      "Ứng dụng chuỗi 4 công cụ AI tạo sinh (Gemini, ChatGPT GPT-4o, Bing Image Creator DALL-E 3, Canva Magic Studio) thiết kế bộ 05 Slides Infographic 16:9 “Trang Sử Màu Điệp – Đánh thức Di sản Tranh dân gian Đông Hồ”.",
    extendedNotes:
      "Kết hợp 35% phác thảo AI với 65% biên tập nhân văn và tái thiết kế hoàn toàn nhận diện màu ngũ hành Việt (Đỏ Son #B91C1C – Vàng Hoa Hòe #D97706 – Giấy Dó #FDF8F5), xóa lỗi giải phẫu bằng Canva Magic Eraser, bổ sung kỹ thuật quét điệp truyền thống và đối chiếu đánh giá chi tiết 4 công cụ AI.",
    keywords: ["Tranh Đông Hồ", "DALL-E 3 & Canva AI", "65% Biên tập nhân văn", "5 Slides 16:9"],
    metrics: [
      { label: "Công cụ AI", value: "4 công cụ / 3 nhóm" },
      { label: "Đóng góp cá nhân", value: "65% biên tập & thiết kế" },
    ],
    lesson:
      "AI giúp rút ngắn 60% thời gian phác thảo thị giác, nhưng hồn cốt dân tộc và thẩm mỹ bản địa chỉ có thể được giữ trọn vẹn nhờ sự sàng lọc, kiểm chứng và cảm xúc của người sáng tạo.",
    plateImage: withBasePath("/images/celestial/bai-5-leo.jpg"),
    plateAlt: "Bản khắc thiên văn chòm sao Sư Tử cho Dự án 5",
    embedUrl: withBasePath("/docs/du-an-5.html"),
    externalUrl: withBasePath("/downloads/du-an-5.docx"),
    externalLabel: "Tải báo cáo gốc (.docx) ↓",
    deliverableType: "Báo cáo dự án sáng tạo AI, nhật ký Prompt & so sánh 4 công cụ",
  },
  {
    order: 6,
    code: "AST-06",
    slug: "du-an-6",
    zodiacId: "libra",
    longitude: 300,
    longitudeLabel: "300.0°",
    title: "Sử dụng AI có Trách nhiệm & Bộ 6 Nguyên tắc Đạo đức",
    constellationSubtitle: "Thiên Bình · Chuẩn mực & Cân bằng",
    summary:
      "Đối chiếu chính sách liêm chính học thuật giữa ĐHQGHN và ĐH Bách khoa Hà Nội, thực hành nhật ký minh bạch trích dẫn ChatGPT chuẩn APA 7th và xây dựng Bộ 6 nguyên tắc + Quy trình 4 bước vàng.",
    extendedNotes:
      "Triển khai nhiệm vụ học thuật thực tế “Quan điểm đa thế hệ về ngày Tết của sinh viên xa nhà tại Hà Nội” qua 3 bước tương tác có kiểm chứng và biên tập độc lập, phân tích vòng lặp nhân quả giữa lạm dụng AI – bản quyền – ảo giác hiểu biết, cùng Infographic Nên làm / Không nên làm.",
    keywords: ["Đạo đức AI", "Chính sách ĐHQGHN", "Trích dẫn APA 7th", "6 Nguyên tắc"],
    metrics: [
      { label: "Khung chuẩn", value: "6 nguyên tắc · 4 bước vàng" },
      { label: "Cam kết", value: "100% kiểm chứng · 0% sao chép" },
    ],
    lesson:
      "AI là trợ giảng đắc lực, không phải người làm bài thay — minh bạch trích dẫn và luôn tư duy trước khi hỏi AI là ranh giới giữ vững bản lĩnh học thuật.",
    plateImage: withBasePath("/images/celestial/bai-6-libra.jpg"),
    plateAlt: "Bản khắc thiên văn chòm sao Thiên Bình cho Dự án 6",
    embedUrl: withBasePath("/docs/du-an-6.html"),
    externalUrl: withBasePath("/downloads/du-an-6.docx"),
    externalLabel: "Tải báo cáo gốc (.docx) ↓",
    deliverableType: "Báo cáo đạo đức học thuật, nhật ký ChatGPT & Infographic 4 bước",
  },
  {
    order: 7,
    code: "AST-07",
    slug: "du-an-7",
    zodiacId: "scorpio",
    longitude: 345,
    longitudeLabel: "345.0°",
    title: "Phân tích Diễn ngôn & Sắc thái Tin tức với AI (Gemini)",
    constellationSubtitle: "Thiên Yết · Phản biện & Chiều sâu",
    summary:
      "Ứng dụng Gemini với chiến lược 2 tầng Prompt (Cơ bản & Đào sâu) phân tích sắc thái tình cảm, từ khóa định hướng và góc nhìn phản biện trên 3 bài báo về lộ trình chuyển đổi xe máy điện tại Vành đai 1 Hà Nội 2026.",
    extendedNotes:
      "Đối chiếu 3 nguồn tin độc lập (VnExpress góc nhìn doanh nghiệp 04/12/2025, VnExpress đời sống tiêu dùng 06/04/2026 và Báo Tuổi Trẻ góc nhìn chính sách vĩ mô 02/12/2026), đồng thời trực tiếp phản biện lại nhận định “trung tính tuyệt đối” của AI để chứng minh vai trò tư duy độc lập của người đọc.",
    keywords: ["Phân tích diễn ngôn", "Gemini 2 tầng Prompt", "3 Nguồn báo chí", "Phản biện AI"],
    metrics: [
      { label: "Nguồn đối chiếu", value: "3 bài báo (2025–2026)" },
      { label: "Chiều sâu", value: "Phản biện độc lập kết quả AI" },
    ],
    lesson:
      "Không bao giờ chỉ đọc một nguồn tin duy nhất và không tin tuyệt đối vào kết luận của AI — kết hợp Prompt đào sâu với phản biện cá nhân mới nhìn thấu được tín hiệu diễn ngôn ẩn sau con chữ.",
    plateImage: withBasePath("/images/celestial/bai-7-scorpio.jpg"),
    plateAlt: "Bản khắc thiên văn chòm sao Thiên Yết cho Dự án 7",
    embedUrl: withBasePath("/docs/du-an-7.html"),
    externalUrl: withBasePath("/downloads/du-an-7.docx"),
    externalLabel: "Tải báo cáo gốc (.docx) ↓",
    deliverableType: "Báo cáo phân tích diễn ngôn báo chí & bảng đối chiếu 3 nguồn tin",
  },
];

export const REFLECTION_CONTENT: ReflectionContent = {
  summaryJourney:
    "Khép lại vòng tròn 360° qua 07 chòm sao bài tập của học phần Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo, mình đi từ những thao tác nền tảng nhất như chuẩn hóa 12 bước quản trị tệp tin (Xử Nữ) và khảo cứu 11 công trình Nhân học về người Mông (Nhân Mã), đến làm chủ kỹ thuật viết Prompt đa tầng (Bảo Bình), điều phối dự án Nhóm 06 trên hệ sinh thái số (Song Tử), đánh thức di sản Tranh Đông Hồ bằng AI tạo sinh (Sư Tử), thiết lập Bộ 6 nguyên tắc đạo đức học thuật (Thiên Bình) và phản biện diễn ngôn báo chí với Gemini (Thiên Yết).",
  coreLesson:
    "Bài học lớn nhất mình đúc kết được là AI thực sự chỉ trở thành người bạn đồng hành giàu cảm hứng khi đi cùng tư duy nhân văn và kỷ luật phản biện. Công nghệ có thể rút ngắn thời gian phác thảo, mở rộng góc nhìn và tổ chức tri thức nhanh chóng, nhưng việc chọn lọc nguồn tin học thuật, giữ hồn cốt văn hóa bản địa, kiểm chứng từng dữ kiện và chịu trách nhiệm cuối cùng trước tri thức luôn thuộc về con người.",
  futureDirection:
    "Khi đưa thiên cầu trở về 0° cho những học kỳ tiếp theo tại Khoa Nhân học (VNU-USSH), mình sẽ tiếp tục kết nối sự nhạy cảm trước các vấn đề văn hóa, lịch sử, nghệ thuật và đa dạng bản sắc với năng lực công nghệ số — khám phá những cách kể chuyện đa phương tiện mới mẻ giữa chữ viết, hình ảnh, âm thanh và AI mà vẫn giữ trọn vẹn tiếng nói chân thực của riêng mình.",
  closingQuote:
    "“Một chút mộng mơ, một chút công nghệ, vô vàn cách để sáng tạo — và mọi quỹ đạo công nghệ đều trở nên rực rỡ nhất khi quay quanh trục giá trị nhân văn.”",
  archiveUrl: "/projects",
  archiveLabel: "Xem lại toàn bộ Tinh đồ 07 Dự án Hoàng Đạo →",
};

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectEntry | null;
  next: ProjectEntry | null;
} {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length],
    next: PROJECTS[(idx + 1) % PROJECTS.length],
  };
}
