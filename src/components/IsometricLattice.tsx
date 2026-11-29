import { forwardRef, memo, useImperativeHandle, useMemo, useRef } from 'react';
import styles from './IsometricLattice.module.css';

export interface IsometricHandle {
  update: (scrollShift: number) => void;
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
 * Multi-Scale Vasarely / Escher Isometric Megastructure backdrop.
 * Precomputed once in React.memo; scroll parallax mutates a single GPU transform ref.
 */
export const IsometricLattice = memo(
  forwardRef<IsometricHandle>(function IsometricLattice(_, ref) {
    const groupRef = useRef<SVGGElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        update(scrollShift: number) {
          if (groupRef.current) {
            groupRef.current.style.transform = `translate3d(0, ${(scrollShift * 24).toFixed(1)}px, 0)`;
          }
        },
      }),
      [],
    );

    const tiles = useMemo(() => {
      const side = 36;
      const dx = side * COS30;
      const dy = side * SIN30;

      const cells: CellSpec[] = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 22; c++) {
          const cx = c * dx * 2 + (r % 2 === 1 ? dx : 0) - 12;
          const cy = r * (side + dy) + 12;
          const hash = (c * 5 + r * 3) % 11;
          const kind: CellKind =
            hash === 2 || hash === 7
              ? 'subdivided'
              : hash === 4 || hash === 9
                ? 'recessed'
                : 'macro';
          cells.push({ cx, cy, kind, accent: (c + r) % 6 === 2 });
        }
      }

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

        const topFill = accent ? '#DCE4F8' : '#FAF8F3';
        const leftFill = accent ? '#1B43B8' : '#C9C3B4';
        const rightFill = accent ? '#102A76' : '#232320';

        return (
          <g key={key} stroke="rgba(22, 22, 20, 0.24)" strokeWidth="0.65" strokeLinejoin="round">
            <polygon points={f.top} fill={topFill} />
            <polygon points={f.left} fill={leftFill} />
            <polygon points={f.right} fill={rightFill} />
            <polygon points={f.right} fill="url(#isoHatch)" stroke="none" opacity="0.45" />
            {inner && (
              <>
                <polygon points={inner.top} fill={rightFill} />
                <polygon points={inner.left} fill={topFill} />
                <polygon points={inner.right} fill={leftFill} />
              </>
            )}
          </g>
        );
      };

      return cells.map((cell, idx) => {
        if (cell.kind === 'subdivided') {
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
        return renderCube(cell.cx, cell.cy, side, cell.accent, `${idx}`, cell.kind === 'recessed');
      });
    }, []);

    return (
      <div className={styles.backdrop} aria-hidden="true">
        <svg
          className={styles.svg}
          viewBox="0 0 1280 480"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern
              id="isoHatch"
              width="5"
              height="5"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(30)"
            >
              <line x1="0" y1="0" x2="0" y2="5" stroke="rgba(246, 244, 238, 0.35)" strokeWidth="0.7" />
            </pattern>
          </defs>

          <g ref={groupRef} style={{ willChange: 'transform' }}>
            {tiles}
          </g>
        </svg>

        <div className={styles.veil} />
      </div>
    );
  }),
);
