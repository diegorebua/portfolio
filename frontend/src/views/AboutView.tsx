import { BIO } from '../constants';

export default function AboutView() {
  return (
    <section className="page container" aria-labelledby="about-title">
      <header className="page-heading">
        <p className="eyebrow">SOBRE / 02</p>
        <h1 id="about-title">Sobre mim</h1>
        <p>Gosto de transformar ideias em ferramentas que as pessoas realmente queiram usar.</p>
      </header>
      <div className="about-grid layout-grid layout-grid--about">
        <figure className="about-portrait">
          <div className="about-portrait-frame"><img src="/assets/profile.webp" alt="Retrato de Diego Rebuá" width="960" height="1280" /></div>
        </figure>
        <div className="about-content">
          <h2>Clareza no processo.<br /><em className="editorial-serif">Cuidado no resultado.</em></h2>
          <p>{BIO}</p>
          <div className="about-principles" data-glass-surface>
            <div><span>01</span><p>Interfaces com propósito e atenção aos detalhes.</p></div>
            <div><span>02</span><p>Sistemas sólidos, preparados para evoluir.</p></div>
            <div><span>03</span><p>Comunicação clara do início à entrega.</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
