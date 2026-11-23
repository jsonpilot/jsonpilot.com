import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ToolPage } from '@/components/ToolPage';
import { ToolRenderer } from '@/components/tools/ToolRenderer';
import { toolMeta } from '@/lib/metadata';
import { isToolId, TOOLS } from '@/lib/tools';

type Props = { params: Promise<{ tool: string }> };

/** One static page per tool (/json-validator, /json-to-csv, …); any other slug is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool } = await params;
  return isToolId(tool) ? toolMeta(tool) : {};
}

export default async function Page({ params }: Props) {
  const { tool } = await params;
  if (!isToolId(tool)) notFound();
  return (
    <ToolPage id={tool}>
      <ToolRenderer id={tool} />
    </ToolPage>
  );
}
