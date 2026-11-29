import { forwardRef, memo, useImperativeHandle, useMemo, useRef } from 'react';
import styles from './MoirePlate.module.css';

export interface MoireHandle {
  update: (scrollPhase: number, pointerX: number, pointerY: number) => void;
}

/**
 * Fig. 02 — Triple-Layer Compound Moiré Interference Field.
 * All 3 static grating layers render ONCE via React.memo; scroll & pointer mutate
 * only 2 SVG group transforms directly in RAF with zero React re-renders.
 */
export const MoirePlate = memo(
  forwardRef<MoireHandle>(function MoirePlate(_, ref) {
    const layerBRef = useRef<SVGGElement | null>(null);
    const layerCRef = useRef<SVGGElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        update(scrollPhase: number, pointerX: number, pointerY: number) {
          const scrollShiftX = scrollPhase * 42 + pointerX * 14;
          const scrollShiftY = scrollPhase * 16 + pointerY * 10;
          const scrollAngle = scrollPhase * 3.2 + pointerX * 1.2;

          const lensCx = 640 + pointerX * 240;
          const lensCy = 460 + pointerY * 165 + scrollPhase * 30;
          const lensAngle = -scrollPhase * 2.2 + pointerY * 3.8;

          if (layerBRef.current) {
            layerBRef.current.setAttribute(
              'transform',
              `translate(${scrollShiftX.toFixed(1)}, ${scrollShiftY.toFixed(1)}) rotate(${scrollAngle.toFixed(2)} 640 460)`,
            );
          }
          if (layerCRef.current) {
            layerCRef.current.setAttribute(
              'transform',
              `translate(${lensCx.toFixed(1)}, ${lensCy.toFixed(1)}) rotate(${lensAngle.toFixed(2)})`,
            );
          }
        },
      }),
      [],
    );

    const geometry = useMemo(() => {
      const rings = Array.from({ length: 42 }, (_, i) => 18 + i * 15);
      const lensRings = Array.from({ length: 26 }, (_, i) => 14 + i * 12);
      const rays = Array.from({ length: 64 }, (_, i) => {
        const a = (i / 64) * Math.PI * 2;
        return {
          x2: (998 + Math.cos(a) * 560).toFixed(1),
          y2: (352 + Math.sin(a) * 560).toFixed(1),
        };
      });
      return { rings, lensRings, rays };
    }, []);

    return (
      <div className={styles.backdrop} aria-hidden="true">
        <svg
          className={styles.svg}
          viewBox="0 0 1280 920"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id="moireBandSlit" width="9" height="9" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="9" stroke="rgba(22, 22, 20, 0.065)" strokeWidth="0.75" />
            </pattern>
            <pattern
              id="moireCrossHatch"
              width="12"
              height="12"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(28)"
            >
              <line x1="0" y1="0" x2="0" y2="12" stroke="rgba(27, 67, 184, 0.08)" strokeWidth="0.75" />
            </pattern>
          </defs>

          <rect width="1280" height="920" fill="url(#moireBandSlit)" />
          <rect width="1280" height="920" fill="url(#moireCrossHatch)" />

          {/* Layer A — Fixed 3-pole carbon reference elliptic field */}
          <g fill="none" stroke="#161614" strokeWidth="0.9" opacity="0.34">
            {geometry.rings.map((r, i) => (
              <ellipse key={`a-1-${i}`} cx="260" cy="240" rx={r * 1.24} ry={r * 0.82} />
            ))}
            {geometry.rings.map((r, i) => (
              <ellipse key={`a-2-${i}`} cx="1020" cy="360" rx={r * 1.24} ry={r * 0.82} />
            ))}
            {geometry.rings.map((r, i) => (
              <ellipse key={`a-3-${i}`} cx="420" cy="760" rx={r * 1.24} ry={r * 0.82} />
            ))}
          </g>

          {/* Layer B — Scroll + pointer counter-rotated cobalt ellipses & radial sunburst */}
          <g
            ref={layerBRef}
            fill="none"
            stroke="#1B43B8"
            strokeWidth="0.9"
            opacity="0.44"
            transform="translate(10, 4) rotate(0.8 640 460)"
          >
            {geometry.rings.map((r, i) => (
              <ellipse key={`b-1-${i}`} cx="282" cy="248" rx={r * 1.24} ry={r * 0.82} />
            ))}
            {geometry.rings.map((r, i) => (
              <ellipse key={`b-2-${i}`} cx="998" cy="352" rx={r * 1.24} ry={r * 0.82} />
            ))}
            <g opacity="0.52" strokeWidth="0.7">
              {geometry.rays.map((ray, idx) => (
                <line key={`ray-${idx}`} x1="998" y1="352" x2={ray.x2} y2={ray.y2} />
              ))}
            </g>
          </g>

          {/* Layer C — Pointer-steered floating interference ring lens */}
          <g
            ref={layerCRef}
            fill="none"
            stroke="#161614"
            strokeWidth="0.85"
            opacity="0.32"
            transform="translate(640, 460)"
          >
            {geometry.lensRings.map((r, i) => (
              <ellipse
                key={`c-${i}`}
                cx="0"
                cy="0"
                rx={r * 1.12}
                ry={r * 0.88}
                stroke={i % 4 === 0 ? '#1B43B8' : '#161614'}
                strokeOpacity={i % 4 === 0 ? 0.58 : 0.32}
              />
            ))}
            <line x1="-18" y1="0" x2="18" y2="0" stroke="#1B43B8" strokeWidth="1" opacity="0.55" />
            <line x1="0" y1="-18" x2="0" y2="18" stroke="#1B43B8" strokeWidth="1" opacity="0.55" />
          </g>
        </svg>

        <div className={styles.veil} />
      </div>
    );
  }),
);
