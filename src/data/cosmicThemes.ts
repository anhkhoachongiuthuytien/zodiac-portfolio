import { type ZodiacId } from "./zodiac";

export interface CosmicTheme {
  id: ZodiacId;
  realmNameVi: string;
  /** Deep cosmic base background (strictly dark L <= 0.15 for WCAG >= 9:1) */
  bgHex: string;
  /** Subtle radial nebula wash in CSS layer */
  auraCenterCss: string;
  auraEdgeCss: string;
  /** Translucent telescope glass panel tint */
  glassCss: string;
  glassStrongCss: string;
  /** Alloy metal color for rings, borders, compass & engraved accents */
  metalHex: string;
  metalLineCss: string;
  metalLineStrongCss: string;
  /** 3D WebGL FBM Nebula shader colors (lerped smoothly per frame) */
  nebulaBaseHex: string;
  nebulaMidHex: string;
  nebulaDustHex: string;
}

export const COSMIC_THEMES: Record<ZodiacId, CosmicTheme> = {
  // 1. Bạch Dương — Solar Ember Flare (Đỏ Hổ Phách & Than Núi Lửa)
  aries: {
    id: "aries",
    realmNameVi: "Bão Mặt Trời Hổ Phách",
    bgHex: "#100907",
    auraCenterCss: "rgba(214, 118, 56, 0.24)",
    auraEdgeCss: "rgba(86, 34, 18, 0.14)",
    glassCss: "rgba(24, 14, 10, 0.80)",
    glassStrongCss: "rgba(18, 10, 8, 0.92)",
    metalHex: "#ea9c5e",
    metalLineCss: "rgba(234, 156, 94, 0.28)",
    metalLineStrongCss: "rgba(234, 156, 94, 0.58)",
    nebulaBaseHex: "#2e120a",
    nebulaMidHex: "#6e2c14",
    nebulaDustHex: "#df8b4a",
  },

  // 2. Kim Ngưu — Forest Emerald Nebula (Tinh Vân Lục Bảo Trầm)
  taurus: {
    id: "taurus",
    realmNameVi: "Tinh Vân Lục Bảo Cổ",
    bgHex: "#06100b",
    auraCenterCss: "rgba(86, 178, 128, 0.22)",
    auraEdgeCss: "rgba(20, 68, 46, 0.14)",
    glassCss: "rgba(10, 24, 17, 0.80)",
    glassStrongCss: "rgba(7, 18, 13, 0.92)",
    metalHex: "#7fd4a4",
    metalLineCss: "rgba(127, 212, 164, 0.28)",
    metalLineStrongCss: "rgba(127, 212, 164, 0.58)",
    nebulaBaseHex: "#0a281a",
    nebulaMidHex: "#1b583d",
    nebulaDustHex: "#7cd1a0",
  },

  // 3. Song Tử (du-an-4) — Lunar Platinum & Pearl (Kinh Tuyến Bạc Ánh Trăng)
  gemini: {
    id: "gemini",
    realmNameVi: "Kinh Tuyến Bạc Nguyệt Thực",
    bgHex: "#0c0e13",
    auraCenterCss: "rgba(216, 224, 238, 0.19)",
    auraEdgeCss: "rgba(96, 106, 128, 0.15)",
    glassCss: "rgba(19, 22, 30, 0.80)",
    glassStrongCss: "rgba(14, 16, 22, 0.92)",
    metalHex: "#e0e5f0",
    metalLineCss: "rgba(224, 229, 240, 0.26)",
    metalLineStrongCss: "rgba(224, 229, 240, 0.58)",
    nebulaBaseHex: "#1d222e",
    nebulaMidHex: "#464f63",
    nebulaDustHex: "#d5dce8",
  },

  // 4. Cự Giải — Pearl Sea-Mist Nebula (Sương Ngọc Trai Biển Đêm)
  cancer: {
    id: "cancer",
    realmNameVi: "Sương Ngọc Trai Thủy Triều",
    bgHex: "#070f15",
    auraCenterCss: "rgba(154, 198, 224, 0.22)",
    auraEdgeCss: "rgba(38, 72, 98, 0.16)",
    glassCss: "rgba(12, 22, 31, 0.80)",
    glassStrongCss: "rgba(9, 16, 24, 0.92)",
    metalHex: "#b6d8ec",
    metalLineCss: "rgba(182, 216, 236, 0.28)",
    metalLineStrongCss: "rgba(182, 216, 236, 0.58)",
    nebulaBaseHex: "#10283a",
    nebulaMidHex: "#2d5a78",
    nebulaDustHex: "#b8d7eb",
  },

  // 5. Sư Tử (du-an-5) — Helios Imperial Solar Eclipse (Nhật Thực Hoàng Kim)
  leo: {
    id: "leo",
    realmNameVi: "Nhật Thực Hoàng Kim",
    bgHex: "#110c05",
    auraCenterCss: "rgba(240, 190, 82, 0.26)",
    auraEdgeCss: "rgba(118, 78, 20, 0.16)",
    glassCss: "rgba(26, 19, 9, 0.80)",
    glassStrongCss: "rgba(20, 14, 7, 0.92)",
    metalHex: "#f2c661",
    metalLineCss: "rgba(242, 198, 97, 0.30)",
    metalLineStrongCss: "rgba(242, 198, 97, 0.62)",
    nebulaBaseHex: "#2e1f09",
    nebulaMidHex: "#6f4914",
    nebulaDustHex: "#ecc05d",
  },

  // 6. Xử Nữ (du-an-1 & Chòm sao bản mệnh) — Soft Pastel Sky Nebula (Tinh Vân Xanh Pastel)
  virgo: {
    id: "virgo",
    realmNameVi: "Tinh Vân Xanh Pastel",
    bgHex: "#091520",
    auraCenterCss: "rgba(162, 218, 248, 0.28)",
    auraEdgeCss: "rgba(86, 152, 198, 0.18)",
    glassCss: "rgba(13, 28, 42, 0.80)",
    glassStrongCss: "rgba(9, 21, 32, 0.92)",
    metalHex: "#a8e0fa",
    metalLineCss: "rgba(168, 224, 250, 0.30)",
    metalLineStrongCss: "rgba(168, 224, 250, 0.64)",
    nebulaBaseHex: "#0f2538",
    nebulaMidHex: "#31678f",
    nebulaDustHex: "#a8e0fa",
  },

  // 7. Thiên Bình (du-an-6) — Ultramarine Cobalt Twilight (Hoàng Hôn Lam Biếc)
  libra: {
    id: "libra",
    realmNameVi: "Hoàng Hôn Lam Biếc",
    bgHex: "#060b1c",
    auraCenterCss: "rgba(104, 156, 245, 0.25)",
    auraEdgeCss: "rgba(28, 56, 128, 0.18)",
    glassCss: "rgba(10, 18, 42, 0.80)",
    glassStrongCss: "rgba(7, 13, 32, 0.92)",
    metalHex: "#8fbaff",
    metalLineCss: "rgba(143, 186, 255, 0.28)",
    metalLineStrongCss: "rgba(143, 186, 255, 0.60)",
    nebulaBaseHex: "#0c1b47",
    nebulaMidHex: "#1f428a",
    nebulaDustHex: "#8ab5fa",
  },

  // 8. Thiên Yết (du-an-7) — Antares Blood-Moon Eclipse (Nguyệt Thực Đỏ Antares)
  scorpio: {
    id: "scorpio",
    realmNameVi: "Nguyệt Thực Đỏ Antares",
    bgHex: "#140609",
    auraCenterCss: "rgba(226, 86, 82, 0.26)",
    auraEdgeCss: "rgba(108, 22, 34, 0.18)",
    glassCss: "rgba(29, 10, 15, 0.80)",
    glassStrongCss: "rgba(22, 7, 11, 0.92)",
    metalHex: "#f07c74",
    metalLineCss: "rgba(240, 124, 116, 0.30)",
    metalLineStrongCss: "rgba(240, 124, 116, 0.62)",
    nebulaBaseHex: "#360c14",
    nebulaMidHex: "#7a1d2a",
    nebulaDustHex: "#e87870",
  },

  // 9. Nhân Mã (du-an-2) — Cinnabar Copper Zenith (Thiên Đỉnh Đồng Đỏ)
  sagittarius: {
    id: "sagittarius",
    realmNameVi: "Thiên Đỉnh Đồng Đỏ",
    bgHex: "#140a07",
    auraCenterCss: "rgba(226, 132, 72, 0.25)",
    auraEdgeCss: "rgba(112, 48, 22, 0.16)",
    glassCss: "rgba(30, 16, 11, 0.80)",
    glassStrongCss: "rgba(22, 11, 8, 0.92)",
    metalHex: "#e89a61",
    metalLineCss: "rgba(232, 154, 97, 0.28)",
    metalLineStrongCss: "rgba(232, 154, 97, 0.60)",
    nebulaBaseHex: "#33160c",
    nebulaMidHex: "#78371c",
    nebulaDustHex: "#e49860",
  },

  // 10. Ma Kết — Obsidian Slate & Antique Bronze (Đá Phiến & Đồng Cổ)
  capricorn: {
    id: "capricorn",
    realmNameVi: "Thiên Cầu Đá Phiến Cổ",
    bgHex: "#0b0c0f",
    auraCenterCss: "rgba(190, 174, 138, 0.20)",
    auraEdgeCss: "rgba(64, 62, 56, 0.16)",
    glassCss: "rgba(18, 19, 23, 0.80)",
    glassStrongCss: "rgba(13, 14, 18, 0.92)",
    metalHex: "#cfc09b",
    metalLineCss: "rgba(207, 192, 155, 0.26)",
    metalLineStrongCss: "rgba(207, 192, 155, 0.56)",
    nebulaBaseHex: "#1c1e22",
    nebulaMidHex: "#444138",
    nebulaDustHex: "#c9bb97",
  },

  // 11. Bảo Bình (du-an-3) — Arctic Ice-Giant Nebula (Tinh Vân Băng Thiên Vương)
  aquarius: {
    id: "aquarius",
    realmNameVi: "Tinh Vân Băng Thiên Vương",
    bgHex: "#041018",
    auraCenterCss: "rgba(72, 206, 232, 0.26)",
    auraEdgeCss: "rgba(18, 86, 116, 0.18)",
    glassCss: "rgba(7, 23, 35, 0.80)",
    glassStrongCss: "rgba(5, 17, 26, 0.92)",
    metalHex: "#6bd9ec",
    metalLineCss: "rgba(107, 217, 236, 0.30)",
    metalLineStrongCss: "rgba(107, 217, 236, 0.62)",
    nebulaBaseHex: "#072638",
    nebulaMidHex: "#145d78",
    nebulaDustHex: "#6bd7eb",
  },

  // 12. Song Ngư (`/reflection` default) — Deep Abyssal Turquoise & Rose-Gold Corona
  pisces: {
    id: "pisces",
    realmNameVi: "Biển Sao Ngọc Lam & Nhật Thực",
    bgHex: "#051114",
    auraCenterCss: "rgba(92, 196, 188, 0.24)",
    auraEdgeCss: "rgba(28, 78, 88, 0.16)",
    glassCss: "rgba(8, 23, 27, 0.80)",
    glassStrongCss: "rgba(6, 17, 21, 0.92)",
    metalHex: "#7cd6cc",
    metalLineCss: "rgba(124, 214, 204, 0.28)",
    metalLineStrongCss: "rgba(124, 214, 204, 0.58)",
    nebulaBaseHex: "#0a2930",
    nebulaMidHex: "#1c5e66",
    nebulaDustHex: "#e3b974",
  },
};
