import type { KeyboardEvent } from 'react';

/** A held Enter must not use a button that focus has just moved to or from. */
export function stoppHoldtEnter(e: KeyboardEvent) {
  if (e.key === 'Enter' && e.repeat) e.preventDefault();
}
