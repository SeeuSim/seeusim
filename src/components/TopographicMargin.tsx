import styles from './MarginFrame.module.css';

interface TopographicMarginProps {
  scrollProgress: number;
  pointerX: number;
}

/**
 * Fig. 05 — Full-Width Blended Isometric Topographic Relief / Loss-Landscape Field.
 * Spans 100% of the Credentials band with 34 hidden-line elevation contour slices
 * rising into prominent twin peaks across the left and right flanks and dipping into
 * a quiet saddle pass behind the central reading column. Reacts to scroll & pointer.
 */
export function TopographicMargin({ scrollProgress, pointerX }: TopographicMarginProps) {
  const viewW = 1440;
  const viewH = 980;
  const slices = 34;
  const samples = 78;

  const phase = scrollProgress * Math.PI * 0.95 + pointerX * 0.42;
  const skewAmt = 54 + pointerX * 26;

  // Multi-peak optimization manifold: rich topographic peaks across both left & right
  // flanks plus gentle harmonic ridges weaving continuously through the center.
  const elevationAt = (u: number, v: number) => {
    // Left flank twin peaks
    const l1 = Math.exp(-(((u - (0.12 + Math.sin(phase) * 0.025)) ** 2) / 0.012 + ((v - 0.28) ** 2) / 0.028)) * 96;
    const l2 = Math.exp(-(((u - (0.18 - Math.cos(phase * 0.8) * 0.02)) ** 2) / 0.016 + ((v - 0.72) ** 2) / 0.03)) * 84;

    // Right flank twin peaks
    const r1 = Math.exp(-(((u - (0.88 - Math.sin(phase * 0.9) * 0.025)) ** 2) / 0.013 + ((v - 0.36) ** 2) / 0.026)) * 102;
    const r2 = Math.exp(-(((u - (0.82 + Math.cos(phase * 0.7) * 0.02)) ** 2) / 0.015 + ((v - 0.78) ** 2) / 0.028)) * 86;

    // Subtle central harmonic saddle wave linking left and right ridges seamlessly
    const saddle =
      (Math.sin((u * 3.2 + v * 1.6) * Math.PI + phase * 0.7) * 0.5 + 0.5) * 26 +
      Math.cos((u * 5.0 - v * 2.2) * Math.PI + phase * 0.45) * 9;

    return Math.max(0, l1 + l2 + r1 + r2 + saddle);
  };

  const sliceData = Array.from({ length: slices }, (_, r) => {
    const v = r / (slices - 1);
    const baseY = 92 + v * (viewH - 135);
    const rowSkew = (v - 0.5) * skewAmt;

    const linePts: Array<{ x: number; y: number }> = [];
    for (let c = 0; c <= samples; c++) {
      const u = c / samples;
      const x = -40 + u * (viewW + 80) + rowSkew;
      const z = elevationAt(u, v);
      const y = baseY - z;
      linePts.push({ x, y });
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

  // Flanking peak coordinate datum drop-lines
  const leftPeakX = 1440 * (0.12 + Math.sin(phase) * 0.025);
  const rightPeakX = 1440 * (0.88 - Math.sin(phase * 0.9) * 0.025);

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg
        className={styles.backdropSvg}
        viewBox={`0 0 ${viewW} ${viewH}`}
        preserveAspectRatio="xMidYMid slice"
        opacity="0.72"
      >
        {/* Subtle elevation datum lines through flanking peaks */}
        <line
          x1={leftPeakX.toFixed(1)}
          y1="20"
          x2={leftPeakX.toFixed(1)}
          y2={viewH - 20}
          stroke="rgba(27, 67, 184, 0.24)"
          strokeDasharray="3 6"
          strokeWidth="0.9"
        />
        <line
          x1={rightPeakX.toFixed(1)}
          y1="20"
          x2={rightPeakX.toFixed(1)}
          y2={viewH - 20}
          stroke="rgba(27, 67, 184, 0.24)"
          strokeDasharray="3 6"
          strokeWidth="0.9"
        />

        {/* Back-to-front hidden-line topographic slices */}
        {sliceData.map((sl) => (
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
        ))}

        {/* Precision elevation summit reticles on both flanks */}
        <g stroke="#1B43B8" strokeWidth="1.2" fill="#F6F4EE">
          <circle cx={leftPeakX.toFixed(1)} cy="245" r="3.4" />
          <circle cx={rightPeakX.toFixed(1)} cy="315" r="3.4" />
        </g>
      </svg>

      <div className={styles.veilCenter} />
    </div>
  );
}
