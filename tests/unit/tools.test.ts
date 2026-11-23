import { describe, expect, it } from 'vitest';
import { base64Decode, base64Encode, decodeJwt, escapeJsonString, stringifyJson, unescapeJsonString } from '@/lib/convert/encode';
import { jsonToRows, rowsToJson } from '@/lib/convert/excel';
import { flattenJson, unflattenJson } from '@/lib/convert/flatten';
import { jsonToMarkdown } from '@/lib/convert/markdown';
import { formatHits, queryJsonPath, searchJson } from '@/lib/convert/query';
import { analyzeSize, formatSizeReport } from '@/lib/convert/size';
import { jsonToSql, sqlToJson } from '@/lib/convert/sql';
import { countTokens } from '@/lib/convert/tokens';
import { jsonToYaml, yamlToJson } from '@/lib/convert/yaml';
import { parse, stringify, type JsonValue } from '@/lib/json';

const j = (s: string): JsonValue => parse(s).value;
const store = j(`{"store":{"book":[{"title":"A","price":8.95,"isbn":"x1"},{"title":"B","price":22.99},{"title":"C","price":12.5,"isbn":"x3"}],"bicycle":{"color":"red","price":19.95}},"id":12345678901234567890}`);

describe('yaml', () => {
  it('converts JSON to YAML and back, keeping big integers exact', () => {
    const yaml = jsonToYaml(j('{"a":1,"b":[true,null,"x: y"],"id":12345678901234567890,"nested":{"k":"v"}}'), { indent: 2, quoteStrings: false });
    expect(yaml).toContain('id: 12345678901234567890');
    expect(yaml).toContain('- "x: y"');
    expect(stringify(yamlToJson(yaml).value)).toBe('{"a":1,"b":[true,null,"x: y"],"id":12345678901234567890,"nested":{"k":"v"}}');
  });
  it('turns multiple documents into an array', () => expect(yamlToJson('a: 1\n---\na: 2\n')).toEqual({ value: [{ a: 1 }, { a: 2 }], documents: 2 }));
  it('reports errors with a position', () => {
    try { yamlToJson('a: 1\n  b: 2\n'); throw new Error('no throw'); } catch (e) { expect((e as { pos: number }).pos).toBeGreaterThan(0); }
  });
  it('refuses alias bombs', () => {
    const bomb = 'a: &a ["x","x"]\nb: &b [*a,*a,*a,*a,*a,*a,*a,*a,*a]\nc: &c [*b,*b,*b,*b,*b,*b,*b,*b,*b]\nd: &d [*c,*c,*c,*c,*c,*c,*c,*c,*c]\ne: [*d,*d,*d,*d,*d,*d,*d,*d,*d]\n';
    expect(() => yamlToJson(bomb)).toThrow();
  });
});

describe('jsonpath & search', () => {
  it('queries with filters and keeps exact numbers', () => {
    expect(queryJsonPath(store, '$.store.book[?(@.price < 15)].title').map((m) => m.value)).toEqual(['A', 'C']);
    expect(queryJsonPath(store, '$..price')).toHaveLength(4);
    expect(stringify(queryJsonPath(store, '$.id')[0].value)).toBe('12345678901234567890');
    expect(queryJsonPath(store, '$.store.book[*].isbn').map((m) => m.path)).toEqual(["$['store']['book'][0]['isbn']", "$['store']['book'][2]['isbn']"]);
  });
  it('rejects expressions without $ and does not eval JavaScript', () => {
    expect(() => queryJsonPath(store, 'store.book')).toThrow(/starts with \$/);
    expect(() => queryJsonPath(store, '$..book[?(@.constructor.constructor("return process")())]')).toThrow();
  });
  it('searches keys and values', () => {
    const r = searchJson(store, 'PRICE', { keys: true, values: false, caseSensitive: false, regex: false });
    expect(r.hits.map((h) => h.path)).toEqual(['$.store.book[0].price', '$.store.book[1].price', '$.store.book[2].price', '$.store.bicycle.price']);
    expect(searchJson(store, '^x\\d$', { keys: false, values: true, caseSensitive: true, regex: true }).hits).toHaveLength(2);
    expect(formatHits(searchJson(store, 'red', { keys: false, values: true, caseSensitive: false, regex: false }).hits, true)).toBe('$.store.bicycle.color  →  "red"');
    expect(() => searchJson(store, '(', { keys: true, values: true, caseSensitive: false, regex: true })).toThrow(/Invalid regular expression/);
  });
});

