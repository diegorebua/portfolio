import ArrowIcon from '../components/ArrowIcon';
import type { ReactNode } from 'react';
import { EMAIL, SOCIAL_LINKS } from '../constants';
import { useDictionary } from '../i18n';
import type { ChannelId } from '../i18n/dictionary';

type Channel = {
  id: ChannelId;
  label: string;
  href: string;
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
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

const channels: Channel[] = [
  { id: 'email', label: 'E-mail', href: `mailto:${EMAIL}`, icon: MailIcon },
  { id: 'linkedin', label: 'LinkedIn', href: SOCIAL_LINKS.linkedin, icon: LinkedInIcon },
  { id: 'github', label: 'GitHub', href: SOCIAL_LINKS.github, icon: GitHubIcon },
  { id: 'instagram', label: 'Instagram', href: SOCIAL_LINKS.instagram, icon: InstagramIcon },
];

// A profile opens beside the site; the e-mail opens in another app and needs no new tab.
const NEW_TAB = { target: '_blank', rel: 'noopener noreferrer' };

export default function ContactView() {
  const t = useDictionary().contact;

  return (
    <section className="page contact-page container" aria-labelledby="contact-title">
      <header className="page-heading">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 id="contact-title">{t.title}</h1>
        <p>{t.lead}</p>
      </header>

      <section className="channels" aria-labelledby="channels-title">
        <div className="channels-head layout-cluster">
          <h2 className="eyebrow" id="channels-title">{t.socials}</h2>
          <span className="contact-availability">
            <span className="status-dot" aria-hidden="true" />
            {t.availability}
          </span>
        </div>
        <ul>
          {channels.map(channel => (
            <li key={channel.id}>
              <a className="channel" href={channel.href} {...(channel.id === 'email' ? {} : NEW_TAB)} data-glass-surface>
                <span className="channel-icon">{channel.icon}</span>
                <span className="channel-name">{channel.label}</span>
                <span className="channel-handle">{t.channels[channel.id].handle}</span>
                <span className="channel-note">{t.channels[channel.id].note}</span>
                <span className="channel-arrow" aria-hidden="true"><ArrowIcon /></span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
