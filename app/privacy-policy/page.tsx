import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { pageMeta } from '@/lib/metadata';
import { SITE } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Privacy Policy',
  description:
    'How JSONPilot handles your data: the JSON you use in our tools never leaves your browser, and analytics only runs if you allow it.',
  path: '/privacy-policy',
});

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy Policy" meta="Last updated: November 23, 2026" />
      <article className="container container-narrow prose">
        <h2>The short version</h2>
        <ul>
          <li><strong>Your JSON stays on your device.</strong> Every tool runs in your browser. The data you paste, type or upload is never sent to our servers or anyone else.</li>
          <li><strong>Analytics is optional.</strong> Google Analytics only loads if you click “Allow analytics”, and you can change your mind at any time.</li>
          <li><strong>No accounts, no ads, no selling data.</strong></li>
        </ul>

        <h2 id="your-data">Data you use in the tools</h2>
        <p>
          Validation, formatting, conversion, code generation, decoding and every other tool on {SITE.name} run locally
          in your web browser using JavaScript. Files you open (including Excel workbooks) are read by your browser and
          are not uploaded. We cannot see this data.
        </p>
        <p>Two optional features keep data in your own browser only:</p>
        <ul>
          <li>
            <strong>Keep after reload</strong> — if you tick this box in the editor, your JSON is saved in your
            browser’s local storage so it is still there next time. Untick it to delete it.
          </li>
          <li>
            <strong>Share links</strong> — a share link contains your JSON, compressed, in the part of the URL after
            the “#”. Browsers do not send that part to the web server, but anyone you give the link to can read the
            data, and it may be stored in your browser history or wherever you paste the link.
          </li>
        </ul>

        <h2 id="analytics">Analytics (only with your consent)</h2>
        <p>
          If you choose “Allow analytics”, we load Google Analytics 4, provided by Google. It sets cookies (named
          <code>_ga</code> and <code>_ga_*</code>) and collects information such as the pages you visit, how you
          reached the site, your approximate location, browser and device type. We use it only to understand which
          tools are used and to improve the site. It never receives the JSON you work with.
        </p>
        <p>
          If you choose “No thanks”, or never choose, Google Analytics is not loaded and no analytics cookies are set.
          You can change your choice at any time with the “Cookie settings” link at the bottom of every page;
          withdrawing consent stops analytics and deletes its cookies. Google’s own use of this data is described in
          its <a href="https://policies.google.com/privacy" rel="noopener" target="_blank">privacy policy</a>.
        </p>

        <h2 id="storage">Information stored in your browser</h2>
        <p>We use your browser’s local storage, which is never sent to us, for:</p>
        <ul>
          <li>your light/dark theme and editor indent preference;</li>
          <li>your analytics choice;</li>
          <li>your JSON, only if you turned on “Keep after reload”.</li>
        </ul>
        <p>You can clear all of this at any time through your browser’s settings for this site.</p>

        <h2 id="email">Emailing us</h2>
        <p>
          If you <Link href="/contact">email us</Link>, we receive your email address and whatever you include in your
          message. We use it only to reply to you and keep it only as long as needed for that conversation.
        </p>

        <h2 id="hosting">Server logs</h2>
        <p>
          Like any website, our web server receives standard technical information when your browser requests a page —
          such as your IP address, the page requested, the time, and your browser’s user agent. These logs are used to
          keep the site secure and working and are deleted routinely. They never contain the data you use in the tools.
        </p>

        <h2 id="rights">Your rights</h2>
        <p>
          Depending on where you live (for example under the GDPR or UK GDPR), you may have the right to access, correct
          or delete personal data we hold about you, to object to or restrict its processing, to data portability, and to
          withdraw consent at any time. Because we hold very little personal data — typically only emails you have sent us
          — most requests are simple: just <Link href="/contact">get in touch</Link>. You may also complain to your local
          data protection authority.
        </p>

        <h2 id="children">Children</h2>
        <p>{SITE.name} is a developer tool and is not directed at children. We do not knowingly collect personal data from children.</p>

        <h2 id="changes">Changes to this policy</h2>
        <p>If we change how we handle data, we will update this page and the “Last updated” date above.</p>

        <h2 id="contact">Contact</h2>
        <p>Questions about privacy? Use the <Link href="/contact">contact page</Link> and we’ll get back to you.</p>
      </article>
    </>
  );
}
