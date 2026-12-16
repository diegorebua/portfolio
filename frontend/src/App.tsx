import { useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LiquidBackdrop from './components/LiquidBackdrop';
import LiquidCursor from './components/LiquidCursor';
import useSmoothScroll from './hooks/useSmoothScroll';
import useScrollReveal from './hooks/useScrollReveal';
import useGlassInteractions from './hooks/useGlassInteractions';
import HomeView from './views/HomeView';
import AboutView from './views/AboutView';
import CapabilitiesView from './views/CapabilitiesView';
import ProjectsView from './views/ProjectsView';
import ExperienceView from './views/ExperienceView';
import ContactView from './views/ContactView';

const titles: Record<string, string> = {
  '/': 'Diego Rebuá — Desenvolvedor Full Stack',
  '/sobre': 'Sobre — Diego Rebuá',
  '/atuacao': 'Atuação — Diego Rebuá',
  '/projetos': 'Projetos — Diego Rebuá',
  '/trajetoria': 'Trajetória — Diego Rebuá',
  '/contato': 'Contato — Diego Rebuá',
};

function Site() {
  const { pathname } = useLocation();
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = titles[pathname] ?? 'Diego Rebuá';
  }, [pathname]);

  useSmoothScroll(pathname);
  useScrollReveal(shellRef, pathname);
  useGlassInteractions(shellRef, pathname);

  return (
    <div ref={shellRef} className="site-shell">
      <LiquidBackdrop />
      <div className="film-grain" aria-hidden="true" />
      <div className="scroll-progress" aria-hidden="true" />
      <LiquidCursor />
      <Navbar />
      <main id="main-content">
        <Routes>
          <Route path="/" element={<HomeView />} />
          <Route path="/sobre" element={<AboutView />} />
          <Route path="/atuacao" element={<CapabilitiesView />} />
          <Route path="/projetos" element={<ProjectsView />} />
          <Route path="/trajetoria" element={<ExperienceView />} />
          <Route path="/contato" element={<ContactView />} />
          <Route path="/about" element={<Navigate to="/sobre" replace />} />
          <Route path="/stack" element={<Navigate to="/atuacao" replace />} />
          <Route path="/skills" element={<Navigate to="/atuacao" replace />} />
          <Route path="/projects" element={<Navigate to="/projetos" replace />} />
          <Route path="/experience" element={<Navigate to="/trajetoria" replace />} />
          <Route path="/contact" element={<Navigate to="/contato" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return <Site />;
}
