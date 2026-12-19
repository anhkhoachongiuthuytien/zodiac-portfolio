# MASTER SPEC — CELESTIAL ZODIAC OBSERVATORY PORTFOLIO (2026)

> **Mục đích tài liệu**: Đặc tả kiến trúc, đồ họa 3D, bố cục, typography, vật lý cuộn, chuyển cảnh, danh sách MCP và các GitHub repo tham khảo cho AI Coding Agent (Cursor, Claude Code, Windsurf, Antigravity, Codex) xây dựng website Portfolio chủ đề **Cung Hoàng Đạo & Đài Thiên Văn Vũ Trụ**.
>
> **Lưu ý**: Toàn bộ phần **Thông tin cá nhân, Nội dung dự án/bài tập và Link nhúng** được để ở **Phần 8 (cuối file)** dưới dạng khung trống để bạn điền vào sau (và ánh xạ trực tiếp sang `src/data/portfolio.ts`).

---

## 1. TRIẾT LÝ THIẾT KẾ & KỶ LUẬT CHỐNG "AI SLOP"

### 1.1. Ngôn ngữ thị giác (Museum-Grade Celestial Cartography)
- **Cảm hứng**: Bản đồ thiên văn cổ điển (antique star charts, vòng hỗn thiên nghi bằng đồng thau) kết hợp công nghệ đồ họa 3D WebGPU/WebGL 2026.
- **Bảng chất liệu**: Vàng đồng champagne (champagne brass), xanh đêm vũ trụ sâu (deep obsidian/indigo), ánh sao chuẩn vật lý bức xạ vật đen (blackbody star colors: xanh trắng O/B, vàng nắng G, cam K, đỏ dịu M), bụi tinh vân mịn.
- **Cấm tuyệt đối**:
  - Không dùng gradient tím–hồng neon kiểu SaaS đại trà.
  - Không dùng emoji làm icon giao diện.
  - Không lặp lại các ô card trắng bo tròn kiểu Bento giữa các trang.
  - Không ghép các khối hình học thô (`SphereGeometry`, `CapsuleGeometry`, `ConeGeometry`) để làm linh vật 12 cung hoàng đạo.

### 1.2. Khóa bảng màu theo không gian (Chống nhảy nền sáng)
- **Trang chủ (`/`) là trang DUY NHẤT dùng tông Sáng Bình Minh / Bản đồ sao giấy cổ**: nền ngà sáng ấm dịu (`OKLCH L ≈ 0.95`), đường kinh tuyến vàng đồng mảnh, chữ xanh đêm đậm (`WCAG >= 7:1`).
- **Toàn bộ `/projects`, các trang chi tiết `/projects/[slug]` và `/reflection`**: **KHÓA CHẶT tông Trời Đêm Vũ Trụ sâu tối thống nhất** (`OKLCH L <= 0.16`), chỉ biến thiên sắc độ tinh tế giữa xanh đêm, chàm tinh vân và đen obsidian — chữ luôn sáng rõ (`WCAG >= 7:1`).
- **Cấm tuyệt đối** chuyển sang nền trắng/kem ở bất kỳ mốc cuộn nào từ `/projects` trở đi. Trên `/reflection`, cảm giác hội tụ bình minh được tạo bằng **quầng hào quang nhật thực vàng đồng (Solar Corona) chiếu từ mép trên xuống nền trời đêm sâu**.
- Mọi biến thiên sắc độ nền và Navbar phải nội suy mượt liên tục theo `scrollProgress`, không giật cục bằng state bật/tắt đột ngột.

### 1.3. Tối giản nút bấm (Zero Button Clutter)
- **Thanh điều hướng duy nhất**: 3 chữ phẳng không khung viền: `Khởi hành` · `Bản đồ sao` · `Tổng kết` (chỉ có 1 đường cung sao mảnh `1px` phía dưới mục đang đứng; bỏ sạch khung viền hộp `focus` cứng).
- **Thước kinh độ hoàng đạo mép phải (`0° → 360°`)**: 1 vạch mảnh hiển thị góc kinh độ + chòm sao hiện tại, cho phép kéo trực tiếp để trượt nhanh.
- **Trang chi tiết**: Chỉ có 1 dòng chữ mảnh `← Bản đồ sao` ở góc trên trái và tên dự án trước/sau ở cuối trang.
- **Không** đặt thanh toolbar chọn 3 mức 3D, nút đổi theme, nút bật/tắt chế độ đọc hay hàng nút filter lặp lại. Hiệu năng tự động thích ứng (`>= 55 FPS`, giới hạn `dpr <= 2`, tự giảm hiệu ứng khi `prefers-reduced-motion`).

