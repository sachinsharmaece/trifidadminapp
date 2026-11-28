import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RefApp } from '@/ref/RefApp';

// The app is the reference admin, ported (src/ref). The older screens (src/app, src/pages, …) are no longer
// mounted; they are removed at the end of the port.
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find <div id="root"> in index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <RefApp />
  </StrictMode>,
);
