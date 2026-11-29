import { useEffect, useRef } from 'react';
import { EXPERIENCE } from '../data/portfolio';
import { useScrollReveal } from '../utils/useScrollReveal';
import { createStableViewportHeight } from '../utils/viewport';
import { EscherElevation, type EscherHandle } from './EscherElevation';
import marginStyles from './MarginFrame.module.css';
import { VernierRail, type VernierHandle } from './VernierRail';
import styles from './ExperienceSection.module.css';

export function ExperienceSection() {
  const bandRef = useRef<HTMLElement | null>(null);
  const escherRef = useRef<EscherHandle | null>(null);
  const vernierRef = useRef<VernierHandle | null>(null);
  const visibleRef = useRef(false);
  const reveal = useScrollReveal<HTMLDivElement>();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = bandRef.current;
    const viewport = createStableViewportHeight();
    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = viewport.getHeight();
      const p = Math.max(0, Math.min(1, (vh * 0.65 - rect.top) / Math.max(rect.height, 1)));
      escherRef.current?.update(p);
      vernierRef.current?.update(p);
    };

    const onScroll = () => {
      if (!visibleRef.current) return;
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    const io =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visibleRef.current = entries[0]?.isIntersecting ?? false;
              if (visibleRef.current) update();
            },
            { rootMargin: '160px 0px' },
          )
        : null;
    if (io && el) io.observe(el);

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io?.disconnect();
      viewport.cleanup();
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="experience"
      ref={bandRef}
      className={marginStyles.band}
      aria-labelledby="experience-heading"
    >
      <EscherElevation ref={escherRef} />

      <div className={marginStyles.grid}>
        <div className={marginStyles.marginLeft}>
          <VernierRail ref={vernierRef} label="EXP · 2026 — 2023" side="left" />
        </div>

        <div
          ref={reveal.ref}
          className={[marginStyles.centerCol, styles.section, reveal.className]
            .filter(Boolean)
            .join(' ')}
          data-visible={reveal['data-visible']}
        >
          <div className={styles.sectionHeader}>
            <span className={styles.sectionIndex}>01</span>
            <h2 id="experience-heading" className={styles.sectionTitle}>
              Experience
            </h2>
          </div>

          <div className={styles.list}>
            {EXPERIENCE.map((item) => (
              <article key={item.id} className={styles.entry}>
                <div className={styles.meta}>
                  <span className={styles.period}>{item.period}</span>
                  <span className={styles.location}>{item.location}</span>
                  {item.isInternship && <span className={styles.internBadge}>Internship</span>}
                </div>

                <div className={styles.body}>
                  <h3 className={styles.roleHeading}>
                    <span className={styles.company}>{item.company}</span>
                    <span className={styles.separator} aria-hidden="true">
                      /
                    </span>
                    <span>{item.role}</span>
                  </h3>

                  {item.team && <p className={styles.team}>{item.team}</p>}

                  <ul className={styles.bullets}>
                    {item.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>

                  {item.links && item.links.length > 0 && (
                    <div className={styles.linksRow}>
                      {item.links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.pressLink}
                        >
                          {link.label} ↗
                        </a>
                      ))}
                    </div>
                  )}

                  <div className={styles.skillLine} aria-label="Technologies used">
                    {item.skills.map((skill) => (
                      <span key={skill} className={styles.skillTag}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className={marginStyles.marginRight} aria-hidden="true" />
      </div>
    </section>
  );
}
