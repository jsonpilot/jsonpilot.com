import { ogCard, OG_SIZE } from '@/lib/og';
import { getTool, isToolId, TOOLS } from '@/lib/tools';

export const alt = 'JSONPilot tool';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const dynamic = 'force-static';

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.id }));
}

export default async function Image({ params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  const t = isToolId(tool) ? getTool(tool) : null;
  return ogCard({
    eyebrow: t?.group ?? 'JSON tools',
    title: t?.page.title ?? 'JSONPilot',
    subtitle: t?.desc ? `${t.desc}. Runs entirely in your browser.` : 'Free online JSON tools.',
  });
}
