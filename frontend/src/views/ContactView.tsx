import ArrowIcon from '../components/ArrowIcon';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { EMAIL } from '../constants';

type SocialChannel = {
  id: 'linkedin' | 'github' | 'instagram';
  label: string;
  handle: string;
  note: string;
  url: string;
  icon: ReactNode;
};

const LinkedInIcon = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
  </svg>
);

const GitHubIcon = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
  </svg>
);

const InstagramIcon = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const MailIcon = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

const CopyIcon = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const CheckIcon = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5 9.5 17 19 7.5" />
  </svg>
);

const socials: SocialChannel[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: '/in/diegorebuá',
    note: 'Carreira, conexões e oportunidades',
    url: 'https://www.linkedin.com/in/diegorebu%C3%A1/',
    icon: LinkedInIcon,
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: '@diegorebua',
    note: 'Código aberto e repositórios',
    url: 'https://github.com/diegorebua',
    icon: GitHubIcon,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@diegorebua',
    note: 'Dia a dia e contato direto',
    url: 'https://www.instagram.com/diegorebua/',
    icon: InstagramIcon,
  },
];

export default function ContactView() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section className="page contact-page container" aria-labelledby="contact-title">
      <header className="page-heading">
        <p className="eyebrow">CONTATO / 05</p>
        <h1 id="contact-title">Vamos conversar<span className="accent-period">.</span></h1>
        <p>Tem um projeto, uma oportunidade ou uma boa ideia? Me conte o que você tem em mente.</p>
      </header>

      <div className="contact-panel" data-glass-surface>
        <div className="contact-panel-head">
          <p className="eyebrow">CONTATO DIRETO · E-MAIL</p>
          <span className="contact-availability">
            <span className="status-dot" aria-hidden="true" />
            DISPONÍVEL PARA PROJETOS
          </span>
        </div>

        <a className="contact-email" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>

        <div className="contact-actions">
          <a className="contact-cta" href={`mailto:${EMAIL}`} data-glass-surface data-magnetic>
            {MailIcon}
            <span>Enviar e-mail</span>
            <ArrowIcon />
          </a>
          <button
            className={`copy-button${copied ? ' is-copied' : ''}`}
            type="button"
            onClick={copyEmail}
            aria-live="polite"
            data-glass-surface
            data-magnetic
          >
            {copied ? CheckIcon : CopyIcon}
            <span>{copied ? 'E-mail copiado' : 'Copiar endereço'}</span>
          </button>
        </div>
      </div>

      <div className="contact-socials-section">
        <p className="eyebrow">REDES & CANAIS</p>
        <div className="contact-socials-grid">
          {socials.map(social => (
            <a
              key={social.id}
              className="contact-social-card"
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              data-glass-surface
            >
              <div className="contact-social-top">
                <span className="contact-social-icon">{social.icon}</span>
                <span className="contact-social-arrow" aria-hidden="true"><ArrowIcon /></span>
              </div>
              <div className="contact-social-body">
                <h2>{social.label}</h2>
                <span className="contact-social-handle">{social.handle}</span>
                <p>{social.note}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
