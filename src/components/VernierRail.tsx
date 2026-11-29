import { forwardRef, memo, useImperativeHandle, useRef } from 'react';
import styles from './MarginFrame.module.css';

export interface VernierHandle {
  update: (progress: number) => void;
}

interface VernierRailProps {
  label: string;
  side: 'left' | 'right';
}

const HEIGHT = 280;
const TICKS = 28;

/**
 * Quiet hairline architectural vernier scroll-progress rail.
 * Updates needle position & percentage via direct DOM refs with zero React re-renders.
 */
export const VernierRail = memo(
  forwardRef<VernierHandle, VernierRailProps>(function VernierRail({ label, side }, ref) {
    const needleRef = useRef<SVGGElement | null>(null);
    const readoutRef = useRef<HTMLSpanElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        update(progress: number) {
          const clamped = Math.max(0, Math.min(1, progress));
          const needleY = 14 + clamped * (HEIGHT - 28);
          if (needleRef.current) {
            needleRef.current.setAttribute('transform', `translate(0, ${needleY.toFixed(1)})`);
          }
          if (readoutRef.current) {
            readoutRef.current.textContent = `${Math.round(clamped * 100)}%`;
          }
        },
      }),
      [],
    );

    const railX = side === 'left' ? 32 : 10;

    return (
      <aside className={styles.vernierSticky} aria-hidden="true">
        <span className={styles.vernierLabel}>{label}</span>
        <svg width="42" height={HEIGHT} viewBox={`0 0 42 ${HEIGHT}`}>
          <line
            x1={railX}
            y1="10"
            x2={railX}
            y2={HEIGHT - 10}
            stroke="rgba(22, 22, 20, 0.24)"
            strokeWidth="0.9"
          />

          {Array.from({ length: TICKS + 1 }, (_, i) => {
            const y = 14 + (i / TICKS) * (HEIGHT - 28);
            const major = i % 7 === 0;
            const mid = i % 2 === 0;
            const len = major ? 16 : mid ? 9 : 5;
            const x2 = side === 'left' ? railX - len : railX + len;
            return (
              <line
                key={i}
                x1={railX}
                y1={y.toFixed(1)}
                x2={x2}
                y2={y.toFixed(1)}
                stroke={major ? 'rgba(22, 22, 20, 0.45)' : 'rgba(22, 22, 20, 0.18)'}
                strokeWidth={major ? 1 : 0.75}
              />
            );
          })}

          <g ref={needleRef} transform="translate(0, 14)">
            <line
              x1="10"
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
        <span ref={readoutRef} className={styles.vernierReadout}>
          0%
        </span>
      </aside>
    );
  }),
);
