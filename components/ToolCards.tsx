import Link from 'next/link';
import { toolHref, type Tool, type ToolGroup, type ToolId } from '@/lib/tools';
import { Icon, type IconName } from './Icon';

const GROUP_ICONS: Record<ToolGroup, IconName> = {
  'Validate & Format': 'check-circle',
  'View & Query': 'tree',
  Convert: 'swap',
  'Code Generators': 'code',
  'Schema & Compare': 'list-check',
  'Encode & Decode': 'link',
};

const ICONS: Partial<Record<ToolId, IconName>> = {
  'json-formatter': 'braces',
  'json-pretty-print': 'braces',
  'json-minifier': 'minimize',
  'json-sort': 'sort',
  'json-repair': 'sparkles',
  'json-error-analyzer': 'alert',
  'json-table-viewer': 'table',
  'json-to-csv': 'table',
  'csv-to-json': 'table',
  'json-to-excel': 'table',
  'excel-to-json': 'table',
  'json-diff': 'diff',
  'json-merge': 'merge',
  'jwt-decoder': 'shield',
};

export const toolIcon = (t: Tool): IconName => ICONS[t.id] ?? GROUP_ICONS[t.group];

/** Grid of linked cards for a list of tools. */
export function ToolCards({ tools }: { tools: Tool[] }) {
  return (
    <div className="tool-cards">
      {tools.map((t) => (
        <Link key={t.id} href={toolHref(t.id)} className="tool-card">
          <span className="feature-icon"><Icon name={toolIcon(t)} size={20} /></span>
          <span>
            <span className="tool-card-title">{t.label}</span>
            <span className="tool-card-desc">{t.desc}</span>
          </span>
          <Icon name="arrow-right" size={16} className="tool-card-arrow" />
        </Link>
      ))}
    </div>
  );
}
