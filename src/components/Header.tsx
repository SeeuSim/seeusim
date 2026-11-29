import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { downloadPhoneFreeResumePdf } from '../utils/generateResumePdf';
import { createStableViewportHeight } from '../utils/viewport';
import { GitHubIcon, LinkedInIcon } from './Icons';
import { OpArtChamber, type ChamberHandle } from './OpArtChamber';
import styles from './Header.module.css';

export function Header() {
  const headerRef = useRef<HTMLElement | null>(null);
  const chamberRef = useRef<ChamberHandle | null>(null);
  const visibleRef = useRef(true);
  const targetRef = useRef({ pointerX: 0, pointerY: 0, scroll: 0 });
  const currentRef = useRef({ pointerX: 0, pointerY: 0, scroll: 0 });
  const kickRef = useRef<(() => void) | null>(null);

  const [generatingPdf, setGeneratingPdf] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = headerRef.current;
    const viewport = createStableViewportHeight();
    let rafId = 0;

    const io =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visibleRef.current = entries[0]?.isIntersecting ?? true;
            },
            { rootMargin: '120px 0px' },
          )
        : null;
    if (io && el) io.observe(el);

    const tick = () => {
      rafId = 0;
      const cur = currentRef.current;
      const tgt = targetRef.current;
      const dx = tgt.pointerX - cur.pointerX;
      const dy = tgt.pointerY - cur.pointerY;
      const ds = tgt.scroll - cur.scroll;

      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001 || Math.abs(ds) > 0.001) {
        cur.pointerX += dx * 0.1;
        cur.pointerY += dy * 0.1;
        cur.scroll += ds * 0.16;
        chamberRef.current?.update(cur.pointerX, cur.pointerY, cur.scroll);
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const kick = () => {
      if (!rafId && visibleRef.current) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    kickRef.current = kick;

    const onScroll = () => {
      if (!visibleRef.current) return;
      const maxScroll = Math.max(viewport.getHeight() * 0.95, 1);
      targetRef.current.scroll = Math.min(Math.max(window.scrollY / maxScroll, 0), 1.4);
      kick();
    };

    onScroll();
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
    const el = headerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current.pointerX = Math.max(-1, Math.min(1, nx));
    targetRef.current.pointerY = Math.max(-1, Math.min(1, ny));
    kickRef.current?.();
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
      onPointerMove={handlePointerMove}
      onPointerLeave={(e) => {
        if (e.pointerType === 'touch') return;
        targetRef.current.pointerX = 0;
        targetRef.current.pointerY = 0;
        kickRef.current?.();
      }}
    >
      <OpArtChamber ref={chamberRef} />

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
