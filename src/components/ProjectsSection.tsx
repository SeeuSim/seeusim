import { useEffect, useRef, useState } from 'react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import { createStableViewportHeight } from '../utils/viewport';
import { MoirePlate, type MoireHandle } from './MoirePlate';
import styles from './ProjectsSection.module.css';

const DOMAINS: Array<'All' | ProjectItem['domain']> = [
  'All',
  'Agentic AI / RAG',
  'ML / Forecasting',
  'NLP Research',
  'Distributed Systems',
];

export function ProjectsSection() {
  const bandRef = useRef<HTMLElement | null>(null);
  const moireRef = useRef<MoireHandle | null>(null);
  const visibleRef = useRef(false);
  const targetRef = useRef({ scroll: 0.2, pointerX: 0, pointerY: 0 });
  const currentRef = useRef({ scroll: 0.2, pointerX: 0, pointerY: 0 });
  const kickRef = useRef<(() => void) | null>(null);

  const [selectedDomain, setSelectedDomain] = useState<'All' | ProjectItem['domain']>('All');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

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
      const dy = tgt.pointerY - cur.pointerY;

      if (Math.abs(ds) > 0.001 || Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        cur.scroll += ds * 0.16;
        cur.pointerX += dx * 0.1;
        cur.pointerY += dy * 0.1;
        moireRef.current?.update(cur.scroll, cur.pointerX, cur.pointerY);
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const kick = () => {
      if (!rafId && visibleRef.current) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    kickRef.current = kick;

    const updateScrollTarget = () => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = viewport.getHeight();
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      targetRef.current.scroll = (progress - 0.5) * 1.8;
      kick();
    };

    const io =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visibleRef.current = entries[0]?.isIntersecting ?? false;
              if (visibleRef.current) updateScrollTarget();
            },
            { rootMargin: '160px 0px' },
          )
        : null;
    if (io && el) io.observe(el);

    const onScroll = () => {
      if (!visibleRef.current) return;
      updateScrollTarget();
    };

    updateScrollTarget();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      kickRef.current = null;
      io?.disconnect();
      viewport.cleanup();
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const updatePointer = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    const el = bandRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current.pointerX = Math.max(-1, Math.min(1, nx));
    targetRef.current.pointerY = Math.max(-1, Math.min(1, ny));
    kickRef.current?.();
  };

  const visibleProjects =
    selectedDomain === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.domain === selectedDomain);

  const toggleNotes = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="projects"
      ref={bandRef}
      className={styles.band}
      aria-labelledby="projects-heading"
      onPointerMove={updatePointer}
      onPointerLeave={(e) => {
        if (e.pointerType === 'touch') return;
        targetRef.current.pointerX = 0;
        targetRef.current.pointerY = 0;
        kickRef.current?.();
      }}
    >
      <MoirePlate ref={moireRef} />

      <div className={styles.inner}>
        <div className={styles.sectionHeader}>
          <div className={styles.titleGroup}>
            <span className={styles.sectionIndex}>02</span>
            <h2 id="projects-heading" className={styles.sectionTitle}>
              Selected Projects
            </h2>
          </div>

          <div className={styles.filters} role="group" aria-label="Filter projects by domain">
            {DOMAINS.map((domain) => {
              const active = selectedDomain === domain;
              return (
                <button
                  key={domain}
                  type="button"
                  className={`${styles.filterBtn} ${active ? styles.filterBtnActive : ''}`}
                  aria-pressed={active}
                  onClick={() => setSelectedDomain(domain)}
                >
                  {domain}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.list}>
          {visibleProjects.map((project) => {
            const expanded = Boolean(expandedIds[project.id]);
            return (
              <article key={project.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <div className={styles.nameRow}>
                    <h3 className={styles.projectName}>{project.name}</h3>
                    <span className={styles.domainTag}>{project.domain}</span>
                  </div>

                  <div className={styles.cardMeta}>
                    <span>{project.year}</span>
                    {project.stars !== undefined && (
                      <span className={styles.stars} aria-label={`${project.stars} GitHub stars`}>
                        ★ {project.stars}
                      </span>
                    )}
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.repoLink}
                    >
                      Source ↗
                    </a>
                  </div>
                </div>

                <p className={styles.tagline}>{project.tagline}</p>
                <p className={styles.summary}>{project.summary}</p>

                <button
                  type="button"
                  className={styles.notesToggle}
                  aria-expanded={expanded}
                  onClick={() => toggleNotes(project.id)}
                >
                  <span>{expanded ? '− Hide architecture note' : '+ Architecture note'}</span>
                </button>

                {expanded && <p className={styles.archNote}>{project.architectureNote}</p>}

                <div className={styles.stackRow} aria-label="Project tech stack">
                  {project.stack.map((tech) => (
                    <span key={tech} className={styles.stackTag}>
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
