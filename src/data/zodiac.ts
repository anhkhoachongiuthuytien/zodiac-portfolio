export type ZodiacId =
  | "aries"
  | "taurus"
  | "gemini"
  | "cancer"
  | "leo"
  | "virgo"
  | "libra"
  | "scorpio"
  | "sagittarius"
  | "capricorn"
  | "aquarius"
  | "pisces";

export type ZodiacElement = "Lửa" | "Đất" | "Khí" | "Nước";

export interface StarNode {
  id: string;
  x: number;
  y: number;
  mag: number;
}

export interface ZodiacSign {
  id: ZodiacId;
  order: number;
  viName: string;
  latinName: string;
  element: ZodiacElement;
  longitudeStart: number;
  longitudeEnd: number;
  longitudeCenter: number;
  longitudeRangeLabel: string;
  /** Right Ascension / Declination astronomical readout */
  raDec: string;
  accentLabel: string;
  accentOklch: string;
  accentHex: string;
  glowOklch: string;
  stars: StarNode[];
  edges: [number, number][];
}

export const ELEMENT_ACCENTS: Record<ZodiacElement, { label: string; oklch: string }> = {
  Lửa: { label: "Hổ phách đồng", oklch: "oklch(0.79 0.115 68)" },
  Đất: { label: "Ngọc lục bảo trầm", oklch: "oklch(0.76 0.088 156)" },
  Khí: { label: "Lam thiên thanh", oklch: "oklch(0.81 0.078 225)" },
  Nước: { label: "Lam ngọc sâu", oklch: "oklch(0.77 0.085 198)" },
};

