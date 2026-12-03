// 燕のシルエット（ロゴ・装飾用）。throat で喉の赤を出すかどうかを切り替え。
export default function SwallowMark({ size = 40, color = 'currentColor', throat = true, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size * 0.62}
      viewBox="-30 -20 60 37"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M-28 -1 C-16 -6 -6 -6 1 -4 L27 -19 C20 -7 13 -1 8 2 L26 16 L11 7 L6 9 C-4 11 -17 7 -28 -1Z"
        fill={color}
      />
      {throat && <path d="M-28 -1 C-23 0 -19 2 -17 6 C-22 6 -26 3 -28 -1Z" fill="var(--throat)" />}
    </svg>
  );
}
