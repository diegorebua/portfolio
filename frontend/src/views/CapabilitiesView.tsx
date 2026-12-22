import { CAPABILITIES } from '../constants';

export default function CapabilitiesView() {
  return (
    <section className="page container" aria-labelledby="capabilities-title">
      <header className="page-heading">
        <p className="eyebrow">ATUAÇÃO / 03</p>
        <h1 id="capabilities-title">Atuação</h1>
        <p>Como desenho, construo e coloco sistemas no ar.</p>
      </header>
      <div className="capability-groups">
        {CAPABILITIES.map(group => (
          <section
            className="capability-group layout-grid layout-grid--skill-group"
            key={group.id}
            aria-labelledby={`capability-${group.id}`}
          >
            <div className="capability-intro">
              <span className="eyebrow">{group.eyebrow}</span>
              <h2 id={`capability-${group.id}`}>
                {group.titlePrefix}
                <em className="editorial-serif">{group.titleEmphasis}</em>
              </h2>
              <p>{group.summary}</p>
            </div>
            <div className="capability-panel" data-glass-surface>
              <ul className="capability-pillars">
                {group.pillars.map((pillar, index) => (
                  <li className="capability-pillar" key={pillar}>
                    <span className="capability-pillar-index" aria-hidden="true">0{index + 1}</span>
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
  );
}
