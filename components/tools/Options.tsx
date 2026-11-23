'use client';

import type { OptionDef, OptionValues } from './converters';

export const defaultsOf = (defs: OptionDef[]): OptionValues =>
  Object.fromEntries(defs.map((d) => [d.id, d.default]));

/** Renders a row of option controls from definitions. */
export function Options({ defs, values, onChange }: {
  defs: OptionDef[];
  values: OptionValues;
  onChange: (id: string, value: string | boolean) => void;
}) {
  return (
    <>
      {defs.map((d) => {
        const id = `opt-${d.id}`;
        if (d.type === 'checkbox') {
          return (
            <label key={d.id} className="check" htmlFor={id}>
              <input id={id} type="checkbox" checked={!!values[d.id]} onChange={(e) => onChange(d.id, e.target.checked)} />
              {d.label}
            </label>
          );
        }
        if (d.type === 'select') {
          return (
            <label key={d.id} className="field-inline" htmlFor={id}>
              <span>{d.label}</span>
              <select id={id} className="select" value={String(values[d.id])} onChange={(e) => onChange(d.id, e.target.value)}>
                {d.choices.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          );
        }
        return (
          <label key={d.id} className={d.wide ? 'field-inline field-wide' : 'field-inline'} htmlFor={id}>
            <span>{d.label}</span>
            <input
              id={id}
              className="input input-sm"
              type="text"
              value={String(values[d.id])}
              placeholder={d.placeholder}
              spellCheck={false}
              onChange={(e) => onChange(d.id, e.target.value)}
            />
          </label>
        );
      })}
    </>
  );
}
