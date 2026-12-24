import { Fragment } from 'react';
import { Link, useParams } from 'react-router-dom';
import ArrowIcon from '../components/ArrowIcon';
import { srcSetFor } from '../components/ProjectCard';
import ProjectPlayer from '../components/ProjectPlayer';
import { getProjectBySlug } from '../content/projects';
import { useDictionary, useLocale } from '../i18n';
import { PATHS } from '../routes';
import NotFoundView from './NotFoundView';

const position = (value: number) => String(value).padStart(2, '0');

/** One project: what it is, the problem, what was built and how, in a short read. */
export default function ProjectView() {
  const { slug } = useParams();
  const locale = useLocale();
  const t = useDictionary();
  const found = slug ? getProjectBySlug(locale, slug) : undefined;
  if (!found) return <NotFoundView />;

  const { project, index, total } = found;
  const host = new URL(project.link).host;
  // The first screen of the gallery is the cover already shown by the player.
  const screens = project.images?.slice(1) ?? [];

  return (
    <article className="page container case" aria-labelledby="case-title">
      <header className="page-heading">
        <p className="eyebrow">{t.project.eyebrow(position(index + 1), position(total))} · {t.projects.categories[project.category]}</p>
        <h1 id="case-title">{project.name}</h1>
        <p>{project.intro}</p>
      </header>

      <ProjectPlayer key={project.id} project={project} />

      <dl className="case-facts layout-grid layout-grid--facts" data-glass-surface>
        <div><dt>{t.project.facts.role}</dt><dd>{project.role}</dd></div>
        <div><dt>{t.project.facts.client}</dt><dd>{project.client}</dd></div>
        <div><dt>{t.project.facts.year}</dt><dd>{project.year}</dd></div>
        <div><dt>{t.project.facts.site}</dt><dd>
          <a href={project.link} target="_blank" rel="noopener noreferrer">
            {/* A long address may only break after one of its dots. */}
            <span>
              {host.split('.').map((part, index, parts) => (
                <Fragment key={`${index}-${part}`}>{part}{index < parts.length - 1 && <>.<wbr /></>}</Fragment>
              ))}
            </span>
            <ArrowIcon />
          </a>
        </dd></div>
      </dl>

      <div className="case-rows">
        <section className="case-row layout-grid layout-grid--skill-group" aria-labelledby="case-challenge">
          <h2 id="case-challenge"><span className="eyebrow">01</span>{t.project.challenge}</h2>
          <p>{project.challenge}</p>
        </section>
        <section className="case-row layout-grid layout-grid--skill-group" aria-labelledby="case-solution">
          <h2 id="case-solution"><span className="eyebrow">02</span>{t.project.solution}</h2>
          <p>{project.solution}</p>
        </section>
        <section className="case-row layout-grid layout-grid--skill-group" aria-labelledby="case-highlights">
          <h2 id="case-highlights"><span className="eyebrow">03</span>{t.project.highlights}</h2>
          <ol className="case-highlights" data-glass-surface>
            {project.highlights.map((highlight, order) => (
              <li key={highlight}><span aria-hidden="true">0{order + 1}</span><span>{highlight}</span></li>
            ))}
          </ol>
        </section>
        <section className="case-row layout-grid layout-grid--skill-group" aria-labelledby="case-stack">
          <h2 id="case-stack"><span className="eyebrow">04</span>{t.project.stack}</h2>
          <div className="work-tags">{project.stack.map(tech => <span key={tech}>{tech}</span>)}</div>
        </section>
      </div>

      {screens.length > 0 && (
        <section className="case-gallery" aria-labelledby="case-gallery">
          <h2 id="case-gallery" className="eyebrow">{t.project.gallery}</h2>
          <div className="layout-grid layout-grid--gallery">
            {screens.map((image, order) => (
              <figure className="case-shot" key={image}>
                <img
                  src={image}
                  srcSet={srcSetFor(image)}
                  sizes="(min-width: 64rem) 26rem, 100vw"
                  alt={t.project.galleryAlt(project.name, order + 2)}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            ))}
          </div>
        </section>
      )}

      <div className="case-actions">
        <a className="contact-cta" href={project.link} target="_blank" rel="noopener noreferrer" data-glass-surface data-magnetic>
          <span>{t.project.visit}</span>
          <ArrowIcon />
        </a>
        <Link className="text-link" to={PATHS[locale].projects} data-glass-surface data-magnetic>
          <span aria-hidden="true"><ArrowIcon direction="left" /></span> {t.project.back}
        </Link>
      </div>
    </article>
  );
}
