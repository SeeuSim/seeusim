import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/global.css';
import App from './App';

const rootEl = document.getElementById('root');

if (rootEl) {
  const tree = (
    <StrictMode>
      <App />
    </StrictMode>
  );

  // Hydrate when prerendered HTML is present; otherwise mount cleanly in dev mode
  if (rootEl.hasChildNodes() && rootEl.innerHTML.trim() !== '<!--app-html-->') {
    hydrateRoot(rootEl, tree);
  } else {
    createRoot(rootEl).render(tree);
  }
}
