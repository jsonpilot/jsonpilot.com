'use client';

import dynamic from 'next/dynamic';
import { Shortcuts } from '@/components/Shortcuts';
import type { JsonToolMode } from '@/components/json-tool/JsonTool';
import type { ToolId } from '@/lib/tools';
import type { ConverterId } from './converters';

/*
 * Each tool UI is its own chunk: a page downloads only the component it renders.
 * (next/dynamic must be called from a Client Component for code splitting to apply.)
 * Pages are still prerendered, so the tool's markup is in the static HTML.
 */
const JsonTool = dynamic(() => import('@/components/json-tool/JsonTool').then((m) => m.JsonTool));
const ConverterTool = dynamic(() => import('./ConverterTool').then((m) => m.ConverterTool));
const DiffTool = dynamic(() => import('./DiffTool').then((m) => m.DiffTool));
const MergeTool = dynamic(() => import('./MergeTool').then((m) => m.MergeTool));
const SchemaTool = dynamic(() => import('./SchemaTool').then((m) => m.SchemaTool));
const TableTool = dynamic(() => import('./TableTool').then((m) => m.TableTool));
const ExcelTool = dynamic(() => import('./ExcelTool').then((m) => m.ExcelTool));

const EDITOR_MODES: Partial<Record<ToolId, JsonToolMode>> = {
  'json-validator': 'validator',
  'json-formatter': 'formatter',
  'json-pretty-print': 'formatter',
  'json-minifier': 'minifier',
  'json-sort': 'sorter',
  'json-viewer': 'viewer',
};

export function ToolRenderer({ id }: { id: ToolId }) {
  const mode = EDITOR_MODES[id];
  if (mode) {
    return (
      <>
        <JsonTool mode={mode} />
        <Shortcuts />
      </>
    );
  }
  switch (id) {
    case 'json-diff': return <DiffTool />;
    case 'json-merge': return <MergeTool />;
    case 'json-schema-validator': return <SchemaTool />;
    case 'json-table-viewer': return <TableTool />;
    case 'json-to-excel': return <ExcelTool direction="to" />;
    case 'excel-to-json': return <ExcelTool direction="from" />;
    // Every remaining tool id is also a converter id (checked by the type below).
    default: return <ConverterTool kind={id as ConverterId} />;
  }
}

// Compile-time check: tools that fall through to ConverterTool must be converters.
type Special =
  | 'json-validator' | 'json-formatter' | 'json-pretty-print' | 'json-minifier' | 'json-sort' | 'json-viewer'
  | 'json-diff' | 'json-merge' | 'json-schema-validator' | 'json-table-viewer' | 'json-to-excel' | 'excel-to-json';
type AssertConverters<T extends ConverterId> = T;
export type _ConverterTools = AssertConverters<Exclude<ToolId, Special>>;