---

## 2. STACK CÔNG NGHỆ 2026, CẤU HÌNH MCP & DANH SÁCH REPO THAM KHẢO

### 2.1. Stack cốt lõi
- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript.
- **Styling**: Tailwind CSS v4 (hệ màu OKLCH).
- **3D & Shaders**: Three.js (r170+, hỗ trợ WebGPU + TSL có WebGL2 fallback) + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing` (Bloom dịu).
- **Motion & Scroll**: GSAP 3 (`ScrollTrigger`, `Flip`) + Lenis (`lerp: 0.085`) + Motion.

### 2.2. Cấu hình `mcp.json` khuyến nghị (Cursor / Claude Code / Windsurf)
```json
{
  "mcpServers": {
    "magicui": {
      "command": "npx",
      "args": ["-y", "@magicuidesign/mcp@latest"]
    },
    "shadcn": {
      "command": "npx",
      "args": ["shadcn@latest", "mcp"]
    },
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    },
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    },
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@latest"]
    }
  }
}
```
- **Component Registries trong `components.json`**:
  - `@magicui`: `https://magicui.design/r/{name}.json` — Repo: `https://github.com/magicuidesign/mcp`
  - `@react-bits`: `https://reactbits.dev/r/{name}.json` — Repo: `https://github.com/DavidHDev/react-bits`
  - Tham khảo thêm Magic MCP: `https://github.com/21st-dev/magic-mcp`
  - Docs MCP: `https://github.com/mcp` (`@upstash/context7-mcp`)
  - Test & Audit MCP: `https://github.com/microsoft/playwright-mcp` và `https://github.com/mcp/chromedevtools/chrome-devtools-mcp`

### 2.3. Bản đồ GitHub Repos & Kho Model 3D (Đã xác thực)

| Nhóm chức năng | Nguồn / Repo | Ứng dụng cụ thể trong dự án |
| :--- | :--- | :--- |
| **Bầu trời sao, Chòm sao RA/Dec & 5 loại Tinh vân** | `https://github.com/CK42BB/procedural-stars-threejs` | Kiến trúc 7 lớp `AdditiveBlending` chỉ tốn 5–8 draw calls: Sky Dome, màu sao blackbody chuẩn khoa học, Milky Way FBM, Nebula, Nhật thực, Sao băng, đường nối chòm sao RA/Dec (WebGPU + WebGL2 fallback). |
| **Bản đồ sao Cartography WebGL** | `https://github.com/bryancurran/celestial-cartography` | Tọa độ sao 3D thực, độ sáng biểu kiến logarit, đường kẻ nối các ngôi sao nổi bật trong 3D và giao diện đọc thông số thiên văn (reticle readout). |
| **Thiên hà Three.js + WebGPU + TSL** | `https://github.com/craftlinks/three-tsl-webgpu` | Mô phỏng dải thiên hà tương tác bằng Three.js TSL/WebGPU. |
| **Galaxy Shader + GSAP Camera (R3F)** | `https://github.com/sugaith/react-three-fiber-shader-galaxy` | Hạt ngân hà procedural GLSL kết hợp animation camera GSAP trong React Three Fiber. |
| **Space Portfolio + Solar Corona** | `https://github.com/abhay-byte/threejs_portfolio` | Shader hành tinh quỹ đạo, hào quang mặt trời (solar corona flares) cho trang `/reflection`, bụi sáng và sao băng. |
| **Kho Model 3D `.glb` CC0 (Linh vật Hoàng đạo)** | `https://poly.pizza/`<br>`https://poly.pizza/m/3XAJojWxSWz` (Lion)<br>`https://poly.pizza/search/Scorpion` (Scorpion, Crab, Snake)<br>`https://poly.pizza/search/Sea%20Life` (Fish/Pisces, Crab/Cancer) | Tải các file `.glb` thật vào `public/models/`, tuyệt đối không ghép khối cầu/trụ. |
| **Dòng chảy chất lỏng / Bụi sáng theo chuột** | `https://github.com/paveldogreat/WebGL-Fluid-Simulation` | Tạo hiệu ứng vệt bụi sao / dòng năng lượng tinh vân lướt theo con trỏ chuột. |
| **Biến dạng ảnh WebGL theo cuộn & hover** | `https://github.com/martinlaxenaire/curtainsjs`<br>`https://github.com/ivanalbizu/WEBGL-texture-Hover/blob/main/README_EN.md`<br>`https://github.com/Creative-Srijon/WebGL-Distortion-Hover-Effects` | Hiệu ứng khúc xạ ánh sao và uốn sóng mượt trên ảnh minh họa chòm sao khi rê chuột & cuộn. |
| **React Shaders & Hệ sinh thái R3F** | `https://github.com/paper-design/shaders`<br>`https://github.com/pmndrs/react-three-fiber`<br>`https://github.com/pmndrs/react-postprocessing` | Render 3D ổn định trong React 19 và hậu kỳ Bloom nhẹ cho các ngôi sao sáng. |
| **Cuộn mượt & Micro-interaction UI** | `https://github.com/darkroomengineering/lenis`<br>`https://github.com/DavidHDev/react-bits`<br>`https://github.com/ibelick/motion-primitives` | Vật lý cuộn đầm tay, hiệu ứng chữ, magnetic drift và đường nét SVG mảnh. |
| **Tối ưu hiệu năng Web** | `https://github.com/zakky8/web-optimization` | Tối ưu bundle, lazy-load `.glb` theo route, giữ ổn định `>= 55 FPS`. |

