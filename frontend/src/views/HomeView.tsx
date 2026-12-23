import ArrowIcon from '../components/ArrowIcon';
import { Link } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import { FEATURED_PROJECTS } from '../constants';

export default function HomeView() {
  return (
    <>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="hero-portrait" aria-hidden="true"><img src="/assets/profile.webp" alt="" width="960" height="1280" fetchPriority="high" /></div>
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="hero-heading">
              <h1 id="home-title" className="hero-title"><span>Diego</span><span>Rebuá</span></h1>
            </div>
            <p className="hero-detail">Desenvolvo sites, sistemas e experiências digitais que unem funcionalidade, estética e resultado.</p>
          </div>
          <div className="hero-footline">
            <span className="hero-status"><span className="status-dot" aria-hidden="true" />SÃO PAULO, BR · DISPONÍVEL</span>
            <span><span className="hero-scroll-label">ROLE PARA EXPLORAR </span><span aria-hidden="true">↓</span></span>
          </div>
        </div>
      </section>

      <section className="home-projects" aria-labelledby="selected-work-title">
        <div className="container">
          <div className="project-section-index"><span>PROJETOS EM DESTAQUE</span><span aria-hidden="true" /><span>{String(FEATURED_PROJECTS.length).padStart(2, '0')}</span></div>
          <div className="section-heading">
            <h2 id="selected-work-title">Projetos que<br />geram <em className="editorial-serif">resultado.</em></h2>
          </div>
          <div className="work-grid layout-grid layout-grid--cards">{FEATURED_PROJECTS.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}</div>
          <div className="home-projects-action"><Link className="text-link" to="/projetos" data-glass-surface data-magnetic>Ver todos os projetos <span aria-hidden="true"><ArrowIcon /></span></Link></div>
        </div>
      </section>
    </>
  );
}
