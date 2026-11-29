import { useEffect, useRef } from 'react';
import { CERTIFICATIONS, EDUCATION, SKILL_GROUPS } from '../data/portfolio';
import { useScrollReveal } from '../utils/useScrollReveal';
import { createStableViewportHeight } from '../utils/viewport';
import marginStyles from './MarginFrame.module.css';
import { TopographicMargin, type TopographicHandle } from './TopographicMargin';
import { VernierRail, type VernierHandle } from './VernierRail';
import styles from './SkillsCertsSection.module.css';

export function SkillsCertsSection() {
  const bandRef = useRef<HTMLElement | null>(null);
  const topoRef = useRef<TopographicHandle | null>(null);
  const vernierRef = useRef<VernierHandle | null>(null);
  const visibleRef = useRef(false);
  const targetRef = useRef({ scroll: 0.25, pointerX: 0 });
  const currentRef = useRef({ scroll: 0.25, pointerX: 0 });
  const kickRef = useRef<(() => void) | null>(null);
  const reveal = useScrollReveal<HTMLDivElement>();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = bandRef.current;
    const viewport = createStableViewportHeight();
    let rafId = 0;

    const tick = () => {
      rafId = 0;
      const cur = currentRef.current;
      const tgt = targetRef.current;
      const ds = tgt.scroll - cur.scroll;
      const dx = tgt.pointerX - cur.pointerX;

      if (Math.abs(ds) > 0.001 || Math.abs(dx) > 0.001) {
        cur.scroll += ds * 0.16;
        cur.pointerX += dx * 0.1;
        topoRef.current?.update(cur.scroll, cur.pointerX);
        vernierRef.current?.update(cur.scroll);
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const kick = () => {
      if (!rafId && visibleRef.current) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    kickRef.current = kick;

    const updateScroll = () => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = viewport.getHeight();
      targetRef.current.scroll = Math.max(
        0,
        Math.min(1, (vh * 0.68 - rect.top) / Math.max(rect.height, 1)),
      );
      kick();
    };

    const io =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visibleRef.current = entries[0]?.isIntersecting ?? false;
              if (visibleRef.current) updateScroll();
            },
            { rootMargin: '160px 0px' },
          )
        : null;
    if (io && el) io.observe(el);

    const onScroll = () => {
      if (!visibleRef.current) return;
      updateScroll();
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      kickRef.current = null;
      io?.disconnect();
      viewport.cleanup();
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    const el = bandRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    targetRef.current.pointerX = Math.max(-1, Math.min(1, nx));
    kickRef.current?.();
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
        targetRef.current.pointerX = 0;
        kickRef.current?.();
      }}
    >
      <TopographicMargin ref={topoRef} />

      <div className={marginStyles.grid}>
        <div className={marginStyles.marginLeft} aria-hidden="true" />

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

        <div className={marginStyles.marginRight}>
          <VernierRail ref={vernierRef} label="CRED · ISO-Z" side="right" />
        </div>
      </div>
    </section>
  );
}
