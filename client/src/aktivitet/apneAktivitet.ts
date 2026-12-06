/**
 * Opens an activity, from its block in the month grid and later from the day
 * overview (Story 2.3). `utloser` is the element that was chosen, so focus can
 * go back to it (Story 2.4). App owns the function and the open activity.
 */
export type ApneAktivitet = (id: string, utloser: HTMLElement) => void;
