import ProjectCard from '../components/ProjectCard';
import { getProjects } from '../content/projects';
import { useDictionary, useLocale } from '../i18n';

export default function ProjectsView() {
  const locale = useLocale();
  const t = useDictionary().projects;

  return (
    <section className="page container" aria-labelledby="projects-title">
      <header className="page-heading">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 id="projects-title">{t.title}</h1>
        <p>{t.lead}</p>
      </header>

      <div className="layout-grid layout-grid--cards">
        {getProjects(locale).map((project, index) => <ProjectCard key={project.id} project={project} index={index} detailed />)}
      </div>
    </section>
  );
}
