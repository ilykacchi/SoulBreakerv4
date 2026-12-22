import React from 'react';

export const EXACT_CYAN_HEART_COLOR = '#32E1FA';

export const EXACT_CYAN_HEART_9X9 = [
  '000000000',
  '011000110',
  '111101111',
  '111111111',
  '111111111',
  '011111110',
  '001111100',
  '000111000',
  '000010000',
];

interface CyanPixelHeartProps {
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const CyanPixelHeart: React.FC<CyanPixelHeartProps> = ({
  color = EXACT_CYAN_HEART_COLOR,
  className = '',
  style,
}) => {
  return (
    <svg
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {EXACT_CYAN_HEART_9X9.map((row, r) =>
        Array.from(row).map((ch, c) =>
          ch === '1' ? (
            <rect
              key={`eh-${r}-${c}`}
              x={c}
              y={r}
              width={1}
              height={1}
              fill={color}
            />
          ) : null
        )
      )}
    </svg>
  );
};
