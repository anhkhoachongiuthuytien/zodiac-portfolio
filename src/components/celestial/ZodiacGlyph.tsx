import { type ZodiacId } from "@/data/zodiac";

interface ZodiacGlyphProps {
  sign: ZodiacId;
  className?: string;
}

/**
 * Custom thin-line vector astronomical glyphs for all 12 Zodiac signs.
 * Strictly avoids OS emojis so symbols always render as antique brass star-chart engravings.
 */
export function ZodiacGlyph({ sign, className = "w-4 h-4" }: ZodiacGlyphProps) {
  const paths: Record<ZodiacId, React.ReactNode> = {
    aries: (
      <>
        <path d="M12 20V9" />
        <path d="M12 10C12 6 9.5 4 7 4C4.8 4 3.5 5.5 3.5 7.5C3.5 9 4.5 10 5.5 10.5" />
        <path d="M12 10C12 6 14.5 4 17 4C19.2 4 20.5 5.5 20.5 7.5C20.5 9 19.5 10 18.5 10.5" />
      </>
    ),
    taurus: (
      <>
        <circle cx="12" cy="14.5" r="5" />
        <path d="M6 4.5C6.8 7.6 9.1 9.5 12 9.5C14.9 9.5 17.2 7.6 18 4.5" />
      </>
    ),
    gemini: (
      <>
        <path d="M5 5C9 6.6 15 6.6 19 5" />
        <path d="M5 19C9 17.4 15 17.4 19 19" />
        <path d="M9 6.2V17.8" />
        <path d="M15 6.2V17.8" />
      </>
    ),
    cancer: (
      <>
        <circle cx="7.5" cy="9" r="2.75" />
        <path d="M7.5 6.25C12.2 5.2 17 7.2 19.5 10.8" />
        <circle cx="16.5" cy="15" r="2.75" />
        <path d="M16.5 17.75C11.8 18.8 7 16.8 4.5 13.2" />
      </>
    ),
    leo: (
      <>
        <circle cx="7" cy="15.5" r="2.5" />
        <path d="M8.8 13.8C7.6 10.8 8.6 6.2 12.2 5.2C15.5 4.3 18 6.8 17.2 10.2C16.5 13.2 14.4 15.8 15.6 18C16.5 19.6 18.7 19.4 19.8 18" />
      </>
    ),
    virgo: (
      <>
        <path d="M4.5 6.5V16.5" />
        <path d="M4.5 9C4.5 7 6.2 6 7.6 6C9 6 10 7.2 10 9V16.5" />
        <path d="M10 9C10 7 11.7 6 13.1 6C14.5 6 15.5 7.2 15.5 9V16.5C15.5 18.5 16.8 19.6 18.5 19.6" />
        <path d="M15.5 10.2C17.4 9 19.5 9.8 19.5 12C19.5 14.6 16.6 17.4 13.2 19.5" />
      </>
    ),
    libra: (
      <>
        <path d="M4 18H20" />
        <path d="M4 14.2H8.5A3.8 3.8 0 1 1 15.5 14.2H20" />
      </>
    ),
    scorpio: (
      <>
        <path d="M4.5 6.5V16.5" />
        <path d="M4.5 9C4.5 7 6.2 6 7.6 6C9 6 10 7.2 10 9V16.5" />
        <path d="M10 9C10 7 11.7 6 13.1 6C14.5 6 15.5 7.2 15.5 9V15.5C15.5 17.5 17 18.5 19.5 17.2" />
        <path d="M17.5 15.6L20 17L18.4 19.4" />
      </>
    ),
    sagittarius: (
      <>
        <path d="M5 19L19 5" />
        <path d="M12.5 5H19V11.5" />
        <path d="M7.5 11.5L12.5 16.5" />
      </>
    ),
    capricorn: (
      <>
        <path d="M4.5 6.5L9.2 16.8L13.2 9.5C14.4 7.4 17.2 7.6 17.6 10C18 12.2 15.4 13.8 15.8 16.2C16.2 18.5 19.2 19 20 16.8C20.7 15 19.2 13.2 17.2 13.8C15 14.4 13.4 17 11.2 19.2" />
      </>
    ),
    aquarius: (
      <>
        <path d="M3.5 10L6.5 7.5L9.5 10L12.5 7.5L15.5 10L18.5 7.5L20.5 9.2" />
        <path d="M3.5 15.5L6.5 13L9.5 15.5L12.5 13L15.5 15.5L18.5 13L20.5 14.7" />
      </>
    ),
    pisces: (
      <>
        <path d="M6 4.5C9.5 8.5 9.5 15.5 6 19.5" />
        <path d="M18 4.5C14.5 8.5 14.5 15.5 18 19.5" />
        <path d="M4.5 12H19.5" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {paths[sign]}
    </svg>
  );
}
