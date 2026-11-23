import { ogCard, OG_SIZE } from '@/lib/og';
import { SITE } from '@/lib/site';
import { TOOLS } from '@/lib/tools';

export const alt = `${SITE.name} – free online JSON tools`;
export const size = OG_SIZE;
export const contentType = 'image/png';
export const dynamic = 'force-static';

export default function Image() {
  return ogCard({
    eyebrow: `${TOOLS.length} free JSON tools`,
    title: 'Validate, format & convert JSON',
    subtitle: 'Errors pinpointed by line and column, repair, converters, code generators and more — private and exact.',
  });
}
