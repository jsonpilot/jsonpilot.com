import Link from 'next/link';
import { FOOTER_LINKS, SITE, SOCIAL_LINKS } from '@/lib/site';
import { getTool, toolHref, type ToolId } from '@/lib/tools';
import { CookieSettings } from './CookieSettings';
import { Logo } from './Logo';
import { SocialIcon } from './SocialIcon';

/** The footer lists only the most-used tools; the rest are in the header menus and on /tools. */
const TOOL_COLUMNS: { heading: string; tools: ToolId[] }[] = [
  {
    heading: 'Popular tools',
    tools: ['json-validator', 'json-formatter', 'json-viewer', 'json-repair', 'json-diff', 'json-to-typescript'],
  },
  {
    heading: 'Converters',
    tools: ['json-to-csv', 'csv-to-json', 'json-to-excel', 'json-to-yaml', 'json-to-xml', 'json-to-sql'],
  },
];

export function Footer() {
  const social = SOCIAL_LINKS.filter((s) => s.href);
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" aria-label={`${SITE.name} home`}>
              <Logo height={30} />
            </Link>
            <p>Fast, private JSON tools that run entirely in your browser.</p>
          </div>

          {TOOL_COLUMNS.map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <p className="footer-heading">{col.heading}</p>
              <ul className="footer-links">
                {col.tools.map((id) => <li key={id}><Link href={toolHref(id)}>{getTool(id).label}</Link></li>)}
              </ul>
            </nav>
          ))}

          <nav aria-label="Company">
            <p className="footer-heading">Company</p>
            <ul className="footer-links">
              {FOOTER_LINKS.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}
              <li><CookieSettings /></li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          {social.length > 0 && (
            <ul className="footer-social" aria-label="Follow JSONPilot">
              {social.map((s) => (
                <li key={s.icon}>
                  <a href={s.href} aria-label={s.label} title={s.label} rel="noopener me" target="_blank">
                    <SocialIcon name={s.icon} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
