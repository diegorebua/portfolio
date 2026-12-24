import { useEffect, useRef } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LayerCurtain, { type CurtainHandle } from './components/LayerCurtain';
import LiquidBackdrop from './components/LiquidBackdrop';
import LiquidCursor from './components/LiquidCursor';
import { getProjectBySlug } from './content/projects';
import useGlassInteractions from './hooks/useGlassInteractions';
import usePageTransition from './hooks/usePageTransition';
import useScrollReveal from './hooks/useScrollReveal';
import useSmoothScroll from './hooks/useSmoothScroll';
import { DICTIONARIES } from './i18n';
import { PATHS, localeOf, matchRoute } from './routes';
import { applyPageMeta, getPageMeta } from './seo';
import AboutView from './views/AboutView';
import ContactView from './views/ContactView';
import HomeView from './views/HomeView';
import NotFoundView from './views/NotFoundView';
import ProjectView from './views/ProjectView';
import ProjectsView from './views/ProjectsView';

/** What the curtain says while it covers the screen: where the visitor is going. */
function destinationName(pathname: string): string {
  const match = matchRoute(pathname);
  if (match.key === 'project' && match.slug) return getProjectBySlug(match.locale, match.slug)?.project.name ?? '';
  if (match.key === 'notFound' || match.key === 'project') return '404';
  return DICTIONARIES[match.locale].nav.links[match.key];
}

/** Content and footer of every page. They change together, under the curtain. */
function PageLayout() {
  return (
    <>
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  const shellRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<CurtainHandle>(null);

  useSmoothScroll();
  // The page on screen. It trails the address for the moment the curtain takes to cover it.
  const { location: shown, first } = usePageTransition(curtainRef, destinationName);
  const t = DICTIONARIES[localeOf(shown.pathname)];

  useEffect(() => {
    applyPageMeta(getPageMeta(shown.pathname));
  }, [shown.pathname]);

  useScrollReveal(shellRef, shown.pathname, first);
  useGlassInteractions(shellRef, shown.pathname);

  return (
    <div ref={shellRef} className="site-shell" data-first-page={first || undefined}>
      <a className="skip-link" href="#main-content">{t.nav.skip}</a>
      <LiquidBackdrop />
      <div className="film-grain" aria-hidden="true" />
      <div className="scroll-progress" aria-hidden="true" />
      <LiquidCursor />
      <Navbar />
      <Routes location={shown}>
        <Route element={<PageLayout />}>
          <Route path={PATHS.pt.home} element={<HomeView />} />
          <Route path={PATHS.pt.projects} element={<ProjectsView />} />
          <Route path={`${PATHS.pt.projects}/:slug`} element={<ProjectView />} />
          <Route path={PATHS.pt.about} element={<AboutView />} />
          <Route path={PATHS.pt.contact} element={<ContactView />} />
          <Route path={PATHS.en.home} element={<HomeView />} />
          <Route path={PATHS.en.projects} element={<ProjectsView />} />
          <Route path={`${PATHS.en.projects}/:slug`} element={<ProjectView />} />
          <Route path={PATHS.en.about} element={<AboutView />} />
          <Route path={PATHS.en.contact} element={<ContactView />} />
          <Route path="*" element={<NotFoundView />} />
        </Route>
      </Routes>
      <LayerCurtain ref={curtainRef} />
    </div>
  );
}
