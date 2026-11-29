import { useEffect, useRef, useState } from 'react';
import { CERTIFICATIONS, EDUCATION, SKILL_GROUPS } from '../data/portfolio';
import { useScrollReveal } from '../utils/useScrollReveal';
import { createStableViewportHeight, isCoarsePointerDevice } from '../utils/viewport';
import marginStyles from './MarginFrame.module.css';
import { TopographicMargin } from './TopographicMargin';
import { VernierRail } from './VernierRail';
import styles from './SkillsCertsSection.module.css';

export function SkillsCertsSection() {
  const bandRef = useRef<HTMLElement | null>(null);
  const reveal = useScrollReveal<HTMLDivElement>();
  const targetPtrRef = useRef(0);
  const currentPtrRef = useRef(0);
  const startLoopRef = useRef<(() => void) | null>(null);

  const [scrollProgress, setScrollProgress] = useState(0.25);
  const [pointerX, setPointerX] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      isCoarsePointerDevice()
    ) {
      return;
    }

    const viewport = createStableViewportHeight();
    let scrollRaf = 0;
    let ptrRaf = 0;

    const tickPointer = () => {
      ptrRaf = 0;
      const dx = targetPtrRef.current - currentPtrRef.current;
      if (Math.abs(dx) > 0.001) {
        currentPtrRef.current += dx * 0.095;
        setPointerX(currentPtrRef.current);
        ptrRaf = window.requestAnimationFrame(tickPointer);
      }
    };

    const kickPointer = () => {
      if (!ptrRaf) ptrRaf = window.requestAnimationFrame(tickPointer);
    };

    startLoopRef.current = kickPointer;

    const updateScroll = () => {
      scrollRaf = 0;
      const el = bandRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = viewport.getHeight();
      const p = Math.max(0, Math.min(1, (vh * 0.68 - rect.top) / Math.max(rect.height, 1)));
      setScrollProgress(p);
    };

    const onScroll = () => {
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      startLoopRef.current = null;
      viewport.cleanup();
      window.removeEventListener('scroll', onScroll);
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      if (ptrRaf) window.cancelAnimationFrame(ptrRaf);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch' || isCoarsePointerDevice()) return;
    const el = bandRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    targetPtrRef.current = Math.max(-1, Math.min(1, nx));
    startLoopRef.current?.();
  };

  return (
    <section
      id="credentials"
      ref={bandRef}
      className={marginStyles.band}
      aria-labelledby="credentials-heading"
      onPointerMove={handlePointerMove}
      onPointerLeave={(e) => {
        if (e.pointerType === 'touch') return;
        targetPtrRef.current = 0;
        startLoopRef.current?.();
      }}
    >
      {/* Full-width blended Isometric Topographic Relief backdrop */}
      <TopographicMargin scrollProgress={scrollProgress} pointerX={pointerX} />

      <div className={marginStyles.grid}>
        <div className={marginStyles.marginLeft} aria-hidden="true" />

        {/* Center editorial column (dead-center 820px) */}
        <div
          ref={reveal.ref}
          className={[marginStyles.centerCol, styles.section, reveal.className]
            .filter(Boolean)
            .join(' ')}
          data-visible={reveal['data-visible']}
        >
          <div className={styles.sectionHeader}>
            <span className={styles.sectionIndex}>03</span>
            <h2 id="credentials-heading" className={styles.sectionTitle}>
              Education, Stack &amp; Credentials
            </h2>
          </div>

          {/* Education */}
          <div className={styles.subBlock}>
            <h3 className={styles.subHeading}>Education</h3>
            <div className={styles.eduCard}>
              <div className={styles.eduPeriod}>{EDUCATION.period}</div>
              <div>
                <p className={styles.eduSchool}>{EDUCATION.institution}</p>
                <p className={styles.eduDegree}>
                  {EDUCATION.degree} · {EDUCATION.honours}
                </p>
                <p className={styles.eduMeta}>
                  <strong>Focus Areas:</strong> {EDUCATION.focusAreas.join(' · ')}
                  <br />
                  <strong>Selected Coursework:</strong> {EDUCATION.coursework.join(', ')}
                </p>
              </div>
            </div>
          </div>

          {/* Technical Stack */}
          <div className={styles.subBlock}>
            <h3 className={styles.subHeading}>Technical Stack</h3>
            <div className={styles.skillsGrid}>
              {SKILL_GROUPS.map((group) => (
                <div key={group.category} className={styles.skillGroup}>
                  <h4 className={styles.skillCategory}>{group.category}</h4>
                  <p className={styles.skillItems}>{group.items.join(' · ')}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Curated Certifications */}
          <div className={styles.subBlock}>
            <h3 className={styles.subHeading}>Selected Certifications &amp; Merits</h3>
            <ul className={styles.certList}>
              {CERTIFICATIONS.map((cert) => (
                <li key={`${cert.name}-${cert.date}`} className={styles.certRow}>
                  <div className={styles.certMain}>
                    <span className={styles.certName}>{cert.name}</span>
                    <span className={styles.certIssuer}>— {cert.issuer}</span>
                  </div>
                  <span className={styles.certDate}>{cert.date}</span>
                  {cert.url ? (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.certLink}
                    >
                      Verify ↗
                    </a>
                  ) : (
                    <span className={styles.certDate} aria-label="Credential link pending update">
                      —
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right margin (wide desktop >= 1200px): sticky Vernier scroll-progress rail */}
        <div className={marginStyles.marginRight}>
          <VernierRail label="CRED · ISO-Z" progress={scrollProgress} side="right" />
        </div>
      </div>
    </section>
  );
}
