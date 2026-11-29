import styles from './MoirePlate.module.css';

export interface MoireState {
  scrollPhase: number;
  pointerX: number;
  pointerY: number;
}

interface MoirePlateProps {
  state: MoireState;
}

/**
 * Fig. 02 — Triple-Layer Compound Moiré Interference Field.
 * Layer A: Fixed 3-pole elliptic carbon grating + fine vertical slits.
 * Layer B: Scroll-rotated cobalt elliptic grating + 72-ray radial sunburst.
 * Layer C: Pointer-steered floating interference ring lens + angled hatching.
 * Overlapping spatial frequencies generate vivid 3D standing-wave fringes
 * reacting to both scroll AND pointer movement simultaneously.
 */
export function MoirePlate({ state }: MoirePlateProps) {
  const { scrollPhase, pointerX, pointerY } = state;

  const rings = Array.from({ length: 44 }, (_, i) => 18 + i * 14.5);
  const lensRings = Array.from({ length: 28 }, (_, i) => 14 + i * 11.5);
  const rays = Array.from({ length: 72 }, (_, i) => (i / 72) * Math.PI * 2);

  // Scroll drives Layer B counter-translation & angle
  const scrollShiftX = scrollPhase * 46 + pointerX * 14;
  const scrollShiftY = scrollPhase * 16 + pointerY * 10;
  const scrollAngle = scrollPhase * 3.4 + pointerX * 1.3;

  // Pointer steers Layer C floating optical interference lens across the viewport
  const lensCx = 640 + pointerX * 260;
  const lensCy = 460 + pointerY * 180 + scrollPhase * 32;
  const lensAngle = -scrollPhase * 2.4 + pointerY * 4.2;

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
            patternTransform={`rotate(${(28 + pointerX * 6 + scrollPhase * 4).toFixed(2)})`}
          >
            <line x1="0" y1="0" x2="0" y2="12" stroke="rgba(27, 67, 184, 0.085)" strokeWidth="0.75" />
          </pattern>
        </defs>

        <rect width="1280" height="920" fill="url(#moireBandSlit)" />
        <rect width="1280" height="920" fill="url(#moireCrossHatch)" />

        {/* Layer A — Fixed 3-pole carbon reference elliptic field */}
        <g fill="none" stroke="#161614" strokeWidth="0.9" opacity="0.34">
          {rings.map((r, i) => (
            <ellipse key={`a-1-${i}`} cx="260" cy="240" rx={r * 1.24} ry={r * 0.82} />
          ))}
          {rings.map((r, i) => (
            <ellipse key={`a-2-${i}`} cx="1020" cy="360" rx={r * 1.24} ry={r * 0.82} />
          ))}
          {rings.map((r, i) => (
            <ellipse key={`a-3-${i}`} cx="420" cy="760" rx={r * 1.24} ry={r * 0.82} />
          ))}
        </g>

        {/* Layer B — Scroll + pointer counter-rotated cobalt ellipses & 72-ray radial sunburst */}
        <g
          fill="none"
          stroke="#1B43B8"
          strokeWidth="0.9"
          opacity="0.44"
          transform={`translate(${scrollShiftX.toFixed(2)}, ${scrollShiftY.toFixed(2)}) rotate(${scrollAngle.toFixed(2)} 640 460)`}
        >
          {rings.map((r, i) => (
            <ellipse key={`b-1-${i}`} cx="282" cy="248" rx={r * 1.24} ry={r * 0.82} />
          ))}
          {rings.map((r, i) => (
            <ellipse key={`b-2-${i}`} cx="998" cy="352" rx={r * 1.24} ry={r * 0.82} />
          ))}

          {/* Fine radial starburst spokes anchored at right focal pole */}
          <g opacity="0.52" strokeWidth="0.7">
            {rays.map((a, idx) => (
              <line
                key={`ray-${idx}`}
                x1="998"
                y1="352"
                x2={(998 + Math.cos(a) * 560).toFixed(1)}
                y2={(352 + Math.sin(a) * 560).toFixed(1)}
              />
            ))}
          </g>
        </g>

        {/* Layer C — Pointer-steered floating interference ring lens */}
        <g
          fill="none"
          stroke="#161614"
          strokeWidth="0.85"
          opacity="0.32"
          transform={`translate(${lensCx.toFixed(1)}, ${lensCy.toFixed(1)}) rotate(${lensAngle.toFixed(2)})`}
        >
          {lensRings.map((r, i) => (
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
          {/* Subtle focal reticle inside floating interference lens */}
          <line x1="-18" y1="0" x2="18" y2="0" stroke="#1B43B8" strokeWidth="1" opacity="0.55" />
          <line x1="0" y1="-18" x2="0" y2="18" stroke="#1B43B8" strokeWidth="1" opacity="0.55" />
        </g>
      </svg>

      <div className={styles.veil} />
    </div>
  );
}
