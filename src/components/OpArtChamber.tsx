import styles from './OpArtChamber.module.css';

export interface ChamberState {
  pointerX: number;
  pointerY: number;
  scrollProgress: number;
}

interface OpArtChamberProps {
  state: ChamberState;
}

interface MeshPoint {
  x: number;
  y: number;
  z: number;
}

const VIEW_W = 1440;
const VIEW_H = 560;
const COLS = 44;
const ROWS = 22;

/**
 * Fig. 01 — Full-Bleed Warped Geodesic Saddle-Lens Mesh (Vasarely Spatial Field).
 * Covers 100% of the hero canvas edge-to-edge with a continuous mathematically
 * displaced 3D surface combining:
 *   1. A sweeping hyperbolic saddle wave across the entire viewport width,
 *   2. A Vasarely spherical optical bulge/lens tracking the pointer,
 *   3. A counter-phase scroll depression wave & shaded Op-Art crest diamonds.
 * Driven simultaneously by pointer movement AND scroll progression.
 */
export function OpArtChamber({ state }: OpArtChamberProps) {
  const { pointerX, pointerY, scrollProgress } = state;

  // Primary Vasarely lens focal center tracks pointer across the full canvas
  const lens1X = VIEW_W * (0.5 + pointerX * 0.34);
  const lens1Y = VIEW_H * (0.48 + pointerY * 0.3);

  // Secondary counter-phase harmonic lens glides smoothly with scroll
  const lens2X = VIEW_W * (0.26 + Math.sin(scrollProgress * Math.PI * 1.1) * 0.24);
  const lens2Y = VIEW_H * (0.56 - Math.cos(scrollProgress * Math.PI * 0.9) * 0.18);

  const wavePhase = scrollProgress * Math.PI * 1.35 + pointerX * 0.65;

  // Compute displaced 2D/3D lattice vertices covering edge-to-edge with overscan margin
  const padX = 90;
  const padY = 65;
  const grid: MeshPoint[][] = [];

  for (let r = 0; r <= ROWS; r++) {
    const v = r / ROWS;
    const baseY = -padY + v * (VIEW_H + padY * 2);
    const row: MeshPoint[] = [];

    for (let c = 0; c <= COLS; c++) {
      const u = c / COLS;
      const baseX = -padX + u * (VIEW_W + padX * 2);

      // 1. Continuous hyperbolic saddle harmonic spanning entire hero width
      const saddle =
        Math.sin(u * Math.PI * 2.4 + wavePhase) * Math.cos(v * Math.PI * 1.8 - pointerY * 0.55);

      // 2. Primary Vasarely spherical optical bulge around pointer lens
      const dx1 = baseX - lens1X;
      const dy1 = baseY - lens1Y;
      const dist1Sq = dx1 * dx1 + dy1 * dy1;
      const sigma1 = 235;
      const g1 = Math.exp(-dist1Sq / (2 * sigma1 * sigma1));

      // 3. Secondary counter-phase optical depression gliding with scroll
      const dx2 = baseX - lens2X;
      const dy2 = baseY - lens2Y;
      const dist2Sq = dx2 * dx2 + dy2 * dy2;
      const sigma2 = 250;
      const g2 = Math.exp(-dist2Sq / (2 * sigma2 * sigma2));

      // Radial lens distortion creates authentic Vasarely spherical optical relief
      const radialPush1 = g1 * 0.34;
      const radialPull2 = -g2 * 0.24;

      const x =
        baseX +
        dx1 * radialPush1 +
        dx2 * radialPull2 +
        Math.cos(v * Math.PI * 2.2 + wavePhase * 0.7) * 14;

      const y =
        baseY +
        dy1 * radialPush1 +
        dy2 * radialPull2 +
        saddle * 22 -
        g1 * 20 +
        g2 * 16;

      // Normalized elevation z in roughly [-1, +1] for Op-Art depth cueing
      const z = saddle * 0.45 + g1 * 0.9 - g2 * 0.65;
      row.push({ x, y, z });
    }
    grid.push(row);
  }

  // Build horizontal geodesic ribbons
  const hPaths = grid.map((row, r) => {
    const d = row
      .map((p, c) => `${c === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
    return {
      d,
      major: r % 4 === 0,
      mid: r % 2 === 0,
    };
  });

  // Build vertical geodesic meridians
  const vPaths = Array.from({ length: COLS + 1 }, (_, c) => {
    const d = grid
      .map((row, r) => `${r === 0 ? 'M' : 'L'}${row[c].x.toFixed(1)},${row[c].y.toFixed(1)}`)
      .join(' ');
    return {
      d,
      major: c % 4 === 0,
      mid: c % 2 === 0,
    };
  });

  // Selective Op-Art alternating shaded cells & micro-crosses on high-curvature peaks/valleys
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

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg
        className={styles.svg}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Op-Art curvature-weighted checkerboard facets creating tactile 3D relief */}
        <g>
          {facets.map((f, idx) => (
            <polygon key={idx} points={f.pts} fill={f.fill} fillOpacity={f.opacity} />
          ))}
        </g>

        {/* Horizontal geodesic latitude contours */}
        <g fill="none">
          {hPaths.map((p, r) => (
            <path
              key={`h-${r}`}
              d={p.d}
              stroke={p.major ? '#1B43B8' : '#161614'}
              strokeOpacity={p.major ? 0.44 : p.mid ? 0.25 : 0.14}
              strokeWidth={p.major ? 1.1 : 0.75}
            />
          ))}
        </g>

        {/* Vertical geodesic longitude meridians */}
        <g fill="none">
          {vPaths.map((p, c) => (
            <path
              key={`v-${c}`}
              d={p.d}
              stroke={p.major ? '#1B43B8' : '#161614'}
              strokeOpacity={p.major ? 0.4 : p.mid ? 0.23 : 0.13}
              strokeWidth={p.major ? 1.05 : 0.75}
            />
          ))}
        </g>

        {/* Subtle precision crosshairs at primary optical lens apex */}
        <g
          transform={`translate(${lens1X.toFixed(1)}, ${lens1Y.toFixed(1)})`}
          stroke="#1B43B8"
          opacity="0.48"
        >
          <circle cx="0" cy="0" r="24" fill="none" strokeWidth="0.9" strokeDasharray="3 4" />
          <line x1="-14" y1="0" x2="14" y2="0" strokeWidth="1" />
          <line x1="0" y1="-14" x2="0" y2="14" strokeWidth="1" />
        </g>
      </svg>

      <div className={styles.veil} />
    </div>
  );
}