export const ZODIAC_SIGNS: ZodiacSign[] = [
  {
    id: "aries",
    order: 1,
    viName: "Bạch Dương",
    latinName: "Aries",
    element: "Lửa",
    longitudeStart: 0,
    longitudeEnd: 30,
    longitudeCenter: 15,
    longitudeRangeLabel: "0° – 30°",
    raDec: "RA 02h 07m · DEC +23° 27′",
    accentLabel: "Hổ phách đồng ấm",
    accentOklch: "oklch(0.79 0.115 68)",
    accentHex: "#e0b36c",
    glowOklch: "oklch(0.78 0.11 68 / 0.24)",
    stars: [
      { id: "hamal", x: 24, y: 34, mag: 3.8 },
      { id: "sheratan", x: 52, y: 40, mag: 3.0 },
      { id: "mesarthim", x: 69, y: 54, mag: 2.2 },
      { id: "41ari", x: 80, y: 72, mag: 1.8 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  },
  {
    id: "taurus",
    order: 2,
    viName: "Kim Ngưu",
    latinName: "Taurus",
    element: "Đất",
    longitudeStart: 30,
    longitudeEnd: 60,
    longitudeCenter: 45,
    longitudeRangeLabel: "30° – 60°",
    raDec: "RA 04h 35m · DEC +16° 30′",
    accentLabel: "Ngọc lục bảo trầm",
    accentOklch: "oklch(0.76 0.095 160)",
    accentHex: "#82c59d",
    glowOklch: "oklch(0.74 0.09 160 / 0.22)",
    stars: [
      { id: "aldebaran", x: 46, y: 54, mag: 4.0 },
      { id: "elnath", x: 18, y: 24, mag: 3.2 },
      { id: "zeta", x: 24, y: 66, mag: 2.6 },
      { id: "hyadum", x: 62, y: 50, mag: 2.4 },
      { id: "ain", x: 58, y: 38, mag: 2.4 },
      { id: "alcyone", x: 82, y: 28, mag: 3.1 },
    ],
    edges: [
      [1, 4],
      [4, 3],
      [3, 0],
      [0, 2],
      [4, 5],
    ],
  },
  {
    id: "gemini",
    order: 3,
    viName: "Song Tử",
    latinName: "Gemini",
    element: "Khí",
    longitudeStart: 60,
    longitudeEnd: 90,
    longitudeCenter: 75,
    longitudeRangeLabel: "60° – 90°",
    raDec: "RA 07h 45m · DEC +28° 01′",
    accentLabel: "Lam thiên thanh & Bạc",
    accentOklch: "oklch(0.84 0.068 218)",
    accentHex: "#a8d2e8",
    glowOklch: "oklch(0.84 0.068 218 / 0.22)",
    stars: [
      { id: "castor", x: 30, y: 20, mag: 3.8 },
      { id: "pollux", x: 64, y: 24, mag: 4.0 },
      { id: "mebsuta", x: 26, y: 48, mag: 2.5 },
      { id: "wasat", x: 58, y: 52, mag: 2.6 },
      { id: "alhena", x: 74, y: 80, mag: 3.2 },
      { id: "tejat", x: 22, y: 78, mag: 2.4 },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [2, 5],
      [1, 3],
      [3, 4],
      [2, 3],
    ],
  },
  {
    id: "cancer",
    order: 4,
    viName: "Cự Giải",
    latinName: "Cancer",
    element: "Nước",
    longitudeStart: 90,
    longitudeEnd: 120,
    longitudeCenter: 105,
    longitudeRangeLabel: "90° – 120°",
    raDec: "RA 08h 44m · DEC +18° 09′",
    accentLabel: "Bạc ánh trăng",
    accentOklch: "oklch(0.86 0.025 238)",
    accentHex: "#ccd9e8",
    glowOklch: "oklch(0.85 0.03 238 / 0.20)",
    stars: [
      { id: "iota", x: 48, y: 18, mag: 2.5 },
      { id: "asellus-b", x: 49, y: 42, mag: 2.8 },
      { id: "asellus-a", x: 52, y: 58, mag: 3.2 },
      { id: "acubens", x: 74, y: 78, mag: 2.6 },
      { id: "altarf", x: 26, y: 76, mag: 3.0 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
    ],
  },
  {
    id: "leo",
    order: 5,
    viName: "Sư Tử",
    latinName: "Leo",
    element: "Lửa",
    longitudeStart: 120,
    longitudeEnd: 150,
    longitudeCenter: 135,
    longitudeRangeLabel: "120° – 150°",
    raDec: "RA 10h 08m · DEC +11° 58′",
    accentLabel: "Vàng đồng nhật thực",
    accentOklch: "oklch(0.83 0.112 82)",
    accentHex: "#e6c36e",
    glowOklch: "oklch(0.82 0.115 82 / 0.25)",
    stars: [
      { id: "regulus", x: 28, y: 72, mag: 4.0 },
      { id: "algieba", x: 34, y: 44, mag: 3.4 },
      { id: "adhafera", x: 26, y: 28, mag: 2.4 },
      { id: "rasalas", x: 16, y: 34, mag: 2.2 },
      { id: "zosma", x: 64, y: 46, mag: 3.0 },
      { id: "chertan", x: 60, y: 66, mag: 2.6 },
      { id: "denebola", x: 86, y: 58, mag: 3.6 },
    ],
    edges: [
      [3, 2],
      [2, 1],
      [1, 0],
      [1, 4],
      [4, 6],
      [6, 5],
      [5, 0],
      [4, 5],
    ],
  },
  {
    id: "virgo",
    order: 6,
    viName: "Xử Nữ",
    latinName: "Virgo",
    element: "Đất",
    longitudeStart: 150,
    longitudeEnd: 180,
    longitudeCenter: 165,
    longitudeRangeLabel: "150° – 180°",
    raDec: "RA 13h 25m · DEC −11° 09′",
    accentLabel: "Ngọc lục bảo trầm",
    accentOklch: "oklch(0.78 0.085 154)",
    accentHex: "#8fc7a4",
    glowOklch: "oklch(0.76 0.085 154 / 0.22)",
    stars: [
      { id: "spica", x: 74, y: 78, mag: 4.0 },
      { id: "porrima", x: 52, y: 54, mag: 3.1 },
      { id: "vindemiatrix", x: 38, y: 24, mag: 3.0 },
      { id: "auva", x: 46, y: 38, mag: 2.6 },
      { id: "zaniah", x: 32, y: 56, mag: 2.2 },
      { id: "heze", x: 66, y: 48, mag: 2.5 },
      { id: "syrma", x: 84, y: 60, mag: 2.1 },
    ],
    edges: [
      [2, 3],
      [3, 1],
      [1, 4],
      [1, 5],
      [5, 0],
      [1, 0],
      [5, 6],
    ],
  },
  {
    id: "libra",
    order: 7,
    viName: "Thiên Bình",
    latinName: "Libra",
    element: "Khí",
    longitudeStart: 180,
    longitudeEnd: 210,
    longitudeCenter: 195,
    longitudeRangeLabel: "180° – 210°",
    raDec: "RA 15h 17m · DEC −09° 22′",
    accentLabel: "Lam thiên thanh nhạt",
    accentOklch: "oklch(0.81 0.078 228)",
    accentHex: "#9dc6ea",
    glowOklch: "oklch(0.78 0.078 228 / 0.22)",
    stars: [
      { id: "zubeneschamali", x: 50, y: 22, mag: 3.6 },
      { id: "zubenelgenubi", x: 24, y: 48, mag: 3.5 },
      { id: "brachium", x: 76, y: 46, mag: 3.0 },
      { id: "upsilon", x: 68, y: 76, mag: 2.4 },
      { id: "alpha2", x: 34, y: 78, mag: 2.2 },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 4],
      [2, 3],
    ],
  },
  {
    id: "scorpio",
    order: 8,
    viName: "Thiên Yết",
    latinName: "Scorpio",
    element: "Nước",
    longitudeStart: 210,
    longitudeEnd: 240,
    longitudeCenter: 225,
    longitudeRangeLabel: "210° – 240°",
    raDec: "RA 16h 29m · DEC −26° 25′",
    accentLabel: "Hổ phách thẫm & Lam ngọc",
    accentOklch: "oklch(0.74 0.118 28)",
    accentHex: "#d97d68",
    glowOklch: "oklch(0.70 0.118 28 / 0.22)",
    stars: [
      { id: "graffias", x: 20, y: 22, mag: 3.0 },
      { id: "dschubba", x: 26, y: 34, mag: 3.1 },
      { id: "antares", x: 42, y: 42, mag: 4.0 },
      { id: "larawag", x: 52, y: 58, mag: 2.8 },
      { id: "sargas", x: 60, y: 78, mag: 3.2 },
      { id: "shaula", x: 78, y: 74, mag: 3.6 },
      { id: "lesath", x: 82, y: 62, mag: 2.6 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: "sagittarius",
    order: 9,
    viName: "Nhân Mã",
    latinName: "Sagittarius",
    element: "Lửa",
    longitudeStart: 240,
    longitudeEnd: 270,
    longitudeCenter: 255,
    longitudeRangeLabel: "240° – 270°",
    raDec: "RA 18h 24m · DEC −34° 23′",
    accentLabel: "Đồng cổ & Hổ phách",
    accentOklch: "oklch(0.79 0.098 76)",
    accentHex: "#dcb572",
    glowOklch: "oklch(0.76 0.098 76 / 0.22)",
    stars: [
      { id: "kaus-australis", x: 30, y: 76, mag: 3.8 },
      { id: "kaus-media", x: 38, y: 56, mag: 3.0 },
      { id: "kaus-borealis", x: 48, y: 34, mag: 3.1 },
      { id: "nunki", x: 72, y: 42, mag: 3.6 },
      { id: "ascella", x: 68, y: 68, mag: 3.2 },
      { id: "alnasl", x: 18, y: 58, mag: 2.8 },
    ],
    edges: [
      [5, 1],
      [1, 0],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
      [1, 4],
    ],
  },
  {
    id: "capricorn",
    order: 10,
    viName: "Ma Kết",
    latinName: "Capricorn",
    element: "Đất",
    longitudeStart: 270,
    longitudeEnd: 300,
    longitudeCenter: 285,
    longitudeRangeLabel: "270° – 300°",
    raDec: "RA 21h 47m · DEC −16° 07′",
    accentLabel: "Ngọc trầm & Vàng cổ",
    accentOklch: "oklch(0.78 0.072 90)",
    accentHex: "#ccc29c",
    glowOklch: "oklch(0.76 0.072 90 / 0.20)",
    stars: [
      { id: "algedi", x: 18, y: 34, mag: 3.0 },
      { id: "dabih", x: 26, y: 44, mag: 3.2 },
      { id: "omega", x: 42, y: 74, mag: 2.5 },
      { id: "nashira", x: 72, y: 52, mag: 3.0 },
      { id: "deneb-algedi", x: 84, y: 38, mag: 3.6 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
    ],
  },
  {
    id: "aquarius",
    order: 11,
    viName: "Bảo Bình",
    latinName: "Aquarius",
    element: "Khí",
    longitudeStart: 300,
    longitudeEnd: 330,
    longitudeCenter: 315,
    longitudeRangeLabel: "300° – 330°",
    raDec: "RA 22h 05m · DEC −00° 19′",
    accentLabel: "Lam thiên thanh tinh vân",
    accentOklch: "oklch(0.81 0.088 205)",
    accentHex: "#7ec8d8",
    glowOklch: "oklch(0.78 0.088 205 / 0.22)",
    stars: [
      { id: "sadalmelik", x: 28, y: 30, mag: 3.6 },
      { id: "sadalsuud", x: 50, y: 24, mag: 3.8 },
      { id: "sadachbia", x: 40, y: 46, mag: 2.8 },
      { id: "skat", x: 64, y: 62, mag: 3.1 },
      { id: "albali", x: 78, y: 42, mag: 2.4 },
      { id: "tau", x: 54, y: 78, mag: 2.3 },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [2, 3],
      [3, 5],
      [1, 4],
    ],
  },
  {
    id: "pisces",
    order: 12,
    viName: "Song Ngư",
    latinName: "Pisces",
    element: "Nước",
    longitudeStart: 330,
    longitudeEnd: 360,
    longitudeCenter: 345,
    longitudeRangeLabel: "330° – 360°",
    raDec: "RA 01h 31m · DEC +15° 20′",
    accentLabel: "Lam ngọc sâu",
    accentOklch: "oklch(0.78 0.085 192)",
    accentHex: "#7bc2ba",
    glowOklch: "oklch(0.75 0.085 192 / 0.22)",
    stars: [
      { id: "alrescha", x: 50, y: 74, mag: 3.4 },
      { id: "fumalsamakah", x: 24, y: 44, mag: 2.8 },
      { id: "omega-p", x: 20, y: 28, mag: 2.5 },
      { id: "eta-p", x: 74, y: 42, mag: 3.2 },
      { id: "alpherg", x: 80, y: 24, mag: 2.6 },
    ],
    edges: [
      [2, 1],
      [1, 0],
      [0, 3],
      [3, 4],
    ],
  },
];

export const ZODIAC_BY_ID: Record<ZodiacId, ZodiacSign> = Object.fromEntries(
  ZODIAC_SIGNS.map((sign) => [sign.id, sign])
) as Record<ZodiacId, ZodiacSign>;

export function getZodiacByLongitude(longitude: number): ZodiacSign {
  const normalized = ((longitude % 360) + 360) % 360;
  const index = Math.min(11, Math.floor(normalized / 30));
  return ZODIAC_SIGNS[index];
}
