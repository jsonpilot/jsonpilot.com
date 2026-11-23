import type { ReactNode } from 'react';

export function PageHeader({ title, lead, meta }: { title: string; lead?: ReactNode; meta?: ReactNode }) {
  return (
    <header className="page-header">
      <div className="container container-narrow">
        <h1 className="page-title">{title}</h1>
        {lead && <p className="page-lead">{lead}</p>}
        {meta && <p className="page-meta">{meta}</p>}
      </div>
    </header>
  );
}
