import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { PageHeader } from '@/components/PageHeader';
import { SocialIcon } from '@/components/SocialIcon';
import { pageMeta } from '@/lib/metadata';
import { SITE, SOCIAL_LINKS } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Contact',
  description: 'Have a question, idea or bug report about JSONPilot’s JSON tools? Email the team. We read every message.',
  path: '/contact',
});

export default function ContactPage() {
  const social = SOCIAL_LINKS.filter((s) => s.href);
  return (
    <>
      <PageHeader title="Contact Us" lead="Have a question, idea or bug report? We’d love to hear from you." />
      <div className="container container-narrow">
        <div className="info-grid">
          <div className="info">
            <div className="feature-icon"><Icon name="mail" size={20} /></div>
            <div>
              <h2>Email</h2>
              <p><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
              <p>We read every message.</p>
            </div>
          </div>
          <div className="info">
            <div className="feature-icon"><Icon name="globe" size={20} /></div>
            <div>
              <h2>Location</h2>
              <p>Fully remote, available worldwide.</p>
            </div>
          </div>
        </div>

        <div className="prose contact-notes">
          <h2>Reporting a bug</h2>
          <p>To help us fix it quickly, please include:</p>
          <ul>
            <li>the tool you were using (for example <Link href="/json-to-csv">JSON to CSV</Link>) and the options you picked;</li>
            <li>what you expected to happen, and what happened instead;</li>
            <li>your browser and operating system;</li>
            <li>a small sample that shows the problem. <strong>Remove any personal or confidential data first</strong>.</li>
          </ul>
          <p>
            Your JSON never leaves your browser while you use our tools, so we can only see data you choose to send us.
          </p>

          <h2>Ideas and feature requests</h2>
          <p>
            Missing a converter, a code generator for your language, or an option you need? Tell us what you are trying
            to do. See everything we already offer on the{' '}
            <Link href="/tools">all tools</Link> page.
          </p>

          {social.length > 0 && (
            <>
              <h2>Follow us</h2>
              <ul className="contact-social">
                {social.map((s) => (
                  <li key={s.icon}>
                    <a className="contact-social-link" href={s.href} rel="noopener me" target="_blank" aria-label={s.label}>
                      <SocialIcon name={s.icon} />
                      <span>{s.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </>
  );
}