---

## 3. HỆ THỐNG 3D VŨ TRỤ & 12 CUNG HOÀNG ĐẠO (3 LỚP KỸ THUẬT)

Đặt **1 `<CelestialCanvas />` cố định duy nhất** trong `app/layout.tsx` (`fixed inset-0 z-0 pointer-events-none`). Canvas **không bao giờ bị unmount/remount** khi chuyển route; nhận `targetLongitude`, `activeZodiac`, `scrollVelocity`, `transitionProgress` qua store (`zustand`).

### 3.1. Kiến trúc 3 lớp sinh động
1. **Lớp A — Model 3D `.glb` thật (`CelestialModelRig.ts`)**:
   - Nạp lazy các file `.glb` trong `public/models/` (Vòng cầu Hỗn thiên nghi, Sư Tử, Bò Cạp, Cua, Song Ngư, Cân Thiên Bình, Bạch Dương...) bằng `useGLTF` + `SkeletonUtils.clone`.
   - Phủ vật liệu thống nhất kiểu điêu khắc thiên văn (đồng thau mờ / thủy tinh ánh sao + Fresnel rim light vàng nhạt/xanh băng) để hòa quyện với không gian, không bị màu nhựa đồ chơi.
   - Chuyển động lơ lửng trọng lực thấp + xoay nghiêng nhẹ theo con trỏ chuột và `scrollVelocity`.
2. **Lớp B — Bản khắc Thiên văn 2.5D Shader (`ZodiacPlate25D.ts`)**:
   - Với các chòm sao có đường nét phức tạp (Xử Nữ, Nhân Mã, Bảo Bình, Song Tử, Ma Kết, Kim Ngưu), dựng minh họa khắc nét bản đồ sao độ phân giải cao (`1024×1024`) lên lưới `PlaneGeometry(w, h, 32, 16)`.
   - Chạy GLSL shader uốn trôi mềm + ánh sao lấp lánh dọc nét khắc + `uPointerWorld` (con trỏ chuột đóng vai trò đèn soi làm sáng rõ đường chòm sao khi rê gần).
