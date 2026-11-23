import { PageHeader } from '@/components/PageHeader';
import { pageMeta } from '@/lib/metadata';
import { SITE } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Terms of Use',
  description: 'The terms for using JSONPilot’s free JSON formatting, validation and conversion tools: your rights, responsibilities and our limits.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <>
      <PageHeader title="Terms of Use" meta="Last updated: July 8, 2024" />
      <article className="container container-narrow prose">
        <h2>1. Acceptance of Terms</h2>
        <p>By accessing and using JSONPilot (“the Website”), you agree to comply with and be bound by these Terms of Use. If you do not agree to these terms, please do not use the Website.</p>

        <h2>2. Use of Our Services</h2>
        <p>JSONPilot offers free tools for formatting, validating, converting, and analyzing JSON data. You may use these tools for personal or commercial purposes, as long as such use does not violate these Terms.</p>

        <h2>3. Intellectual Property</h2>
        <p>All content, branding, and code related to JSONPilot are the intellectual property of JSONPilot and may not be copied, modified, or redistributed without express permission.</p>

        <h2>4. User Conduct</h2>
        <p>You agree not to misuse the Website or its tools. This includes, but is not limited to:</p>
        <ul>
          <li>Uploading malicious or harmful JSON code</li>
          <li>Attempting to disrupt server operations</li>
          <li>Engaging in automated scraping or abuse</li>
          <li>Using the site in a way that violates laws or regulations</li>
        </ul>

        <h2>5. Limitation of Liability</h2>
        <p>JSONPilot is provided “as is” without warranties of any kind. We are not liable for any direct, indirect, incidental, or consequential damages resulting from your use of the Website.</p>

        <h2>6. Changes to the Terms</h2>
        <p>We may update these Terms of Use from time to time. Any changes will be posted on this page with a revised effective date. Continued use of the site indicates acceptance of the new terms.</p>

        <h2>7. Governing Law</h2>
        <p>These Terms are governed by and construed in accordance with the laws of your local jurisdiction. You agree to submit to the exclusive jurisdiction of the courts in that region.</p>

        <h2>8. Contact Us</h2>
        <p>If you have any questions about these Terms of Use, please contact us at <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
      </article>
    </>
  );
}
