/* LLM token counting. OpenAI tokenizers are exact (gpt-tokenizer); others are clearly-labelled estimates.
 * The tokenizer tables are large, so they are loaded on demand, only on the Token Counter page. */
import { parse, stringify } from '@/lib/json';

export type Encoding = 'o200k_base' | 'cl100k_base';

const loaders: Record<Encoding, () => Promise<{ countTokens: (s: string) => number }>> = {
  o200k_base: () => import('gpt-tokenizer/encoding/o200k_base'),
  cl100k_base: () => import('gpt-tokenizer/encoding/cl100k_base'),
};

export type TokenRow = { model: string; tokens: number; exact: boolean };

/**
 * Count tokens for the text as given and minified. `estimateRatio` (characters per token) is used for
 * models whose tokenizer isn't public; we say so explicitly in the output.
 */
export async function countTokens(text: string, opts: { minifyFirst: boolean }) {
  let input = text;
  let minified = false;
  if (opts.minifyFirst) {
    try { input = stringify(parse(text).value); minified = true; } catch { /* not JSON: count as-is */ }
  }
  const [o200k, cl100k] = await Promise.all([loaders.o200k_base(), loaders.cl100k_base()]);
  const rows: TokenRow[] = [
    { model: 'GPT-4o, GPT-4.1, o-series (o200k_base)', tokens: o200k.countTokens(input), exact: true },
    { model: 'GPT-4, GPT-3.5 Turbo (cl100k_base)', tokens: cl100k.countTokens(input), exact: true },
    // Claude, Gemini and Llama tokenizers aren't available in the browser; JSON averages roughly
    // 3–3.5 characters per token for these models. Clearly marked as an estimate.
    { model: 'Claude, Gemini, Llama (estimate)', tokens: Math.ceil(input.length / 3.2), exact: false },
  ];
  return { rows, characters: input.length, minified };
}

export function formatTokenReport(r: Awaited<ReturnType<typeof countTokens>>): string {
  const lines = [
    `Counted ${r.characters.toLocaleString()} characters${r.minified ? ' (after minifying, since whitespace costs tokens too)' : ''}`,
    '',
    ...r.rows.map((row) => `${(row.exact ? '' : '≈ ') + row.tokens.toLocaleString()}`.padStart(12) + `  ${row.model}`),
    '',
    'Exact counts use OpenAI’s published tokenizers. Rows marked ≈ are estimates: those vendors don’t publish a browser tokenizer, so use their token-counting APIs for billing-accurate numbers.',
  ];
  return lines.join('\n');
}