3. **Lớp C — Procedural GPU Shaders (`StarfieldEngine.ts`, `ConstellationLines.ts`, `ArmillaryRings.ts`)**:
   - **3.000+ ngôi sao `InstancedMesh` / `Points`**: màu sắc phân bố theo nhiệt độ quang phổ thực (76% M đỏ dịu, 12% K cam ấm, 8% G vàng nhạt, 4% O/B/A xanh trắng), nhấp nháy nhẹ không đồng pha.
   - **Đường nối chòm sao tương tác**: khi rê chuột gần các ngôi sao chính của chòm sao đang hoạt động, các đường mảnh phát sáng tự vẽ nối liền nhau theo thứ tự RA/Dec.
   - **Vòng Hỗn Thiên Nghi 3D (Armillary Rings)**: 3 vòng kim tuyến mảnh có khắc độ `0°–360°` xoay chậm ở hậu cảnh và tăng tốc xoay theo vận tốc cuộn Lenis.
   - **Sao băng & Bụi tinh vân**: 1–2 vệt sao băng mảnh lướt ngẫu nhiên mỗi 8–12 giây; bụi tinh vân trôi chậm tạo chiều sâu.

### 3.2. Bảng Tham chiếu 12 Cung Hoàng Đạo (Để ánh xạ vào các trang)

| # | Cung Hoàng Đạo | Tên Latin | Ký hiệu | Nguyên tố | Kinh độ | Sắc độ điểm nhấn (OKLCH Accent) |
| :-: | :--- | :--- | :-: | :--- | :-: | :--- |
| 1 | Bạch Dương | Aries | ♈ | Lửa | `0° – 30°` | Hổ phách đồng ấm |
| 2 | Kim Ngưu | Taurus | ♉ | Đất | `30° – 60°` | Ngọc lục bảo trầm |
| 3 | Song Tử | Gemini | ♊ | Khí | `60° – 90°` | Vàng bạc ánh trăng |
| 4 | Cự Giải | Cancer | ♋ | Nước | `90° – 120°` | Bạc ngọc trai dịu |
| 5 | Sư Tử | Leo | ♌ | Lửa | `120° – 150°` | Vàng kim nhật thực |
| 6 | Xử Nữ | Virgo | ♍ | Đất | `150° – 180°` | Xanh lục xô thơm |
| 7 | Thiên Bình | Libra | ♎ | Khí | `180° – 210°` | Lam thiên thanh nhạt |
| 8 | Thiên Yết | Scorpio | ♏ | Nước | `210° – 240°` | Đỏ rượu vang thẫm & Lam băng |
| 9 | Nhân Mã | Sagittarius | ♐ | Lửa | `240° – 270°` | Xanh lam hoàng gia & Đồng |
| 10 | Ma Kết | Capricorn | ♑ | Đất | `270° – 300°` | Xám đá phiến & Vàng cổ |
| 11 | Bảo Bình | Aquarius | ♒ | Khí | `300° – 330°` | Xanh lơ tinh vân (Cyan dịu) |
| 12 | Song Ngư | Pisces | ♓ | Nước | `330° – 360°` | Lam ngọc biển sâu |

---

## 4. ĐẶC TẢ BỐ CỤC ĐA DẠNG TỪNG TRANG (KHÔNG LẶP CÔNG THỨC)

### 4.1. Trang Chủ (`/`) — Đài Thiên Văn Bình Minh (`0° Xuân Phân`, Tông Sáng)
- **Màn mở đầu (`100vh`)**:
  - Vòng tròn 12 Cung Hoàng Đạo 3D xoay chậm sau tiêu đề khổ lớn `[TÊN CHỦ SỞ HỮU]` + phụ đề thông số ngắn + `[CÂU TRÍCH DẪN]`.
  - Rê chuột quanh vòng hoàng đạo làm sáng tên từng cung và hiện mờ hình khắc chòm sao tương ứng.
  - Không có nút CTA to; chỉ có 1 đường chỉ thiên văn dọc mảnh rung nhẹ ở đáy báo hiệu cuộn xuống.
- **Phần Hồ sơ (Không card bo tròn, không trùng ảnh)**:
  - Bố cục tạp chí 2 cột bất đối xứng: cột trái dính (`sticky`) chứa khung kính thông số định danh + tọa độ; cột phải lần lượt hiển thị các mục hồ sơ cá nhân, đan xen bởi **1 dải con số hành trình khổ lớn** (ví dụ: `07 dự án · 12 chòm sao · 360°`) và **1 ảnh bản đồ sao trải ngang rộng (wide parallax break)** để cắt nhịp đọc.

