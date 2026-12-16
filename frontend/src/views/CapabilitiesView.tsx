import { CAPABILITIES } from '../constants';

export default function CapabilitiesView() {
  return (
    <section className="page container" aria-labelledby="capabilities-title">
      <header className="page-heading">
        <p className="eyebrow">ATUAÇÃO / 03</p>
        <h1 id="capabilities-title">Atuação<span className="accent-period">.</span></h1>
        <p>IA acelera a escrita de código, mas produto bom ainda depende de critério. É assim que eu desenho, construo e coloco sistemas no ar.</p>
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
              <div className="capability-pillars">
                {group.pillars.map((pillar, index) => (
                  <div className="capability-pillar" key={pillar.title}>
                    <span className="capability-pillar-index">0{index + 1}</span>
                    <div>
                      <h3>{pillar.title}</h3>
                      <p>{pillar.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="capability-tools">
                <span className="eyebrow">BASE TÉCNICA</span>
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
