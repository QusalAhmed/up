import React from 'react';

interface GovtEmblemProps {
  variant?: 'color' | 'mono';
  className?: string;
  opacity?: number;
}

/**
 * Crisp SVG representation of the Government of the People's Republic of Bangladesh emblem
 * supporting both monochrome seal (for classic B&W certificates) and full-color emblem.
 */
export const GovtEmblem: React.FC<GovtEmblemProps> = ({
  variant = 'color',
  className = 'w-16 h-16',
  opacity = 1,
}) => {
  const isMono = variant === 'mono';
  const outerRingColor = isMono ? '#111111' : '#dc2626';
  const innerFillColor = isMono ? '#ffffff' : '#15803d';
  const ringTextColor = isMono ? '#111111' : '#15803d';
  const motifColor = isMono ? '#111111' : '#facc15';
  const motifStroke = isMono ? '#111111' : '#ca8a04';
  const borderStroke = isMono ? '#111111' : '#b91c1c';

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      style={{ opacity }}
      aria-label="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার প্রতীক"
      role="img"
    >
      <defs>
        <path id={`topArc-${variant}`} d="M 30,100 A 70,70 0 1,1 170,100" />
        <path id={`botArc-${variant}`} d="M 174,105 A 74,74 0 1,1 26,105" />
      </defs>

      {/* Outer seal ring */}
      <circle
        cx="100"
        cy="100"
        r="94"
        fill={isMono ? '#ffffff' : '#fef2f2'}
        stroke={outerRingColor}
        strokeWidth="4.5"
      />
      <circle
        cx="100"
        cy="100"
        r="86"
        fill="none"
        stroke={borderStroke}
        strokeWidth="1.5"
      />

      {/* Inner circle */}
      <circle
        cx="100"
        cy="100"
        r="58"
        fill={innerFillColor}
        stroke={outerRingColor}
        strokeWidth="2.5"
      />

      {/* Curved ring text */}
      <text
        fill={ringTextColor}
        fontSize="14.5"
        fontWeight="700"
        letterSpacing="0.5"
        fontFamily="'Noto Sans Bengali', 'SolaimanLipi', sans-serif"
      >
        <textPath href={`#topArc-${variant}`} startOffset="50%" textAnchor="middle">
          গণপ্রজাতন্ত্রী বাংলাদেশ
        </textPath>
      </text>
      <text
        fill={ringTextColor}
        fontSize="14.5"
        fontWeight="700"
        letterSpacing="1"
        fontFamily="'Noto Sans Bengali', 'SolaimanLipi', sans-serif"
      >
        <textPath href={`#botArc-${variant}`} startOffset="50%" textAnchor="middle">
          সরকার
        </textPath>
      </text>

      {/* Side decorative stars */}
      {[
        [24, 92],
        [27, 114],
        [176, 92],
        [173, 114],
      ].map(([cx, cy], idx) => (
        <polygon
          key={idx}
          points={`${cx},${cy - 4} ${cx + 1.3},${cy - 1.2} ${cx + 4},${cy - 1} ${cx + 2},${cy + 1} ${cx + 2.6},${cy + 4} ${cx},${cy + 2.3} ${cx - 2.6},${cy + 4} ${cx - 2},${cy + 1} ${cx - 4},${cy - 1} ${cx - 1.3},${cy - 1.2}`}
          fill={ringTextColor}
        />
      ))}

      {/* Inner Emblem Motifs: Jute leaves, 4 stars, Shapla water lily, rice sheaves, water waves */}
      {/* Top 4 stars */}
      {[
        [81, 64],
        [91, 57],
        [109, 57],
        [119, 64],
      ].map(([cx, cy], idx) => (
        <polygon
          key={idx}
          points={`${cx},${cy - 3.6} ${cx + 1},${cy - 1} ${cx + 3.6},${cy - 0.8} ${cx + 1.6},${cy + 0.9} ${cx + 2.2},${cy + 3.6} ${cx},${cy + 2} ${cx - 2.2},${cy + 3.6} ${cx - 1.6},${cy + 0.9} ${cx - 3.6},${cy - 0.8} ${cx - 1},${cy - 1}`}
          fill={motifColor}
        />
      ))}

      {/* Jute leaves at top center */}
      <path
        d="M100,54 C97,62 96,70 100,77 C104,70 103,62 100,54 Z"
        fill={motifColor}
        stroke={motifStroke}
        strokeWidth="0.7"
      />
      <path
        d="M100,76 C93,71 89,67 86,69 C89,73 94,76 100,77 Z"
        fill={motifColor}
      />
      <path
        d="M100,76 C107,71 111,67 114,69 C111,73 106,76 100,77 Z"
        fill={motifColor}
      />

      {/* Left & Right Rice Sheaves */}
      <path
        d="M72,126 C57,112 56,88 70,73 C64,90 66,110 78,124 Z"
        fill={motifColor}
      />
      <path
        d="M128,126 C143,112 144,88 130,73 C136,90 134,110 122,124 Z"
        fill={motifColor}
      />

      {/* Shapla (Water Lily) Petals */}
      <path
        d="M100,80 C93,91 93,106 100,115 C107,106 107,91 100,80 Z"
        fill={motifColor}
        stroke={motifStroke}
        strokeWidth="0.9"
      />
      <path
        d="M99,115 C88,107 82,95 83,84 C91,92 95,103 99,115 Z"
        fill={motifColor}
        stroke={motifStroke}
        strokeWidth="0.8"
      />
      <path
        d="M101,115 C112,107 118,95 117,84 C109,92 105,103 101,115 Z"
        fill={motifColor}
        stroke={motifStroke}
        strokeWidth="0.8"
      />
      <path
        d="M97,116 C83,113 74,104 74,95 C84,99 91,107 97,116 Z"
        fill={motifColor}
        stroke={motifStroke}
        strokeWidth="0.7"
      />
      <path
        d="M103,116 C117,113 126,104 126,95 C116,99 109,107 103,116 Z"
        fill={motifColor}
        stroke={motifStroke}
        strokeWidth="0.7"
      />

      {/* Water waves */}
      <path
        d="M74,125 Q83,120 92,125 T110,125 T126,125"
        fill="none"
        stroke={motifColor}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M80,133 Q90,128 100,133 T120,133"
        fill="none"
        stroke={motifColor}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