### 4.2. Trang Danh Sách Dự Án (`/projects`) — Bản Đồ Sao (`0° → 360°`, Tông Đêm Sâu)
- **Cấm lặp lại kiểu 2 cột "trái ảnh – phải chữ" giống nhau**. Áp dụng **7 nhịp dàn trang riêng biệt** nối nhau dọc theo trục kinh độ (mọi ảnh có hiệu ứng khúc xạ ánh sao + nghiêng 3D nhẹ khi hover; click thẳng vào mẫu vật để mở trang):
  1. **Mục 1**: **Banner điện ảnh rộng gần toàn màn hình**, chữ đặt ở góc dưới trái, rê chuột chạy tia sáng mảnh dọc viền.
  2. **Mục 2 & Mục 3**: Xếp **bất đối xứng so le 2 tỷ lệ khác hẳn nhau** — Mục 2 dạng **khung dọc cao kiểu áp phích triển lãm** (kèm 3 chỉ số nổi bật), Mục 3 dạng **khung ngang lệch phải** chạy parallax lệch tốc độ khi cuộn.
  3. **Mục 4**: **Dải trải ngang toàn khung** nối các điểm sáng ngôi sao đại diện cho công cụ/quy trình, rê chuột làm sáng tia nối liền mạch.
  4. **Mục 5**: **Gallery trung tâm khổ lớn** — hình ảnh ở giữa, tiêu đề lớn vắt ngang tạo chiều sâu, có quầng hào quang vàng đồng dịu dịch chuyển theo con trỏ chuột.
  5. **Mục 6**: **Khung đối xứng tối giản** — nền tối sâu kết hợp **đèn rọi con trỏ (soft spotlight)** soi nổi chi tiết chìm và chòm sao nguyên tắc bao quanh.
  6. **Mục 7**: **Khung chia đôi tương phản 2 luồng màu (Nhật thực ấm vs. Nguyệt thực lạnh)** — rê chuột sang bên nào thì bên đó sáng nổi lên.
- **Thước kinh độ mép phải**: Nhảy đúng theo góc độ của từng dự án (`0° → 360°`), không bị kẹt 1 số cố định.

### 4.3. Các Trang Chi Tiết Dự Án (`/projects/[slug]`, Tông Đêm Sâu)
- Mở đầu bằng **Hero chòm sao chủ đạo** (tiêu đề lớn + cột chú thích rìa Marginalia: mã mục, cung hoàng đạo, góc kinh độ, từ khóa chuyên môn).
- Có thể thêm **1 chi tiết tương tác nhẹ không nút bấm** (rê chuột soi chòm sao, kéo vạch so sánh hoặc trượt ngang lộ trình) tùy theo nội dung thực tế sẽ điền ở Phần 8.
- Bên dưới là **khung hiển thị nội dung/tài liệu gốc** (hỗ trợ nhúng trực tiếp Google Drive `<iframe>` `/preview` gắn `data-lenis-prevent`, độ tương phản sạch, không bị canvas 3D che chữ hay cản cuộn).

### 4.4. Trang Tổng Kết (`/reflection`) — Hội Tụ 12 Chòm Sao (`360° → 0°`, Tông Đêm Sâu)
- Văn bản tự sự biên tập liền mạch có chữ cái mở đầu **Drop Cap**, ảnh toàn chiều rộng chạy parallax và **Danh sách các dấu mốc chòm sao** (rê chuột dịch phải `8px` và sáng màu accent chòm sao đó).
- Cuối trang hiện **quầng sáng nhật thực vàng đồng (Solar Corona)** từ mép trên chiếu dịu xuống nền trời đêm sâu + câu trích dẫn lớn căn giữa + 1 dòng chữ chạm duy nhất `Quay về Điểm Xuân Phân · 0°` (không khung nút).

---

## 5. HỆ THỐNG KIỂU CHỮ TIẾNG VIỆT (TYPOGRAPHY) & 6 HIỆU ỨNG CHỮ

