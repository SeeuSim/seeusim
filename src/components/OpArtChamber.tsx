import { forwardRef, memo, useImperativeHandle, useMemo, useRef } from 'react';
import styles from './OpArtChamber.module.css';

export interface ChamberHandle {
  update: (pointerX: number, pointerY: number, scrollProgress: number) => void;
}

interface MeshPoint {
  x: number;
  y: number;
  z: number;
}

const VIEW_W = 1440;
const VIEW_H = 560;
const COLS = 42;
const ROWS = 20;

/**
 * Fig. 01 — Full-Bleed Warped Geodesic Saddle-Lens Mesh.
 * Geometry is computed ONCE and split into 3 GPU-composited parallax layers
 * (minor lattice, major cobalt harmonics + Op-Art facets, and floating optical lens).
 * Scroll and mouse pointer move layers directly via DOM transforms with ZERO React re-renders.
 */
export const OpArtChamber = memo(
  forwardRef<ChamberHandle>(function OpArtChamber(_, ref) {
    const baseLayerRef = useRef<SVGGElement | null>(null);
    const majorLayerRef = useRef<SVGGElement | null>(null);
    const lensLayerRef = useRef<SVGGElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        update(pointerX: number, pointerY: number, scrollProgress: number) {
          const baseTx = pointerX * -10;
          const baseTy = pointerY * -7 + scrollProgress * -18;

          const majorTx = pointerX * 18;
          const majorTy = pointerY * 12 + scrollProgress * 26;

          const lensTx = pointerX * 260;
          const lensTy = pointerY * 120 + scrollProgress * -38;

          if (baseLayerRef.current) {
            baseLayerRef.current.style.transform = `translate3d(${baseTx.toFixed(1)}px, ${baseTy.toFixed(1)}px, 0)`;
          }
          if (majorLayerRef.current) {
            majorLayerRef.current.style.transform = `translate3d(${majorTx.toFixed(1)}px, ${majorTy.toFixed(1)}px, 0)`;
          }
          if (lensLayerRef.current) {
            lensLayerRef.current.style.transform = `translate3d(${lensTx.toFixed(1)}px, ${lensTy.toFixed(1)}px, 0)`;
          }
        },
      }),
      [],
    );

    const geometry = useMemo(() => {
      const padX = 110;
      const padY = 85;
      const lens1X = VIEW_W * 0.56;
      const lens1Y = VIEW_H * 0.46;
      const lens2X = VIEW_W * 0.24;
      const lens2Y = VIEW_H * 0.58;

      const grid: MeshPoint[][] = [];
      for (let r = 0; r <= ROWS; r++) {
        const v = r / ROWS;
        const baseY = -padY + v * (VIEW_H + padY * 2);
        const row: MeshPoint[] = [];

        for (let c = 0; c <= COLS; c++) {
          const u = c / COLS;
          const baseX = -padX + u * (VIEW_W + padX * 2);

          const saddle = Math.sin(u * Math.PI * 2.4 + 0.35) * Math.cos(v * Math.PI * 1.8);

          const dx1 = baseX - lens1X;
          const dy1 = baseY - lens1Y;
          const g1 = Math.exp(-(dx1 * dx1 + dy1 * dy1) / (2 * 245 * 245));

          const dx2 = baseX - lens2X;
          const dy2 = baseY - lens2Y;
          const g2 = Math.exp(-(dx2 * dx2 + dy2 * dy2) / (2 * 260 * 260));

          const radialPush1 = g1 * 0.34;
          const radialPull2 = -g2 * 0.24;

          const x =
            baseX +
            dx1 * radialPush1 +
            dx2 * radialPull2 +
            Math.cos(v * Math.PI * 2.2 + 0.25) * 14;
          const y = baseY + dy1 * radialPush1 + dy2 * radialPull2 + saddle * 22 - g1 * 20 + g2 * 16;
          const z = saddle * 0.45 + g1 * 0.9 - g2 * 0.65;

          row.push({ x, y, z });
        }
        grid.push(row);
      }

      const minorPaths: string[] = [];
      const majorPaths: string[] = [];

      for (let r = 0; r <= ROWS; r++) {
        const d = grid[r]
          .map((p, c) => `${c === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' ');
        if (r % 4 === 0) majorPaths.push(d);
        else minorPaths.push(d);
      }

      for (let c = 0; c <= COLS; c++) {
        const d = grid
          .map((row, r) => `${r === 0 ? 'M' : 'L'}${row[c].x.toFixed(1)},${row[c].y.toFixed(1)}`)
          .join(' ');
        if (c % 4 === 0) majorPaths.push(d);
        else minorPaths.push(d);
      }

      const facets: Array<{ pts: string; fill: string; opacity: string }> = [];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if ((r + c) % 2 !== 0) continue;
          const p00 = grid[r][c];
          const p10 = grid[r][c + 1];
          const p11 = grid[r + 1][c + 1];
          const p01 = grid[r + 1][c];
          const avgZ = (p00.z + p10.z + p11.z + p01.z) * 0.25;

          if (Math.abs(avgZ) > 0.34) {
            const strength = Math.min(1, (Math.abs(avgZ) - 0.34) / 0.72);
            facets.push({
              pts: `${p00.x.toFixed(1)},${p00.y.toFixed(1)} ${p10.x.toFixed(1)},${p10.y.toFixed(1)} ${p11.x.toFixed(1)},${p11.y.toFixed(1)} ${p01.x.toFixed(1)},${p01.y.toFixed(1)}`,
              fill: avgZ > 0 ? '#1B43B8' : '#161614',
              opacity: (0.04 + strength * 0.14).toFixed(3),
            });
          }
        }
      }

      const lensRings = Array.from({ length: 12 }, (_, i) => 22 + i * 24);
      return { minorPaths, majorPaths, facets, lensRings };
    }, []);

    return (
      <div className={styles.backdrop} aria-hidden="true">
        <svg
          className={styles.svg}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Layer 1: Base carbon geodesic field (subtle depth drift) */}
          <g ref={baseLayerRef} style={{ willChange: 'transform' }}>
            <g fill="none" stroke="#161614" strokeOpacity="0.18" strokeWidth="0.75">
              {geometry.minorPaths.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
          </g>

          {/* Layer 2: Cobalt major harmonic lattice + Op-Art curvature facets (mid parallax) */}
          <g ref={majorLayerRef} style={{ willChange: 'transform' }}>
            <g>
              {geometry.facets.map((f, idx) => (
                <polygon key={idx} points={f.pts} fill={f.fill} fillOpacity={f.opacity} />
              ))}
            </g>
            <g fill="none" stroke="#1B43B8" strokeOpacity="0.42" strokeWidth="1.05">
              {geometry.majorPaths.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
          </g>

          {/* Layer 3: Floating optical lens harmonic rings (foreground parallax) */}
          <g ref={lensLayerRef} style={{ willChange: 'transform' }}>
            <g transform={`translate(${VIEW_W * 0.54}, ${VIEW_H * 0.48})`} fill="none">
              {geometry.lensRings.map((r, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="0"
                  rx={r * 1.24}
                  ry={r * 0.78}
                  stroke={i % 3 === 0 ? '#1B43B8' : '#161614'}
                  strokeOpacity={i % 3 === 0 ? 0.34 : 0.14}
                  strokeWidth={i % 3 === 0 ? 0.95 : 0.7}
                />
              ))}
              <line x1="-18" y1="0" x2="18" y2="0" stroke="#1B43B8" strokeWidth="1" opacity="0.5" />
              <line x1="0" y1="-18" x2="0" y2="18" stroke="#1B43B8" strokeWidth="1" opacity="0.5" />
            </g>
          </g>
        </svg>

        <div className={styles.veil} />
      </div>
    );
  }),
);
