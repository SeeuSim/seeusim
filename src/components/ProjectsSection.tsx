import { useEffect, useRef, useState } from 'react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import { MoirePlate, type MoireState } from './MoirePlate';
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
  const targetRef = useRef<MoireState>({ scrollPhase: 0.25, pointerX: 0, pointerY: 0 });
  const currentRef = useRef<MoireState>({ scrollPhase: 0.25, pointerX: 0, pointerY: 0 });

  const [selectedDomain, setSelectedDomain] = useState<'All' | ProjectItem['domain']>('All');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [moire, setMoire] = useState<MoireState>({ scrollPhase: 0.25, pointerX: 0, pointerY: 0 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;

    const updateScrollTarget = () => {
      const el = bandRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = (vh - rect.top) / (vh + rect.height);
      const clamped = Math.max(0, Math.min(1, progress));
      targetRef.current.scrollPhase = (clamped - 0.5) * 1.8;
    };

    updateScrollTarget();
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('resize', updateScrollTarget, { passive: true });

    const tick = () => {
      const cur = currentRef.current;
      const tgt = targetRef.current;
      const ds = tgt.scrollPhase - cur.scrollPhase;
      const dx = tgt.pointerX - cur.pointerX;
      const dy = tgt.pointerY - cur.pointerY;

      if (Math.abs(ds) > 0.0008 || Math.abs(dx) > 0.0008 || Math.abs(dy) > 0.0008) {
        const next: MoireState = {
          scrollPhase: cur.scrollPhase + ds * 0.14,
          pointerX: cur.pointerX + dx * 0.09,
          pointerY: cur.pointerY + dy * 0.09,
        };
        currentRef.current = next;
        setMoire(next);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('resize', updateScrollTarget);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const updatePointer = (clientX: number, clientY: number) => {
    const el = bandRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current.pointerX = Math.max(-1, Math.min(1, nx));
    targetRef.current.pointerY = Math.max(-1, Math.min(1, ny));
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
      onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerDown={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerLeave={() => {
        targetRef.current.pointerX = 0;
        targetRef.current.pointerY = 0;
      }}
    >
      <MoirePlate state={moire} />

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
