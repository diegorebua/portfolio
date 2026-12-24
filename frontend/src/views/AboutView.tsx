import { Link } from 'react-router-dom';
import HeadingText from '../components/HeadingText';
import { useDictionary, useLocale } from '../i18n';
import { ABOUT_ANCHORS } from '../routes';

const position = (index: number) => String(index + 1).padStart(2, '0');

/** Who he is, how he works and where he has worked: the three old pages in one. */
export default function AboutView() {
  const locale = useLocale();
  const t = useDictionary();
  const { about } = t;
  const anchors = ABOUT_ANCHORS[locale];

  return (
    <div className="page container about-page">
      <section aria-labelledby="about-title">
        <header className="page-heading">
          <p className="eyebrow">{about.eyebrow}</p>
          <h1 id="about-title">{about.title}</h1>
          <p>{about.lead}</p>
          <nav className="page-jump" aria-label={about.sectionsLabel}>
            <Link className="text-link" to={{ hash: `#${anchors.capabilities}` }} data-glass-surface>
              {about.capabilities.title} <span aria-hidden="true">↓</span>
            </Link>
            <Link className="text-link" to={{ hash: `#${anchors.experience}` }} data-glass-surface>
              {about.experience.title} <span aria-hidden="true">↓</span>
            </Link>
          </nav>
        </header>
        <div className="about-grid layout-grid layout-grid--about">
          <figure className="about-portrait">
            <div className="about-portrait-frame"><img src="/assets/profile.webp" alt={about.portraitAlt} width="960" height="1280" /></div>
          </figure>
          <div className="about-content">
            <h2><HeadingText heading={about.heading} /></h2>
            <p>{about.bio}</p>
            <div className="about-principles" data-glass-surface>
              {about.principles.map((principle, index) => (
                <div key={principle}><span>{position(index)}</span><p>{principle}</p></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id={anchors.capabilities} className="about-section" aria-labelledby="capabilities-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{about.capabilities.eyebrow}</p>
            <h2 id="capabilities-title">{about.capabilities.title}</h2>
          </div>
          <p className="section-lead">{about.capabilities.lead}</p>
        </div>
        <div className="capability-groups">
          {t.capabilities.map(group => (
            <section
              className="capability-group layout-grid layout-grid--skill-group"
              key={group.id}
              aria-labelledby={`capability-${group.id}`}
            >
              <div className="capability-intro">
                <span className="eyebrow">{group.eyebrow}</span>
                <h3 id={`capability-${group.id}`}>
                  {group.titlePrefix}
                  <em className="editorial-serif">{group.titleEmphasis}</em>
                </h3>
                <p>{group.summary}</p>
              </div>
              <div className="capability-panel" data-glass-surface>
                <ul className="capability-pillars">
                  {group.pillars.map((pillar, index) => (
                    <li className="capability-pillar" key={pillar}>
                      <span className="capability-pillar-index" aria-hidden="true">{position(index)}</span>
                      <span>{pillar}</span>
                    </li>
                  ))}
                </ul>
                <div className="capability-tools">
                  <div className="work-tags">
                    {group.tools.map(tool => <span key={tool}>{tool}</span>)}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </section>

      <section id={anchors.experience} className="about-section" aria-labelledby="experience-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{about.experience.eyebrow}</p>
            <h2 id="experience-title">{about.experience.title}</h2>
          </div>
          <p className="section-lead">{about.experience.lead}</p>
        </div>
        <div className="experience-list">
          {about.experience.items.map((experience, index) => (
            <article className="experience-item layout-grid layout-grid--experience" key={`${experience.company}-${experience.role}`}>
              <div className="experience-period">
                <span className="eyebrow">{position(index)} / {about.experience.item}</span>
                <span>{experience.period}</span>
              </div>
              <div className="experience-details" data-glass-surface>
                <h3>{experience.role}</h3>
                <p className="experience-company">{experience.company}</p>
                <ul>{experience.description.map(item => <li key={item}>{item}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
