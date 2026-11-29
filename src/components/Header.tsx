import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { downloadPhoneFreeResumePdf } from '../utils/generateResumePdf';
import { createStableViewportHeight, isCoarsePointerDevice } from '../utils/viewport';
import { GitHubIcon, LinkedInIcon } from './Icons';
import { OpArtChamber, type ChamberState } from './OpArtChamber';
import styles from './Header.module.css';

export function Header() {
  const headerRef = useRef<HTMLElement | null>(null);
  const targetRef = useRef<ChamberState>({ pointerX: 0.18, pointerY: -0.06, scrollProgress: 0 });
  const currentRef = useRef<ChamberState>({ pointerX: 0.18, pointerY: -0.06, scrollProgress: 0 });
  const startLoopRef = useRef<(() => void) | null>(null);

  const [chamber, setChamber] = useState<ChamberState>({
    pointerX: 0.18,
    pointerY: -0.06,
    scrollProgress: 0,
  });
  const [generatingPdf, setGeneratingPdf] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      isCoarsePointerDevice()
    ) {
      return;
    }

    const viewport = createStableViewportHeight();
    let rafId = 0;

    const tick = () => {
      rafId = 0;
      const cur = currentRef.current;
      const tgt = targetRef.current;
      const dx = tgt.pointerX - cur.pointerX;
      const dy = tgt.pointerY - cur.pointerY;
      const ds = tgt.scrollProgress - cur.scrollProgress;

      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001 || Math.abs(ds) > 0.001) {
        const next: ChamberState = {
          pointerX: cur.pointerX + dx * 0.1,
          pointerY: cur.pointerY + dy * 0.1,
          scrollProgress: cur.scrollProgress + ds * 0.14,
        };
        currentRef.current = next;
        setChamber(next);
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const kick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    startLoopRef.current = kick;

    const handleScroll = () => {
      const maxScroll = Math.max(viewport.getHeight() * 0.95, 1);
      targetRef.current.scrollProgress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1.5);
      kick();
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      startLoopRef.current = null;
      viewport.cleanup();
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const updatePointerTarget = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch' || isCoarsePointerDevice()) return;
    const el = headerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current.pointerX = Math.max(-1, Math.min(1, nx));
    targetRef.current.pointerY = Math.max(-1, Math.min(1, ny));
    startLoopRef.current?.();
  };

  const handleDownloadResume = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!e.isTrusted || generatingPdf) return;
    setGeneratingPdf(true);
    try {
      await downloadPhoneFreeResumePdf(e.isTrusted);
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <header
      ref={headerRef}
      className={styles.headerBand}
      id="top"
      onPointerMove={updatePointerTarget}
      onPointerLeave={(e) => {
        if (e.pointerType === 'touch') return;
        targetRef.current.pointerX = 0.18;
        targetRef.current.pointerY = -0.06;
        startLoopRef.current?.();
      }}
    >
      <OpArtChamber state={chamber} />

      <div className={styles.inner}>
        <div className={styles.topBar}>
          <a href="#top" className={styles.monogram} aria-label="Ong Seeu Sim home">
            <span className={styles.monogramMark} aria-hidden="true" />
            <span>OSS / Index</span>
          </a>

          <nav className={styles.nav} aria-label="Primary navigation">
            <a href="#experience" className={styles.navLink}>
              01 Experience
            </a>
            <a href="#projects" className={styles.navLink}>
              02 Projects
            </a>
            <a href="#credentials" className={styles.navLink}>
              03 Stack &amp; Certs
            </a>
            <a href="#contact" className={styles.navLink}>
              04 Contact
            </a>
          </nav>
        </div>

        <div className={styles.hero}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            <span>{PROFILE.location} · Content Safety @ Google</span>
          </p>

          <h1 className={styles.name}>{PROFILE.name}</h1>
          <p className={styles.roleLine}>{PROFILE.roleLine}</p>
          <p className={styles.summary}>{PROFILE.summary}</p>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handleDownloadResume}
              disabled={generatingPdf}
            >
              {generatingPdf ? 'Preparing PDF…' : 'Resume PDF (Phone-Free) ↓'}
            </button>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryBtn}
            >
              <GitHubIcon />
              <span>GitHub ↗</span>
            </a>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryBtn}
            >
              <LinkedInIcon />
              <span>LinkedIn ↗</span>
            </a>

            <a href="#contact" className={styles.secondaryBtn}>
              Direct Contact ↓
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
