import { Link } from 'react-router-dom';
import { useDictionary, useLocale } from '../i18n';
import { PATHS } from '../routes';
import LocalTime from './LocalTime';

/** The end of the visit: the name that opens the site also closes it, and leads back to the start. */
export default function ClosingSignature() {
  const locale = useLocale();
  const t = useDictionary();

  return (
    <div className="container closing">
      <div className="closing-head layout-cluster">
        <p className="eyebrow">{t.footer.closing.thanks}</p>
        <LocalTime place={t.footer.closing.place} />
      </div>
      <Link className="signature" to={PATHS[locale].home} aria-label={t.nav.brand} data-glass-surface>
        <span>Diego</span> <span>Rebuá</span>
      </Link>
    </div>
  );
}