describe('flatten', () => {
  it('flattens and unflattens losslessly', () => {
    const v = j('{"a":{"b":[1,{"c":2}],"e":{}},"d":"x","n":1.0}');
    const flat = flattenJson(v, { separator: '.', brackets: false });
    expect(stringify(flat)).toBe('{"a.b.0":1,"a.b.1.c":2,"a.e":{},"d":"x","n":1.0}');
    expect(stringify(unflattenJson(flat, { separator: '.' }))).toBe(stringify(v));
  });
  it('supports bracket style and custom separators', () => {
    expect(flattenJson(j('{"a":[{"b":1}]}'), { separator: '_', brackets: true })).toEqual({ 'a[0]_b': 1 });
    expect(unflattenJson(j('{"a[0]_b":1}'), { separator: '_' })).toEqual({ a: [{ b: 1 }] });
  });
});

describe('markdown', () => {
  it('builds a table from an array of objects and escapes pipes', () =>
    expect(jsonToMarkdown(j('[{"a":1,"b":"x|y"},{"a":2,"c":{"d":true}}]'), { flatten: false, align: 'left' }).output)
      .toBe('| a | b | c |\n| --- | --- | --- |\n| 1 | x\\|y |  |\n| 2 |  | `{"d":true}` |'));
  it('uses key/value rows for an object', () =>
    expect(jsonToMarkdown(j('{"name":"Ada","tags":["a"]}'), { flatten: true, align: 'center' }).output)
      .toBe('| Key | Value |\n| :---: | :---: |\n| name | Ada |\n| tags.0 | a |'));
});

describe('sql', () => {
  it('generates CREATE TABLE and INSERTs per dialect', () => {
    const v = j('[{"id":1,"name":"O\'Brien","score":9.5,"ok":true,"meta":{"a":1}},{"id":12345678901234567890,"name":null}]');
    const pg = jsonToSql(v, { table: 'users', dialect: 'postgres', create: true, flatten: false, batch: 100 }).output;
    expect(pg).toContain('CREATE TABLE "users" (\n  "id" BIGINT,\n  "name" TEXT,\n  "score" DOUBLE PRECISION,\n  "ok" BOOLEAN,\n  "meta" JSONB\n);');
    expect(pg).toContain(`(1, 'O''Brien', 9.5, TRUE, '{"a":1}')`);
    expect(pg).toContain('(12345678901234567890, NULL, NULL, NULL, NULL)');
    const my = jsonToSql(v, { table: 'users', dialect: 'mysql', create: false, flatten: true, batch: 1 }).output;
    expect(my.split('INSERT').length - 1).toBe(2);
    expect(my).toContain('`meta_a`');
  });
  it('parses INSERT statements back into JSON', () => {
    const sql = `-- dump
CREATE TABLE users (id INT PRIMARY KEY, name TEXT, active BOOLEAN);
INSERT INTO users VALUES (1, 'O''Brien', TRUE), (2, NULL, FALSE);
INSERT INTO "public"."users" (id, name) VALUES (12345678901234567890, 'x');
INSERT INTO orders (id, total) VALUES (7, 19.90);`;
    const r = sqlToJson(sql, { inferBooleans: true });
    expect(stringify(r.value)).toBe('{"users":[{"id":1,"name":"O\'Brien","active":true},{"id":2,"name":null,"active":false},{"id":12345678901234567890,"name":"x"}],"orders":[{"id":7,"total":19.90}]}');
    expect(r.rows).toBe(4);
  });
  it('explains what is missing', () => expect(() => sqlToJson('SELECT 1;', { inferBooleans: false })).toThrow(/No INSERT/));
  it('round-trips', () => {
    const v = j('[{"a":1,"b":"x"},{"a":2,"b":"it\'s"}]');
    expect(sqlToJson(jsonToSql(v, { table: 't', dialect: 'sqlite', create: true, flatten: false, batch: 10 }).output, { inferBooleans: false }).value).toEqual(v);
  });
});

