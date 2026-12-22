import ArrowIcon from './ArrowIcon';
import { Link, useLocation } from 'react-router-dom';

type FooterPrompt = {
  eyebrow: string;
  lineOne: string;
  lineTwoPrefix?: string;
  emphasis: string;
  to: string;
};

const footerByRoute: Record<string, FooterPrompt> = {
  '/': {
    eyebrow: 'PRÓXIMO · 01 / PROJETOS',
    lineOne: 'Explore os projetos',
    emphasis: 'em detalhe',
    to: '/projetos',
  },
  '/projetos': {
    eyebrow: 'PRÓXIMO · 02 / SOBRE',
    lineOne: 'Conheça quem está',
    emphasis: 'por trás disso',
    to: '/sobre',
  },
  '/sobre': {
    eyebrow: 'PRÓXIMO · 03 / ATUAÇÃO',
    lineOne: 'Veja onde gero',
    lineTwoPrefix: 'mais ',
    emphasis: 'impacto',
    to: '/atuacao',
  },
  '/atuacao': {
    eyebrow: 'PRÓXIMO · 04 / TRAJETÓRIA',
    lineOne: 'Onde tudo isso virou',
    emphasis: 'experiência real',
    to: '/trajetoria',
  },
  '/trajetoria': {
    eyebrow: 'PRÓXIMO · 05 / CONTATO',
    lineOne: 'Vamos criar algo',
    lineTwoPrefix: 'que faça ',
    emphasis: 'sentido',
    to: '/contato',
  },
  '/contato': {
    eyebrow: 'VOLTAR AO INÍCIO · 00',
    lineOne: 'Rever o portfólio',
    emphasis: 'do começo',
    to: '/',
  },
};

export default function Footer() {
  const { pathname } = useLocation();
  const prompt = footerByRoute[pathname] ?? footerByRoute['/'];

  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div>
          <p className="eyebrow">{prompt.eyebrow}</p>
          <Link className="footer-title" to={prompt.to}>
            {prompt.lineOne}
            <br />
            {prompt.lineTwoPrefix}
            <em className="editorial-serif">{prompt.emphasis}</em>{' '}
            <span aria-hidden="true"><ArrowIcon /></span>
          </Link>
        </div>
      </div>
      <div className="container footer-bottom layout-cluster">
        <span>© {new Date().getFullYear()} Diego Rebuá</span>
        <span className="footer-credit">Desenvolvido com atenção aos detalhes.</span>
        <div className="footer-socials">
          <a href="https://github.com/diegorebua" target="_blank" rel="noopener noreferrer">GitHub <ArrowIcon /></a>
          <a href="https://www.linkedin.com/in/diegorebu%C3%A1/" target="_blank" rel="noopener noreferrer">LinkedIn <ArrowIcon /></a>
          <a href="https://www.instagram.com/diegorebua/" target="_blank" rel="noopener noreferrer">Instagram <ArrowIcon /></a>
        </div>
      </div>
    </footer>
  );
}
