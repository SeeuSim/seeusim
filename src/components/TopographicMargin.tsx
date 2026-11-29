import { forwardRef, memo, useImperativeHandle, useMemo, useRef } from 'react';
import styles from './MarginFrame.module.css';

export interface TopographicHandle {
  update: (scrollProgress: number, pointerX: number) => void;
}

/**
 * Full-Width Blended Isometric Topographic Relief Field.
 * Precomputes all 34 hidden-line contour slices ONCE in React.memo, partitioned into
 * 3 depth bands (far, mid, near) animated via direct GPU translate3d with ZERO React re-renders.
 */
export const TopographicMargin = memo(
  forwardRef<TopographicHandle>(function TopographicMargin(_, ref) {
    const farRef = useRef<SVGGElement | null>(null);
    const midRef = useRef<SVGGElement | null>(null);
    const nearRef = useRef<SVGGElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        update(scrollProgress: number, pointerX: number) {
          const s = scrollProgress - 0.5;
          if (farRef.current) {
            farRef.current.style.transform = `translate3d(${(pointerX * -12).toFixed(1)}px, ${(s * -16).toFixed(1)}px, 0)`;
          }
          if (midRef.current) {
            midRef.current.style.transform = `translate3d(${(pointerX * 8).toFixed(1)}px, ${(s * 12).toFixed(1)}px, 0)`;
          }
          if (nearRef.current) {
            nearRef.current.style.transform = `translate3d(${(pointerX * 22).toFixed(1)}px, ${(s * 28).toFixed(1)}px, 0)`;
          }
        },
      }),
      [],
    );

    const bands = useMemo(() => {
      const viewW = 1440;
      const viewH = 980;
      const slices = 34;
      const samples = 76;

      const elevationAt = (u: number, v: number) => {
        const l1 = Math.exp(-(((u - 0.13) ** 2) / 0.012 + ((v - 0.28) ** 2) / 0.028)) * 96;
        const l2 = Math.exp(-(((u - 0.17) ** 2) / 0.016 + ((v - 0.72) ** 2) / 0.03)) * 84;
        const r1 = Math.exp(-(((u - 0.87) ** 2) / 0.013 + ((v - 0.36) ** 2) / 0.026)) * 102;
        const r2 = Math.exp(-(((u - 0.83) ** 2) / 0.015 + ((v - 0.78) ** 2) / 0.028)) * 86;
        const saddle =
          (Math.sin((u * 3.2 + v * 1.6) * Math.PI + 0.5) * 0.5 + 0.5) * 26 +
          Math.cos((u * 5.0 - v * 2.2) * Math.PI + 0.3) * 9;
        return Math.max(0, l1 + l2 + r1 + r2 + saddle);
      };

      const allSlices = Array.from({ length: slices }, (_, r) => {
        const v = r / (slices - 1);
        const baseY = 92 + v * (viewH - 135);
        const rowSkew = (v - 0.5) * 52;

        const linePts: Array<{ x: number; y: number }> = [];
        for (let c = 0; c <= samples; c++) {
          const u = c / samples;
          const x = -50 + u * (viewW + 100) + rowSkew;
          const z = elevationAt(u, v);
          linePts.push({ x, y: baseY - z });
        }

        const strokePath = linePts
          .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' ');
        const first = linePts[0];
        const last = linePts[linePts.length - 1];
        const skirtPath = `${strokePath} L${last.x.toFixed(1)},${(baseY + 42).toFixed(1)} L${first.x.toFixed(1)},${(baseY + 42).toFixed(1)} Z`;

        return {
          r,
          strokePath,
          skirtPath,
          isAccent: r % 5 === 2,
          isMajor: r % 3 === 0,
        };
      });

      return {
        far: allSlices.slice(0, 11),
        mid: allSlices.slice(11, 23),
        near: allSlices.slice(23),
      };
    }, []);

    const renderBand = (items: typeof bands.far) =>
      items.map((sl) => (
        <g key={sl.r}>
          <path d={sl.skirtPath} fill="#F6F4EE" fillOpacity="0.88" stroke="none" />
          <path
            d={sl.strokePath}
            fill="none"
            stroke={sl.isAccent ? '#1B43B8' : '#161614'}
            strokeOpacity={sl.isAccent ? 0.64 : sl.isMajor ? 0.42 : 0.2}
            strokeWidth={sl.isAccent ? 1.2 : sl.isMajor ? 0.95 : 0.75}
          />
        </g>
      ));

    return (
      <div className={styles.backdrop} aria-hidden="true">
        <svg
          className={styles.backdropSvg}
          viewBox="0 0 1440 980"
          preserveAspectRatio="xMidYMid slice"
          opacity="0.72"
        >
          <line
            x1="187"
            y1="20"
            x2="187"
            y2="960"
            stroke="rgba(27, 67, 184, 0.22)"
            strokeDasharray="3 6"
            strokeWidth="0.9"
          />
          <line
            x1="1253"
            y1="20"
            x2="1253"
            y2="960"
            stroke="rgba(27, 67, 184, 0.22)"
            strokeDasharray="3 6"
            strokeWidth="0.9"
          />

          <g ref={farRef} style={{ willChange: 'transform' }}>
            {renderBand(bands.far)}
          </g>
          <g ref={midRef} style={{ willChange: 'transform' }}>
            {renderBand(bands.mid)}
          </g>
          <g ref={nearRef} style={{ willChange: 'transform' }}>
            {renderBand(bands.near)}
            <g stroke="#1B43B8" strokeWidth="1.2" fill="#F6F4EE">
              <circle cx="187" cy="245" r="3.4" />
              <circle cx="1253" cy="315" r="3.4" />
            </g>
          </g>
        </svg>

        <div className={styles.veilCenter} />
      </div>
    );
  }),
);
