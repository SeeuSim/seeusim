import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distIndexPath = path.join(rootDir, 'dist', 'index.html');
const ssrEntryPath = path.join(rootDir, 'dist-ssr', 'entry-server.js');

const template = fs.readFileSync(distIndexPath, 'utf-8');
const { render } = await import(pathToFileURL(ssrEntryPath).href);

const appHtml = render();
if (!appHtml || !appHtml.includes('Ong Seeu Sim')) {
  throw new Error('Prerender check failed: rendered HTML is missing expected portfolio content.');
}

const finalHtml = template.replace('<!--app-html-->', appHtml);
fs.writeFileSync(distIndexPath, finalHtml, 'utf-8');

// Anti-spam verification: guarantee no plaintext email, mailto:, or phone leaks into static HTML
const forbiddenPatterns = ['seeusimong', 'mailto:', '8374'];
for (const pattern of forbiddenPatterns) {
  if (finalHtml.toLowerCase().includes(pattern)) {
    throw new Error(`Anti-scraping guard failed: found forbidden token "${pattern}" in dist/index.html`);
  }
}

console.log('✓ Prerendered SEO HTML into dist/index.html (zero email/phone leaks verified).');
