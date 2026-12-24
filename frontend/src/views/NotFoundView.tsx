import { Link } from 'react-router-dom';
import ArrowIcon from '../components/ArrowIcon';
import LayerStack from '../components/LayerStack';
import { useDictionary, useLocale } from '../i18n';
import { PATHS } from '../routes';

/** Shown for any address the site does not have, with a way back. */
export default function NotFoundView() {
  const locale = useLocale();
  const t = useDictionary().notFound;

  return (
    <section className="page container notfound" aria-labelledby="notfound-title">
      <header className="page-heading">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 id="notfound-title">{t.title}</h1>
        <p>{t.lead}</p>
      </header>
      <div className="notfound-body">
        <div className="notfound-actions">
          <Link className="contact-cta" to={PATHS[locale].home} data-glass-surface data-magnetic>
            <span>{t.home}</span>
            <ArrowIcon direction="right" />
          </Link>
          <Link className="text-link" to={PATHS[locale].projects} data-glass-surface data-magnetic>
            {t.projects} <span aria-hidden="true"><ArrowIcon direction="right" /></span>
          </Link>
        </div>
        <LayerStack className="notfound-stack" />
      </div>
    </section>
  );
}
