/* Blog registry. Each post lives in content/blog/<slug>.tsx and exports `meta` plus its content as the
 * default export. Add the import below (and the slug to ORDER) and the index, sitemap, RSS feed and OG image pick it up. */
import type { ComponentType } from 'react';
import type { ToolId } from './tools';
import * as p_commonJsonErrors from '@/content/blog/common-json-errors';
import * as p_compareTwoJsonFiles from '@/content/blog/compare-two-json-files';
import * as p_convertCsvToJson from '@/content/blog/convert-csv-to-json';
import * as p_convertJsonToExcel from '@/content/blog/convert-json-to-excel';
import * as p_escapeJsonStrings from '@/content/blog/escape-json-strings';
import * as p_fixLlmJson from '@/content/blog/fix-llm-json';
import * as p_howToFormatJson from '@/content/blog/how-to-format-json';
import * as p_howToOpenJsonFile from '@/content/blog/how-to-open-json-file';
import * as p_howToValidateJson from '@/content/blog/how-to-validate-json';
import * as p_importJsonIntoSql from '@/content/blog/import-json-into-sql';
import * as p_jsonBigNumbers from '@/content/blog/json-big-numbers';
import * as p_jsonComments from '@/content/blog/json-comments';
import * as p_jsonDataTypes from '@/content/blog/json-data-types';
import * as p_jsonToCsvWithoutLosingData from '@/content/blog/json-to-csv-without-losing-data';
import * as p_jsonToPythonClasses from '@/content/blog/json-to-python-classes';
import * as p_jsonToTypescriptTypes from '@/content/blog/json-to-typescript-types';
import * as p_jsonVsXml from '@/content/blog/json-vs-xml';
import * as p_jsonVsYaml from '@/content/blog/json-vs-yaml';
import * as p_jsonpathExamples from '@/content/blog/jsonpath-examples';
import * as p_largeJsonFiles from '@/content/blog/large-json-files';
import * as p_minifyJson from '@/content/blog/minify-json';
import * as p_whatIsJsonSchema from '@/content/blog/what-is-json-schema';
import * as p_whatIsJson from '@/content/blog/what-is-json';
import * as p_whatIsJwt from '@/content/blog/what-is-jwt';

export type PostMeta = {
  slug: string;
  title: string;
  /** Meta description and the summary on the blog index (≤ 155 characters). */
  description: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  updated?: string;
  readingMinutes: number;
  tags: string[];
  /** Tools linked in the "Try it" box at the end of the post. */
  tools: ToolId[];
};

export type Post = { meta: PostMeta; Content: ComponentType };

const ALL: Post[] = [
  p_commonJsonErrors, p_compareTwoJsonFiles, p_convertCsvToJson, p_convertJsonToExcel, p_escapeJsonStrings, p_fixLlmJson, p_howToFormatJson, p_howToOpenJsonFile, p_howToValidateJson, p_importJsonIntoSql, p_jsonBigNumbers, p_jsonComments, p_jsonDataTypes, p_jsonToCsvWithoutLosingData, p_jsonToPythonClasses, p_jsonToTypescriptTypes, p_jsonVsXml, p_jsonVsYaml, p_jsonpathExamples, p_largeJsonFiles, p_minifyJson, p_whatIsJsonSchema, p_whatIsJson, p_whatIsJwt,
].map((m) => ({ meta: m.meta, Content: m.default }));

/** Reading order for posts published on the same day: basics first, then fixing, converting and code. */
const ORDER = [
  'what-is-json', 'json-data-types', 'how-to-open-json-file', 'how-to-format-json', 'how-to-validate-json',
  'common-json-errors', 'fix-llm-json', 'json-comments', 'json-big-numbers',
  'convert-json-to-excel', 'json-to-csv-without-losing-data', 'convert-csv-to-json', 'json-vs-xml', 'json-vs-yaml',
  'import-json-into-sql', 'what-is-json-schema', 'json-to-typescript-types', 'json-to-python-classes',
  'compare-two-json-files', 'jsonpath-examples', 'minify-json', 'large-json-files', 'escape-json-strings', 'what-is-jwt',
];
const rank = (slug: string) => (ORDER.indexOf(slug) + 1 || ORDER.length + 1);

/** Newest first; same-day posts in reading order. */
export const POSTS: Post[] = [...ALL].sort((a, b) => b.meta.date.localeCompare(a.meta.date) || rank(a.meta.slug) - rank(b.meta.slug));

export const getPost = (slug: string): Post | undefined => POSTS.find((p) => p.meta.slug === slug);

/** Most related posts first: shared tools count double, shared tags once. Keeps every post linked from others. */
export function relatedPosts(slug: string, limit = 3): Post[] {
  const post = getPost(slug);
  if (!post) return [];
  const score = (p: Post) =>
    2 * p.meta.tools.filter((t) => post.meta.tools.includes(t)).length +
    p.meta.tags.filter((t) => post.meta.tags.includes(t)).length;
  return POSTS.filter((p) => p.meta.slug !== slug)
    .map((p, i) => ({ p, s: score(p), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.p);
}

export const postHref = (slug: string) => `/blog/${slug}`;

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
