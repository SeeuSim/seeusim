import { CERTIFICATIONS, EDUCATION, EXPERIENCE, PROFILE, SKILL_GROUPS } from '../data/portfolio';

/**
 * Generates a clean, vector-text, phone-free PDF resume on demand in the browser.
 * Dynamic-imports `jspdf` only when clicked so initial page bundle stays tiny,
 * and ensures there is no static `.pdf` URL exposed for scraper bots to crawl.
 */
export async function downloadPhoneFreeResumePdf(isTrustedEvent: boolean): Promise<void> {
  if (!isTrustedEvent) return;

  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 44;
  const maxWidth = pageWidth - marginX * 2;
  let y = 46;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 40) {
      doc.addPage();
      y = 44;
    }
  };

  const drawRule = () => {
    doc.setDrawColor(195, 192, 184);
    doc.setLineWidth(0.6);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 12;
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(28);
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(27, 67, 184);
    doc.text(title.toUpperCase(), marginX, y);
    y += 5;
    drawRule();
  };

  // Header — intentionally omits phone number and raw email for anti-spam
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(22, 22, 20);
  doc.text(PROFILE.name, marginX, y);
  y += 15;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(67, 66, 61);
  doc.text(`${PROFILE.roleLine} · ${PROFILE.location}`, marginX, y);
  y += 13;

  doc.setFontSize(8.5);
  doc.setTextColor(27, 67, 184);
  doc.textWithLink('github.com/SeeuSim', marginX, y, { url: PROFILE.githubUrl });
  doc.setTextColor(110, 108, 101);
  doc.text('  |  ', marginX + 86, y);
  doc.setTextColor(27, 67, 184);
  doc.textWithLink('linkedin.com/in/seeu-sim-ong', marginX + 102, y, { url: PROFILE.linkedinUrl });
  doc.setTextColor(110, 108, 101);
  doc.text('  |  Direct email via portfolio contact', marginX + 225, y);
  y += 12;
  drawRule();

  // Experience
  drawSectionHeading('Experience');
  for (const job of EXPERIENCE) {
    ensureSpace(64);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(22, 22, 20);
    const title = `${job.company} — ${job.role}${job.team ? ` (${job.team})` : ''}`;
    doc.text(title, marginX, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(104, 102, 94);
    doc.text(job.period, pageWidth - marginX, y, { align: 'right' });
    y += 12;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.2);
    doc.setTextColor(80, 79, 73);
    const skillLines = doc.splitTextToSize(`Stack: ${job.skills.join(', ')}`, maxWidth);
    doc.text(skillLines, marginX, y);
    y += skillLines.length * 10 + 3;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(34, 34, 32);
    for (const bullet of job.bullets) {
      const wrapped = doc.splitTextToSize(`•  ${bullet}`, maxWidth - 6);
      ensureSpace(wrapped.length * 11 + 4);
      doc.text(wrapped, marginX + 4, y);
      y += wrapped.length * 11 + 2;
    }
    y += 6;
  }

  // Education
  drawSectionHeading('Education');
  ensureSpace(44);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(22, 22, 20);
  doc.text(EDUCATION.institution, marginX, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(104, 102, 94);
  doc.text(EDUCATION.period, pageWidth - marginX, y, { align: 'right' });
  y += 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(34, 34, 32);
  doc.text(`${EDUCATION.degree} — ${EDUCATION.honours}`, marginX, y);
  y += 11;
  doc.setFontSize(8.3);
  doc.setTextColor(80, 79, 73);
  doc.text(`Focus Areas: ${EDUCATION.focusAreas.join(' · ')}`, marginX, y);
  y += 14;

  // Skills
  drawSectionHeading('Technical Skills');
  for (const group of SKILL_GROUPS) {
    const line = `${group.category}: ${group.items.join(', ')}`;
    const wrapped = doc.splitTextToSize(line, maxWidth);
    ensureSpace(wrapped.length * 10.5 + 3);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    doc.setTextColor(34, 34, 32);
    doc.text(wrapped, marginX, y);
    y += wrapped.length * 10.5 + 3;
  }
  y += 4;

  // Top Certifications
  drawSectionHeading('Selected Certifications');
  for (const cert of CERTIFICATIONS.slice(0, 6)) {
    ensureSpace(14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(34, 34, 32);
    doc.text(`${cert.name} — ${cert.issuer}`, marginX, y);
    doc.setTextColor(104, 102, 94);
    doc.text(cert.date, pageWidth - marginX, y, { align: 'right' });
    y += 12;
  }

  doc.save('Ong_Seeu_Sim_Resume.pdf');
}
