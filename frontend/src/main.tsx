import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { LEGACY_REDIRECTS, matchRoute, normalizePath, routeId } from './routes';
import './index.css';

const container = document.getElementById('root');
if (!container) throw new Error('The page has no #root element to render into.');

// Addresses from before the three-item menu. The host already redirects them;
// this covers servers that do not read the _redirects file.
const legacy = LEGACY_REDIRECTS.find(({ from }) => from === normalizePath(window.location.pathname));
if (legacy) window.history.replaceState(window.history.state, '', legacy.to);

// PREVIEW ONLY: "?titulos=inter" brings back the previous heading font and
// "?titulos=nova" the new one, so both can be compared on any page.
const TITLES_KEY = 'preview-titles';
try {
  const asked = new URLSearchParams(window.location.search).get('titulos');
  if (asked === 'inter' || asked === 'nova') window.sessionStorage.setItem(TITLES_KEY, asked);
  if (window.sessionStorage.getItem(TITLES_KEY) === 'inter') document.documentElement.dataset.titles = 'inter';
} catch {
  // Storage blocked: the new font stays.
}

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// The build writes the HTML of each address and says which one it is. When it
// matches the address being opened, React takes over that HTML as it is.
const prerendered = container.dataset.route === routeId(matchRoute(window.location.pathname)) && container.hasChildNodes();
if (prerendered) hydrateRoot(container, app);
else createRoot(container).render(app);
