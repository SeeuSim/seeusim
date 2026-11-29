import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { openProtectedMailClient, revealProtectedEmail } from '../utils/contactProtection';
import { downloadPhoneFreeResumePdf } from '../utils/generateResumePdf';
import { createStableViewportHeight } from '../utils/viewport';
import { GitHubIcon, LinkedInIcon } from './Icons';
import { IsometricLattice, type IsometricHandle } from './IsometricLattice';
import styles from './ContactFooter.module.css';

export function ContactFooter() {
  const footerRef = useRef<HTMLElement | null>(null);
  const latticeRef = useRef<IsometricHandle | null>(null);
  const visibleRef = useRef(false);

  const [revealedEmail, setRevealedEmail] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = footerRef.current;
    const viewport = createStableViewportHeight();
    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = viewport.getHeight();
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      latticeRef.current?.update(progress - 0.5);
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

  const handleRevealEmail = (e: React.MouseEvent<HTMLButtonElement>) => {
    const email = revealProtectedEmail(e.isTrusted);
    if (email) {
      setRevealedEmail(email);
    }
  };

  const handleCopyEmail = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!e.isTrusted || !revealedEmail) return;
    try {
      await navigator.clipboard.writeText(revealedEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback: address is selectable via user-select: all
    }
  };

  const handleCompose = (e: React.MouseEvent<HTMLButtonElement>) => {
    openProtectedMailClient(e.isTrusted);
  };

  const handleDownloadPdf = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!e.isTrusted || generatingPdf) return;
    setGeneratingPdf(true);
    try {
      await downloadPhoneFreeResumePdf(e.isTrusted);
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <footer
      ref={footerRef}
      id="contact"
      className={styles.footerBand}
      aria-labelledby="contact-heading"
    >
      <IsometricLattice ref={latticeRef} />

      <div className={styles.inner}>
        <div className={styles.sectionHeader}>
          <div className={styles.titleGroup}>
            <span className={styles.sectionIndex}>04</span>
            <h2 id="contact-heading" className={styles.sectionTitle}>
              Contact &amp; Resume
            </h2>
          </div>
        </div>

        <p className={styles.intro}>{PROFILE.focusNote}</p>

        <div className={styles.panel}>
          <div className={styles.controlRow}>
            {!revealedEmail ? (
              <button type="button" className={styles.primaryBtn} onClick={handleRevealEmail}>
                Reveal Email Address
              </button>
            ) : (
              <div className={styles.revealedBox} aria-live="polite">
                <span className={styles.emailText}>{revealedEmail}</span>
                <button type="button" className={styles.miniBtn} onClick={handleCopyEmail}>
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button type="button" className={styles.miniBtn} onClick={handleCompose}>
                  Compose ↗
                </button>
              </div>
            )}
          </div>

          <div className={styles.controlRow}>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={handleDownloadPdf}
              disabled={generatingPdf}
            >
              {generatingPdf ? 'Preparing PDF…' : 'Download Phone-Free Resume PDF ↓'}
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
          </div>

          <p className={styles.privacyNote}>
            Anti-spam note: email is assembled client-side only on interaction, phone number is
            omitted from the site and generated PDF, and scraper crawlers are disallowed in
            robots.txt.
          </p>
        </div>

        <div className={styles.colophon}>
          <span>© 2026 {PROFILE.name} · Singapore</span>
          <a href="#top" className={styles.topLink}>
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
