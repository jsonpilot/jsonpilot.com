import { groupSlug, TOOL_GROUPS } from '@/lib/tools';
import { ToolCards } from './ToolCards';

/** Every tool, grouped, with an anchor per group (used on the home page and /tools). */
export function ToolDirectory({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <div className="tool-directory">
      {TOOL_GROUPS.map(({ group, tools }) => (
        <section key={group} id={groupSlug(group)} className="tool-group" aria-labelledby={`${groupSlug(group)}-h`}>
          <H id={`${groupSlug(group)}-h`} className="tool-group-title">
            {group} <span className="tool-group-count">{tools.length}</span>
          </H>
          <ToolCards tools={tools} />
        </section>
      ))}
    </div>
  );
}