### 5.1. Hệ phông 3 giọng điệu (`next/font/google`)
- **Display / Tiêu đề & Trích dẫn**: `Cormorant Garamond` (`400, 500, 600` + `italic`) — đan xen **chữ đứng + chữ nghiêng (Italic)** trong cùng 1 tiêu đề.
- **Body / Nội dung đọc**: `Be Vietnam Pro` (`300, 400, 500`), cỡ `17px–18px`, `line-height: 1.75`, độ rộng cột đọc `58ch–64ch`.
- **Telemetry / Chỉ số thiên văn**: `JetBrains Mono` (`tabular-nums`, `letter-spacing: 0.14em`, `11px–12px`).
- **Luật bảo vệ 100% dấu tiếng Việt**: Display bắt buộc `line-height: 1.18–1.24` và mọi wrapper `overflow-hidden` dùng cho mask reveal bắt buộc có `padding-top: 0.14em; padding-bottom: 0.16em` để không bao giờ cắt dấu mũ/dấu nặng (`ậ, ế, ồ, ử, ợ`).

### 5.2. 6 Hiệu ứng chữ phân bổ riêng từng khu vực (`once: true`)
1. **Starlight Word-by-Word Reveal + Gold Sheen (Hero `/`)**: Từng từ nổi lên êm (`translateY(105%) → 0%`, `power3.out`, stagger `0.07s`) kèm vệt ánh sáng vàng đồng dịu lướt ngang qua `background-clip: text`.
2. **Telemetry Character Decode (Metadata đầu trang)**: Dòng tọa độ/định danh giải mã số và ký tự êm trong `0.6s` đúng 1 lần khi vào trang.
3. **Scroll-Scrubbed Reading Light (Hồ sơ `/` & Tự sự `/reflection`)**: Từng đoạn chữ sáng mượt từ `opacity: 0.28 → 1.0` theo vị trí đọc giữa màn hình.
4. **Interactive Ghost Degree Watermarks (`/projects`)**: Con số kinh độ siêu lớn (`clamp(5.5rem, 13vw, 11rem)`) nét viền mảnh (`-webkit-text-stroke: 1px`, mờ `0.10`) trôi parallax chậm phía sau và bừng sáng khi hover vào dự án.
5. **Horizon Clip-Path Wipe (Hero trang chi tiết)**: Đường chân trời quét mở lộ tiêu đề bài mượt mà.
6. **Liquid Star-Arc Underline & Magnetic Drift (Link toàn site)**: Hover vào link chữ vẽ đường cung mảnh SVG `1px` từ trái sang phải kèm lực hút magnetic nhẹ `3–4px`.

---

## 6. VẬT LÝ CUỘN LENIS & CHUYỂN CẢNH 3 HƯỚNG (ZERO FLASH / ZERO JUMP)

### 6.1. Cuộn mượt Lenis + GSAP ScrollTrigger
- Cấu hình `lerp: 0.085`, đồng bộ vòng lặp `gsap.ticker` (`gsap.ticker.lagSmoothing(0)`).
- **Bắt buộc** gắn `data-lenis-prevent` cho mọi khung `<iframe>` để cuộn bên trong tài liệu mượt 100%.
- Truyền `scrollVelocity` (đã làm mịn) vào `<CelestialCanvas />`: cuộn nhanh làm vòng hỗn thiên nghi xoay mạnh hơn và sao/bụi tinh vân trôi nhanh theo hướng cuộn; dừng cuộn thì dịu về trạng thái lơ lửng.
- **Parallax 3 tầng**: số kinh độ nền (`0.85x`), chữ chính (`1.0x`), ảnh minh họa (`1.06x` + nghiêng nhẹ tối đa `±1.2deg` theo vận tốc cuộn rồi hồi về `0deg`).

### 6.2. Chuyển cảnh 3 pha mượt (`0.65s`, `power2.inOut`)
- Bọc ứng dụng trong `<CelestialTransitionProvider>` + `<CelestialLink>` (hỗ trợ nút Back/Forward của trình duyệt). `<CelestialCanvas />` không bao giờ bị reload.
- **3 pha đồng bộ**:
  1. *Rời trang (`0 → 0.30s`)*: `lenis.stop()`, nội dung cũ trượt nhẹ `24px` + mờ êm, lớp **màn bụi sao mờ độ sâu (starlight depth veil + blur mịn)** che gọn thời điểm chuyển route, camera 3D bắt đầu xoay/lướt sang `targetLongitude` mới.
  2. *Đổi route ẩn (`0.30s`)*: gọi `router.push()`, đợi trang mới mount rồi ép `lenis.scrollTo(0, { immediate: true })` + `window.scrollTo(0, 0)` **trước khi** mở màn để tuyệt đối không nhảy vị trí cuộn.
  3. *Vào trang mới (`0.30s → 0.65s`)*: màn bụi sao tan dần, nội dung mới nổi lên êm (`translateY(24px → 0)`, `opacity: 0 → 1`, `power3.out`), chạy `ScrollTrigger.refresh()` và `lenis.start()`.
