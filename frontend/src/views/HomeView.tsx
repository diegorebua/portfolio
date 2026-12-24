import ArrowIcon from '../components/ArrowIcon';
import { Link } from 'react-router-dom';
import HeadingText from '../components/HeadingText';
import HeroReel from '../components/HeroReel';
import LayersSection from '../components/LayersSection';
import ProjectCard from '../components/ProjectCard';
import { PROJECTS, getFeaturedProjects } from '../content/projects';
import { useDictionary, useLocale } from '../i18n';
import { PATHS } from '../routes';

export default function HomeView() {
  const locale = useLocale();
  const t = useDictionary();
  const featured = getFeaturedProjects(locale);

  return (
    <>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="hero-portrait" aria-hidden="true"><img src="/assets/profile.webp" alt="" width="960" height="1280" fetchPriority="high" /></div>
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="hero-heading">
              <h1 id="home-title" className="hero-title"><span>Diego</span><span>Rebuá</span></h1>
            </div>
            <p className="hero-detail">{t.hero.tagline}</p>
          </div>
          <HeroReel projects={featured} total={PROJECTS.length} />
          <div className="hero-footline">
            <span className="hero-status"><span className="status-dot" aria-hidden="true" />{t.hero.status}</span>
            <span><span className="hero-scroll-label">{t.hero.scroll} </span><span aria-hidden="true">↓</span></span>
          </div>
        </div>
      </section>

      <section className="home-projects" aria-labelledby="selected-work-title">
        <div className="container">
          <div className="project-section-index"><span>{t.featured.index}</span><span aria-hidden="true" /><span>{String(featured.length).padStart(2, '0')}</span></div>
          <div className="section-heading">
            <h2 id="selected-work-title"><HeadingText heading={t.featured.title} /></h2>
          </div>
          <div className="work-grid layout-grid layout-grid--cards">{featured.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}</div>
          <div className="home-projects-action"><Link className="text-link" to={PATHS[locale].projects} data-glass-surface data-magnetic>{t.featured.all} <span aria-hidden="true"><ArrowIcon direction="right" /></span></Link></div>
        </div>
      </section>

      <LayersSection />
    </>
  );
}
