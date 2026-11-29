import { forwardRef, memo, useImperativeHandle, useMemo, useRef } from 'react';
import styles from './MarginFrame.module.css';

export interface EscherHandle {
  update: (scrollProgress: number) => void;
}

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = Math.sin(Math.PI / 6);

function iso(u: number, v: number, h: number, ox: number, oy: number, scale: number) {
  return {
    x: ox + (u - v) * COS30 * scale,
    y: oy + (u + v) * SIN30 * scale - h * scale,
  };
}

function ptsStr(pts: Array<{ x: number; y: number }>) {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

interface IsoBoxProps {
  u: number;
  v: number;
  h: number;
  du: number;
  dv: number;
  dh: number;
  ox: number;
  oy: number;
  scale: number;
  accent?: boolean;
  keyId: string;
}

function renderIsoBox({ u, v, h, du, dv, dh, ox, oy, scale, accent = false, keyId }: IsoBoxProps) {
  const p = (iu: number, iv: number, ih: number) => iso(iu, iv, ih, ox, oy, scale);

  const top = [p(u, v, h + dh), p(u + du, v, h + dh), p(u + du, v + dv, h + dh), p(u, v + dv, h + dh)];
  const left = [p(u, v + dv, h + dh), p(u + du, v + dv, h + dh), p(u + du, v + dv, h), p(u, v + dv, h)];
  const right = [p(u + du, v, h + dh), p(u + du, v + dv, h + dh), p(u + du, v + dv, h), p(u + du, v, h)];

  const topFill = accent ? '#DCE4F8' : '#FAF8F3';
  const leftFill = accent ? '#1B43B8' : '#D5CFC1';
  const rightFill = accent ? '#102A76' : '#262623';

  return (
    <g key={keyId} stroke="rgba(22, 22, 20, 0.28)" strokeWidth="0.7" strokeLinejoin="round">
      <polygon points={ptsStr(top)} fill={topFill} />
      <polygon points={ptsStr(left)} fill={leftFill} />
      <polygon points={ptsStr(right)} fill={rightFill} />
    </g>
  );
}

/**
 * Full-Width Blended Axonometric Escher Architectural Field.
 * Static React.memo SVG with 3 direct-DOM GPU parallax tiers — zero React re-renders on scroll.
 */
export const EscherElevation = memo(
  forwardRef<EscherHandle>(function EscherElevation(_, ref) {
    const farRef = useRef<SVGGElement | null>(null);
    const midRef = useRef<SVGGElement | null>(null);
    const nearRef = useRef<SVGGElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        update(scrollProgress: number) {
          const shiftFar = (scrollProgress - 0.5) * -28;
          const shiftMid = (scrollProgress - 0.5) * 18;
          const shiftNear = (scrollProgress - 0.5) * 44;

          if (farRef.current) {
            farRef.current.style.transform = `translate3d(0, ${shiftFar.toFixed(1)}px, 0)`;
          }
          if (midRef.current) {
            midRef.current.style.transform = `translate3d(0, ${shiftMid.toFixed(1)}px, 0)`;
          }
          if (nearRef.current) {
            nearRef.current.style.transform = `translate3d(0, ${shiftNear.toFixed(1)}px, 0)`;
          }
        },
      }),
      [],
    );

    const scene = useMemo(() => {
      const s = 22;
      const renderStairFlight = (
        baseU: number,
        baseV: number,
        baseH: number,
        dir: 'u' | 'v',
        steps: number,
        ox: number,
        oy: number,
        scale: number,
        prefix: string,
        accentStep: number,
      ) =>
        Array.from({ length: steps }, (_, i) =>
          renderIsoBox({
            u: dir === 'u' ? baseU + i * 0.55 : baseU,
            v: dir === 'v' ? baseV + i * 0.55 : baseV,
            h: baseH + i * 0.34,
            du: dir === 'u' ? 0.58 : 1.05,
            dv: dir === 'v' ? 0.58 : 1.05,
            dh: 0.36,
            ox,
            oy,
            scale,
            accent: i === accentStep,
            keyId: `${prefix}-${i}`,
          }),
        );

      const renderCluster = (ox: number, oy: number, scale: number, id: string, mirror = false) => {
        const sc = mirror ? scale * 0.92 : scale;
        return (
          <g key={id}>
            {renderIsoBox({ u: 0, v: 0, h: 0, du: 3.6, dv: 3.6, dh: 0.65, ox, oy, scale: sc, keyId: `${id}-base` })}
            {renderIsoBox({ u: 0, v: 0, h: 0.65, du: 1.05, dv: 1.05, dh: 3.1, ox, oy, scale: sc, accent: !mirror, keyId: `${id}-p1` })}
            {renderIsoBox({ u: 2.55, v: 0, h: 0.65, du: 1.05, dv: 1.05, dh: 3.1, ox, oy, scale: sc, accent: mirror, keyId: `${id}-p2` })}
            {renderIsoBox({ u: 0, v: 2.55, h: 0.65, du: 1.05, dv: 1.05, dh: 2.4, ox, oy, scale: sc, keyId: `${id}-p3` })}
            {renderStairFlight(1.0, 0.1, 0.65, 'u', 4, ox, oy, sc, `${id}-s1`, 2)}
            {renderStairFlight(2.55, 1.05, 1.55, 'v', 4, ox, oy, sc, `${id}-s2`, 1)}
            {renderIsoBox({ u: 0, v: 0, h: 3.75, du: 3.6, dv: 1.0, dh: 0.55, ox, oy, scale: sc, keyId: `${id}-cap1` })}
            {renderIsoBox({ u: 0, v: 2.55, h: 2.55, du: 3.6, dv: 1.05, dh: 0.55, ox, oy, scale: sc, accent: true, keyId: `${id}-cap2` })}
            {renderIsoBox({ u: 0, v: 1.0, h: 3.1, du: 1.0, dv: 1.6, dh: 0.55, ox, oy, scale: sc, keyId: `${id}-ret` })}
          </g>
        );
      };

      const isoRays = Array.from({ length: 24 }, (_, i) => -220 + i * 95);

      return {
        isoRays,
        farNodes: (
          <>
            {renderIsoBox({ u: -2, v: 0, h: 0, du: 16, dv: 0.7, dh: 0.45, ox: 460, oy: 290, scale: 18, keyId: 'far-span-1' })}
            {renderIsoBox({ u: -2, v: 0, h: 0, du: 16, dv: 0.7, dh: 0.45, ox: 340, oy: 770, scale: 18, accent: true, keyId: 'far-span-2' })}
            {renderCluster(720, 480, 17, 'center-ghost', true)}
          </>
        ),
        midNodes: (
          <>
            {renderCluster(145, 220, s, 'left-top', false)}
            {renderCluster(1275, 340, s, 'right-mid', true)}
            {renderCluster(175, 840, s, 'left-bot', true)}
          </>
        ),
        nearNodes: (
          <>
            {renderCluster(1250, 900, s * 1.04, 'right-bot', false)}
            {renderCluster(1290, 110, s * 0.84, 'right-top', false)}
            {renderCluster(110, 560, s * 0.86, 'left-mid', false)}
          </>
        ),
      };
    }, []);

    return (
      <div className={styles.backdrop} aria-hidden="true">
        <svg
          className={styles.backdropSvg}
          viewBox="0 0 1440 1120"
          preserveAspectRatio="xMidYMid slice"
          opacity="0.56"
        >
          <g stroke="rgba(22, 22, 20, 0.085)" strokeWidth="0.75">
            {scene.isoRays.map((offset, i) => (
              <g key={i}>
                <line x1={offset} y1="0" x2={offset + 1120 * COS30} y2="1120" />
                <line x1={offset + 960} y1="0" x2={offset + 960 - 1120 * COS30} y2="1120" />
              </g>
            ))}
          </g>

          <g ref={farRef} opacity="0.55" style={{ willChange: 'transform' }}>
            {scene.farNodes}
          </g>
          <g ref={midRef} opacity="0.82" style={{ willChange: 'transform' }}>
            {scene.midNodes}
          </g>
          <g ref={nearRef} opacity="0.9" style={{ willChange: 'transform' }}>
            {scene.nearNodes}
          </g>
        </svg>

        <div className={styles.veilCenter} />
      </div>
    );
  }),
);
