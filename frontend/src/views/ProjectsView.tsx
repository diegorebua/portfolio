import ProjectCard from '../components/ProjectCard';
import { PROJECTS } from '../constants';

export default function ProjectsView() {
  return (
    <section className="page container" aria-labelledby="projects-title">
      <header className="page-heading">
        <p className="eyebrow">PROJETOS / 01</p>
        <h1 id="projects-title">Projetos</h1>
        <p>Uma seleção de produtos que construí, do conceito à entrega. Interfaces claras, sistemas confiáveis e atenção ao que importa.</p>
      </header>

      <div className="layout-grid layout-grid--cards">
        {PROJECTS.map((project, index) => <ProjectCard key={project.id} project={project} index={index} detailed />)}
      </div>
    </section>
  );
}
