import styles from './IsometricLattice.module.css';

interface IsometricLatticeProps {
  inverted: boolean;
  scrollShift?: number;
}

type CellKind = 'macro' | 'subdivided' | 'recessed';

interface CellSpec {
  cx: number;
  cy: number;
  kind: CellKind;
  accent: boolean;
}

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = Math.sin(Math.PI / 6);

function cubeFaces(cx: number, cy: number, side: number) {
  const dx = side * COS30;
  const dy = side * SIN30;
  return {
    top: `${cx},${cy - side} ${cx + dx},${cy - dy} ${cx},${cy} ${cx - dx},${cy - dy}`,
    left: `${cx - dx},${cy - dy} ${cx},${cy} ${cx},${cy + side} ${cx - dx},${cy + dy}`,
    right: `${cx},${cy} ${cx + dx},${cy - dy} ${cx + dx},${cy + dy} ${cx},${cy + side}`,
  };
}

/**
 * Fig. 03 — Multi-Scale Vasarely / Escher Isometric Megastructure.
 * Combines macro isometric blocks, 2×2 subdivided micro-cube clusters, and
 * nested beveled alcoves with hatched shadow planes. Toggling polarity flips
 * every scale simultaneously from extruded architecture to recessed cavities.
 */
export function IsometricLattice({ inverted, scrollShift = 0 }: IsometricLatticeProps) {
  const side = 36;
  const dx = side * COS30;
  const dy = side * SIN30;

  const cells: CellSpec[] = [];
  const cols = 22;
  const rows = 9;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = c * dx * 2 + (r % 2 === 1 ? dx : 0) - 12;
      const cy = r * (side + dy) + 12;
      const hash = (c * 5 + r * 3) % 11;
      const kind: CellKind =
        hash === 2 || hash === 7
          ? 'subdivided'
          : hash === 4 || hash === 9
            ? 'recessed'
            : 'macro';
      const accent = (c + r) % 6 === 2;
      cells.push({ cx, cy, kind, accent });
    }
  }

  // Bistable polarity palettes
  const topLight = inverted ? '#20201D' : '#FAF8F3';
  const leftTone = inverted ? '#E7E2D6' : '#C9C3B4';
  const rightTone = inverted ? '#B7B1A2' : '#232320';

  const topAccent = inverted ? '#102A76' : '#DCE4F8';
  const leftAccent = inverted ? '#4C6ECB' : '#1B43B8';
  const rightAccent = inverted ? '#DCE4F8' : '#102A76';

  const renderCube = (
    cx: number,
    cy: number,
    s: number,
    accent: boolean,
    key: string,
    withRecess = false,
  ) => {
    const f = cubeFaces(cx, cy, s);
    const inner = withRecess ? cubeFaces(cx, cy, s * 0.56) : null;

    return (
      <g key={key} stroke="rgba(22, 22, 20, 0.24)" strokeWidth="0.65" strokeLinejoin="round">
        <polygon className={styles.facet} points={f.top} fill={accent ? topAccent : topLight} />
        <polygon className={styles.facet} points={f.left} fill={accent ? leftAccent : leftTone} />
        <polygon className={styles.facet} points={f.right} fill={accent ? rightAccent : rightTone} />

        {/* Subtle architectural hatching on shadowed right face */}
        <polygon points={f.right} fill="url(#isoHatch)" stroke="none" opacity="0.45" />

        {/* Nested inverted inner alcove creates impossible Escher double-depth */}
        {inner && (
          <>
            <polygon
              className={styles.facet}
              points={inner.top}
              fill={accent ? rightAccent : rightTone}
            />
            <polygon
              className={styles.facet}
              points={inner.left}
              fill={accent ? topAccent : topLight}
            />
            <polygon
              className={styles.facet}
              points={inner.right}
              fill={accent ? leftAccent : leftTone}
            />
          </>
        )}
      </g>
    );
  };

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg
        className={styles.svg}
        viewBox="0 0 1280 480"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id="isoHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
            <line x1="0" y1="0" x2="0" y2="5" stroke="rgba(246, 244, 238, 0.35)" strokeWidth="0.7" />
          </pattern>
        </defs>

        <g transform={`translate(0, ${(scrollShift * 22).toFixed(1)})`}>
          {cells.map((cell, idx) => {
            if (cell.kind === 'subdivided') {
              // Subdivide single macro hexagonal footprint into 4 nested half-scale isometric cubes
              const sub = side * 0.5;
              const sdx = sub * COS30;
              const sdy = sub * SIN30;
              return (
                <g key={idx}>
                  {renderCube(cell.cx, cell.cy - sub, sub, cell.accent, `${idx}-t`)}
                  {renderCube(cell.cx - sdx, cell.cy + sdy, sub, false, `${idx}-l`)}
                  {renderCube(cell.cx + sdx, cell.cy + sdy, sub, false, `${idx}-r`)}
                  {renderCube(cell.cx, cell.cy, sub, !cell.accent, `${idx}-c`)}
                </g>
              );
            }

            return renderCube(
              cell.cx,
              cell.cy,
              side,
              cell.accent,
              `${idx}`,
              cell.kind === 'recessed',
            );
          })}
        </g>
      </svg>

      <div className={styles.veil} />
    </div>
  );
}