describe('encode', () => {
  it('escapes and unescapes, including multiple levels', () => {
    const text = 'Line 1\n"quoted" \\ tab\t é';
    expect(escapeJsonString(text, { wrapQuotes: false, escapeUnicode: false })).toBe('Line 1\\n\\"quoted\\" \\\\ tab\\t é');
    expect(escapeJsonString('é', { wrapQuotes: true, escapeUnicode: true })).toBe('"\\u00e9"');
    expect(unescapeJsonString(escapeJsonString(text, { wrapQuotes: false, escapeUnicode: false }), { levels: 1 }).output).toBe(text);
    // An object stringified 3 times is a string escaped twice.
    const thrice = JSON.stringify(JSON.stringify(JSON.stringify({ a: 1 })));
    expect(unescapeJsonString(thrice, { levels: 5 })).toEqual({ output: '{"a":1}', levels: 2 });
    expect(unescapeJsonString(thrice, { levels: 1 }).levels).toBe(1);
  });
  it('stringifies a JSON document losslessly', () => expect(stringifyJson('{ "id": 12345678901234567890 }', { minify: true, indent: 2 })).toBe('"{\\"id\\":12345678901234567890}"'));
  it('round-trips Base64 with unicode and URL-safe mode', () => {
    const s = '{"emoji":"🚀","é":"ü"}';
    expect(base64Decode(base64Encode(s, { urlSafe: false, lineBreaks: false }))).toBe(s);
    const url = base64Encode(s, { urlSafe: true, lineBreaks: false });
    expect(url).not.toMatch(/[+/=]/);
    expect(base64Decode(url)).toBe(s);
    expect(() => base64Decode('not base64!')).toThrow(/valid Base64/);
  });
  it('decodes JWTs and explains expiry', () => {
    const enc = (o: object) => base64Encode(JSON.stringify(o), { urlSafe: true, lineBreaks: false });
    const token = `${enc({ alg: 'HS256', typ: 'JWT' })}.${enc({ sub: '42', exp: 1_000_000_000, iat: 999_996_400 })}.sig`;
    const r = decodeJwt(`Bearer ${token}`, 1_000_003_600);
    expect(r.payload).toEqual({ sub: '42', exp: 1_000_000_000, iat: 999_996_400 });
    expect(r.notes).toContain('Algorithm HS256');
    expect(r.notes.find((n) => n.startsWith('Expires'))).toBe('Expires 2001-09-09T01:46:40Z (1 hour ago) (EXPIRED)');
    expect(() => decodeJwt('a.b')).toThrow(/3 parts/);
  });
});

describe('size', () => {
  it('reports sizes, depth and the largest parts', async () => {
    const text = JSON.stringify({ a: { big: 'x'.repeat(200) }, list: [1, 2, 3] }, null, 2);
    const r = await analyzeSize(text, j(text));
    expect(r.minified).toBe(JSON.stringify(JSON.parse(text)).length);
    expect(r.depth).toBe(2);
    expect(r.counts).toMatchObject({ object: 2, array: 1, string: 1, number: 3 });
    expect(r.largest[0].path).toBe('$.a');
    expect(r.gzip).toBeLessThan(r.minified);
    expect(formatSizeReport(r)).toContain('Max nesting depth .... 2');
  });
});

describe('excel rows', () => {
  it('maps JSON to rows, keeping big integers exact as text', () =>
    expect(jsonToRows(j('[{"a":1,"b":{"c":2}},{"a":12345678901234567890,"d":[1]}]'), { flatten: true }))
      .toEqual({ header: ['a', 'b.c', 'd.0'], rows: [[1, 2, null], ['12345678901234567890', null, 1]] }));
  it('maps rows back to JSON', () =>
    expect(rowsToJson([['id', 'when', 'ok', ''], [1, new Date('2026-01-02T00:00:00Z'), true, 'x'], [null, null, null, null]], { header: true, inferTypes: true }))
      .toEqual([{ id: 1, when: '2026-01-02T00:00:00.000Z', ok: true, column4: 'x' }]));
});

describe('tokens', () => {
  it('counts exact OpenAI tokens and labels estimates', async () => {
    const r = await countTokens('{\n  "hello": "world"\n}', { minifyFirst: true });
    expect(r.minified).toBe(true);
    expect(r.characters).toBe('{"hello":"world"}'.length);
    expect(r.rows[0]).toMatchObject({ exact: true });
    expect(r.rows[0].tokens).toBeGreaterThan(2);
    expect(r.rows[2]).toMatchObject({ exact: false });
  });
});
