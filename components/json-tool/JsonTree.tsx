'use client';

import { useState, type SyntheticEvent } from 'react';
import { isContainer, typeOf } from '@/lib/json';
import { plural, type JsonValue } from './analyse';

const CHUNK = 300; // children rendered per batch, so huge arrays stay responsive

type NodeProps = { name: string | number | null; value: JsonValue; defaultOpen?: boolean };

function Label({ name }: { name: string | number | null }) {
  if (name === null) return null;
  if (typeof name === 'number') return <span className="t-punct">{name}: </span>;
  return <><span className="t-key">{JSON.stringify(name)}</span><span className="t-punct">: </span></>;
}

function Leaf({ name, value }: NodeProps) {
  const type = typeOf(value);
  return (
    <div className="tree-leaf">
      <Label name={name} />
      <span className={`t-${type}`}>{type === 'string' ? JSON.stringify(value) : String(value)}</span>
    </div>
  );
}

function Branch({ name, value, defaultOpen = false }: NodeProps) {
  const obj = value as JsonValue[] | Record<string, JsonValue>;
  const isArr = Array.isArray(obj);
  const keys = isArr ? null : Object.keys(obj);
  const count = isArr ? obj.length : keys!.length;
  // Children are created lazily the first time a node is opened.
  const [shown, setShown] = useState(defaultOpen ? Math.min(count, CHUNK) : 0);

  const onToggle = (e: SyntheticEvent<HTMLDetailsElement>) => {
    if (e.currentTarget.open && shown === 0) setShown(Math.min(count, CHUNK));
  };

  const children = [];
  for (let i = 0; i < shown; i++) {
    const k = isArr ? i : keys![i];
    const child = isArr ? obj[i] : (obj as Record<string, JsonValue>)[k as string];
    children.push(<TreeNode key={String(k)} name={k} value={child} />);
  }

  return (
    <details open={defaultOpen && count > 0} onToggle={onToggle}>
      <summary>
        <Label name={name} />
        <span className="t-punct">{isArr ? (count ? '[…]' : '[]') : (count ? '{…}' : '{}')}</span>
        <span className="t-meta">{plural(count, isArr ? 'item' : 'key')}</span>
      </summary>
      {children}
      {shown > 0 && shown < count && (
        <button
          type="button"
          className="btn btn-ghost"
          style={{ margin: '4px 0 4px 18px' }}
          onClick={() => setShown((s) => Math.min(count, s + CHUNK))}
        >
          Show {Math.min(CHUNK, count - shown)} more of {(count - shown).toLocaleString()}
        </button>
      )}
    </details>
  );
}

export function TreeNode(props: NodeProps) {
  const { value } = props;
  return isContainer(value) ? <Branch {...props} /> : <Leaf {...props} />;
}