- **3 hướng chuyển cảnh**:
  - **Warp Zoom vào Chòm sao** (`/` → `/projects` → `/projects/[slug]`): camera tiến nhẹ vào chòm sao, sao kéo vệt nhẹ.
  - **Orbital Pan lướt ngang** (giữa các trang chi tiết): nội dung trượt ngang `±32px` kèm vệt sáng quỹ đạo quét ngang.
  - **Eclipse Return** (vào `/reflection` và về `/`): mở dịu từ trên xuống kèm quầng sáng mảnh.
- Tôn trọng `prefers-reduced-motion` (tự rút về fade `0.2s`, tắt parallax/skew/decode).

---

## 7. LỘ TRÌNH 4 PHIÊN CHẠY CHO AGENT (CHỐNG CONTEXT ROT)

> **Kinh nghiệm thực chiến**: Không dồn cả 4 phần vào 1 phiên chat duy nhất. Hãy mở **4 phiên chat mới lần lượt**, mỗi phiên tag `@AGENT_ZODIAC_PORTFOLIO_MASTER_SPEC.md` và chạy đúng 1 mốc sau:

1. **Phiên 1 — Khung dự án, Bảng màu khóa chuẩn & Bố cục 10 trang đa dạng**:
   - Dựng Next.js 16 + Tailwind v4 OKLCH, cấu trúc route, khóa tông sáng duy nhất ở `/` và tông đêm sâu từ `/projects` trở đi, dựng 7 nhịp bố cục khác nhau trên `/projects`, thanh đo kinh độ `0°→360°`, và gắn dữ liệu từ **Phần 8**.
   - *Nghiệm thu*: `npm run build` 0 lỗi, chụp Playwright MCP kiểm tra 0 lỗi chữ mờ/nhảy nền sáng.
2. **Phiên 2 — Hệ 3D Vũ trụ & 12 Cung Hoàng Đạo 3 lớp (`<CelestialCanvas />`)**:
   - Tải model `.glb` thật vào `public/models/` (cấm ghép khối thô), dựng Lớp A/B/C theo `CK42BB/procedural-stars-threejs` & `bryancurran/celestial-cartography`, đặt cố định ở `app/layout.tsx`.
   - *Nghiệm thu*: 0 lỗi WebGL/404, chụp Playwright MCP kiểm tra cận cảnh từng linh vật & chòm sao không cắt mép, không che chữ.
3. **Phiên 3 — Typography Tiếng Việt & 6 Hiệu ứng Chữ**:
   - Cài `Cormorant Garamond` + `Be Vietnam Pro` + `JetBrains Mono`, áp 6 hiệu ứng chữ riêng từng trang, bảo vệ 100% dấu tiếng Việt.
   - *Nghiệm thu*: chụp Playwright MCP Desktop & Mobile xác nhận 0 cắt dấu, tương phản `>= 7:1`.
4. **Phiên 4 — Vật lý Cuộn Lenis, Chuyển cảnh 3 hướng & Kiểm thử cuối**:
   - Gắn Lenis (`data-lenis-prevent` cho `<iframe>`), nối `scrollVelocity` vào `<CelestialCanvas />`, dựng `<CelestialTransitionProvider>` 3 pha không chớp/không nhảy scroll.
   - *Nghiệm thu*: Playwright MCP + Chrome DevTools MCP bấm chuyển liên tiếp qua tất cả route + Back/Forward + cuộn trong `<iframe>`, xác nhận `>= 55 FPS`, 0 lỗi console.

---

## 8. KHU VỰC ĐIỀN NỘI DUNG & THÔNG TIN CÁ NHÂN *(ĐỂ SAU)*

> Khi sẵn sàng, bạn chỉ cần điền thông tin thật vào các mục `[...]` bên dưới (hoặc trực tiếp trong `src/data/portfolio.ts`) rồi lưu file lại.

