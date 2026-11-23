import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';

export const metadata: Metadata = {
  title: 'Page Not Found',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="container container-narrow">
        <div className="code">{'{ 404 }'}</div>
        <h1 className="page-title" style={{ marginTop: 16 }}>Page Not Found</h1>
        <p>The page you’re looking for doesn’t exist or has moved.</p>
        <Link className="btn btn-primary btn-lg" href="/"><Icon name="arrow-left" />Back to the validator</Link>
      </div>
    </section>
  );
}
