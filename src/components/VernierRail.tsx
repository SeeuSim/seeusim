import styles from './MarginFrame.module.css';

interface VernierRailProps {
  label: string;
  progress: number;
  side: 'left' | 'right';
}

/**
 * Quiet hairline architectural vernier calibration ruler placed opposite the
 * sticky margin illustration to preserve balanced Swiss-monograph symmetry.
 */
export function VernierRail({ label, progress, side }: VernierRailProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const ticks = 28;
  const h = 280;
  const needleY = 14 + clamped * (h - 28);

  return (
    <aside className={styles.vernierSticky} aria-hidden="true">
      <span className={styles.vernierLabel}>{label}</span>
      <svg width="42" height={h} viewBox={`0 0 42 ${h}`}>
        {/* Central hairline datum */}
        <line
          x1={side === 'left' ? 32 : 10}
          y1="10"
          x2={side === 'left' ? 32 : 10}
          y2={h - 10}
          stroke="rgba(22, 22, 20, 0.24)"
          strokeWidth="0.9"
        />

        {/* Graduated millimeter ticks */}
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const y = 14 + (i / ticks) * (h - 28);
          const major = i % 7 === 0;
          const mid = i % 2 === 0;
          const len = major ? 16 : mid ? 9 : 5;
          const x1 = side === 'left' ? 32 : 10;
          const x2 = side === 'left' ? 32 - len : 10 + len;
          return (
            <line
              key={i}
              x1={x1}
              y1={y.toFixed(1)}
              x2={x2}
              y2={y.toFixed(1)}
              stroke={major ? 'rgba(22, 22, 20, 0.45)' : 'rgba(22, 22, 20, 0.18)'}
              strokeWidth={major ? 1 : 0.75}
            />
          );
        })}

        {/* Active cobalt scroll position indicator */}
        <g transform={`translate(0, ${needleY.toFixed(1)})`}>
          <line
            x1={side === 'left' ? 10 : 10}
            y1="0"
            x2={side === 'left' ? 38 : 34}
            y2="0"
            stroke="#1B43B8"
            strokeWidth="1.25"
          />
          <rect
            x={side === 'left' ? 29.5 : 7.5}
            y="-2.5"
            width="5"
            height="5"
            fill="#F6F4EE"
            stroke="#1B43B8"
            strokeWidth="1.2"
          />
        </g>
      </svg>
      <span className={styles.vernierReadout}>{Math.round(clamped * 100)}%</span>
    </aside>
  );
}
