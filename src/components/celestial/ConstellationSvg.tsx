import { ZODIAC_BY_ID, type ZodiacId } from "@/data/zodiac";

interface ConstellationSvgProps {
  zodiacId: ZodiacId;
  className?: string;
  strokeColor?: string;
  starColor?: string;
  showReticle?: boolean;
}

/**
 * Museum-grade engraved constellation star-chart SVG using each sign's
 * astronomical star nodes and connecting arcs.
 */
export function ConstellationSvg({
  zodiacId,
  className = "w-full h-full",
  strokeColor = "currentColor",
  starColor = "currentColor",
  showReticle = false,
}: ConstellationSvgProps) {
  const sign = ZODIAC_BY_ID[zodiacId];

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {showReticle && (
        <g opacity="0.22" stroke={strokeColor} strokeWidth="0.35">
          <circle cx="50" cy="50" r="46" strokeDasharray="1.5 2.5" />
          <circle cx="50" cy="50" r="32" strokeDasharray="0.8 2.2" />
          <line x1="4" y1="50" x2="96" y2="50" />
          <line x1="50" y1="4" x2="50" y2="96" />
        </g>
      )}

      <g stroke={strokeColor} strokeWidth="0.55" opacity="0.65">
        {sign.edges.map(([a, b], index) => {
          const starA = sign.stars[a];
          const starB = sign.stars[b];
          if (!starA || !starB) return null;
          return (
            <line
              key={`${sign.id}-edge-${index}`}
              x1={starA.x}
              y1={starA.y}
              x2={starB.x}
              y2={starB.y}
            />
          );
        })}
      </g>

      <g fill={starColor}>
        {sign.stars.map((star) => {
          const radius = 0.65 + star.mag * 0.32;
          return (
            <g key={star.id}>
              <circle
                cx={star.x}
                cy={star.y}
                r={radius * 2.2}
                opacity="0.16"
              />
              <circle cx={star.x} cy={star.y} r={radius} opacity="0.95" />
              {star.mag >= 3.5 && (
                <g stroke={starColor} strokeWidth="0.3" opacity="0.65">
                  <line
                    x1={star.x - 3.2}
                    y1={star.y}
                    x2={star.x + 3.2}
                    y2={star.y}
                  />
                  <line
                    x1={star.x}
                    y1={star.y - 3.2}
                    x2={star.x}
                    y2={star.y + 3.2}
                  />
                </g>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
