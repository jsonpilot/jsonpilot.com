import { describe, expect, it } from 'vitest';
import { parse } from '@/lib/json';
import { compareCells, findArray, tableToCsv, toTable } from '@/lib/convert/table';

const v = (s: string) => parse(s).value;

describe('table', () => {
  it('finds the first array breadth-first and reports its path', () => {
    const r = findArray(v('{"meta":{"x":[1]},"results":[{"a":1}]}'));
    expect(r?.path).toBe('$.results'); // shallowest array wins
    expect(findArray(v('{"page":1,"data":{"items":[]}}'))?.path).toBe('$.data.items');
    expect(findArray(v('{"a-b":[1]}'))?.path).toBe('$["a-b"]');
  });

  it('flattens nested objects, keeps arrays as JSON and marks missing keys', () => {
    const t = toTable(v('[{"id":1,"address":{"city":"Paris"},"tags":["x"]},{"id":2,"extra":null}]'));
    expect(t.columns).toEqual(['id', 'address.city', 'tags', 'extra']);
    expect(t.rows[0].map((c) => c.kind)).toEqual(['number', 'string', 'json', 'missing']);
    expect(t.rows[1][3]).toEqual({ text: 'null', kind: 'null' });
    expect(t.rows[0][2].text).toBe('["x"]');
  });

  it('keeps big numbers exact', () => {
    expect(toTable(v('[{"id":12345678901234567890}]')).rows[0][0].text).toBe('12345678901234567890');
  });

  it('handles scalars and plain objects', () => {
    expect(toTable(v('[1,"a"]')).columns).toEqual(['(value)']);
    expect(toTable(v('{"a":1}')).rows).toHaveLength(1);
  });

  it('sorts numbers numerically with missing and null last', () => {
    const t = toTable(v('[{"n":10},{"n":9},{},{"n":null},{"n":100}]'));
    const sorted = [...t.rows].sort((a, b) => compareCells(a[0], b[0])).map((r) => r[0].text);
    expect(sorted).toEqual(['9', '10', '100', 'null', '']);
  });

  it('exports CSV with quoting', () => {
    const t = toTable(v('[{"a":"x,y","b":"say \\"hi\\""}]'));
    expect(tableToCsv(t.columns, t.rows)).toBe('a,b\r\n"x,y","say ""hi"""');
  });
});
