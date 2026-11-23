'use client';

import type { ReactNode } from 'react';

export type StatusState =
  | { kind: 'idle'; text?: string }
  | { kind: 'ok'; label: string; text?: ReactNode }
  | { kind: 'info'; label: string; text?: ReactNode }
  | { kind: 'warning'; label: string; text?: ReactNode }
  | { kind: 'error'; label: string; text: ReactNode; onGoTo?: () => void };

/** Bottom status bar used by every tool. */
export function StatusBar({ status, extra }: { status: StatusState; extra?: ReactNode }) {
  const pill =
    status.kind === 'ok' ? 'status-pill is-valid'
      : status.kind === 'error' ? 'status-pill is-invalid'
      : status.kind === 'info' ? 'status-pill is-info'
      : status.kind === 'warning' ? 'status-pill is-warning'
      : 'status-pill';
  const label = status.kind === 'idle' ? 'Waiting for input' : status.label;
  return (
    <div className="statusbar">
      {/* Only the pill is a live region: screen readers hear the state change, not every keystroke. */}
      <span className={pill} role="status" aria-live="polite">{label}</span>
      <span className={`status-msg${status.kind === 'error' ? ' is-error' : ''}`}>
        {status.text}
        {status.kind === 'error' && status.onGoTo && (
          <button type="button" onClick={status.onGoTo}>Go to error</button>
        )}
      </span>
      {extra && <span className="stats">{extra}</span>}
    </div>
  );
}
