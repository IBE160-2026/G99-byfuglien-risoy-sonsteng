/** Unavailable, but still focusable, with a visible reason that screen readers get. */
export function utilgjengelig(arsakId: string | undefined) {
  return arsakId === undefined ? {} : { 'aria-disabled': true, 'aria-describedby': arsakId };
}