### 8.1. Thông tin chủ sở hữu
- **Họ và tên**: `[ĐIỀN HỌ TÊN]`
- **Mã định danh / MSV / Chức danh**: `[ĐIỀN MÃ / CHỨC DANH]`
- **Đơn vị / Trường / Lớp / Ngành**: `[ĐIỀN ĐƠN VỊ / TRƯỜNG / LỚP / NGÀNH]`
- **Tên học phần / Chủ đề Portfolio**: `[ĐIỀN TÊN HỌC PHẦN HOẶC CHỦ ĐỀ]`
- **Cung Hoàng Đạo cá nhân (tùy chọn làm tâm điểm trang chủ)**: `[ĐIỀN CUNG HOÀNG ĐẠO]`
- **Câu trích dẫn / Tuyên ngôn cá nhân**: `[ĐIỀN CÂU TRÍCH DẪN]`
- **Ảnh đại diện / Ảnh minh họa cá nhân (nếu có)**: `[ĐƯỜNG DẪN ẢNH HOẶC ĐỂ TRỐNG]`

### 8.2. Các mục Hồ sơ trên Trang chủ (`/`)
- **Mục 1 (ví dụ: Giới thiệu / Mục tiêu học tập)**: `[ĐIỀN NỘI DUNG]`
- **Mục 2 (ví dụ: Định hướng phát triển)**: `[ĐIỀN NỘI DUNG]`
- **Mục 3 (ví dụ: Sở thích / Dấu ấn cá nhân)**: `[ĐIỀN NỘI DUNG]`
- **Mục 4 (ví dụ: Mục tiêu Portfolio)**: `[ĐIỀN NỘI DUNG]`

### 8.3. Danh sách Dự án / Bài tập (Gắn với từng Cung Hoàng Đạo)

| STT | Slug | Cung Hoàng Đạo & Kinh độ | Tên Dự án / Bài tập | Tóm tắt 1–2 dòng | Từ khóa / Chỉ số nổi bật | Link nhúng gốc (`<iframe>` `/preview` hoặc URL) |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `bai-1` | `Xử Nữ · 30°` | `[TÊN DỰ ÁN 1]` | `[TÓM TẮT]` | `[CHỈ SỐ / CÔNG CỤ]` | `[LINK NHÚNG]` |
| 2 | `bai-2` | `Nhân Mã · 90°` | `[TÊN DỰ ÁN 2]` | `[TÓM TẮT]` | `[CHỈ SỐ / CÔNG CỤ]` | `[LINK NHÚNG]` |
| 3 | `bai-3` | `Bảo Bình · 150°` | `[TÊN DỰ ÁN 3]` | `[TÓM TẮT]` | `[CHỈ SỐ / CÔNG CỤ]` | `[LINK NHÚNG]` |
| 4 | `bai-4` | `Song Tử · 210°` | `[TÊN DỰ ÁN 4]` | `[TÓM TẮT]` | `[CHỈ SỐ / CÔNG CỤ]` | `[LINK NHÚNG]` |
| 5 | `bai-5` | `Sư Tử · 255°` | `[TÊN DỰ ÁN 5]` | `[TÓM TẮT]` | `[CHỈ SỐ / CÔNG CỤ]` | `[LINK NHÚNG]` |
| 6 | `bai-6` | `Thiên Bình · 300°` | `[TÊN DỰ ÁN 6]` | `[TÓM TẮT]` | `[CHỈ SỐ / CÔNG CỤ]` | `[LINK NHÚNG]` |
| 7 | `bai-7` | `Thiên Yết · 345°` | `[TÊN DỰ ÁN 7]` | `[TÓM TẮT]` | `[CHỈ SỐ / CÔNG CỤ]` | `[LINK NHÚNG]` |

### 8.4. Nội dung Trang Tổng kết (`/reflection`)
- **Đoạn mở đầu (Drop Cap)**: `[ĐIỀN NỘI DUNG TỔNG KẾT PHẦN 1]`
- **Đoạn chiêm nghiệm chính**: `[ĐIỀN NỘI DUNG TỔNG KẾT PHẦN 2]`
- **Định hướng chặng đường tiếp theo**: `[ĐIỀN NỘI DUNG TỔNG KẾT PHẦN 3]`
- **Liên kết thư mục gốc / Tài liệu tham khảo (nếu có)**: `[ĐIỀN LINK]`
