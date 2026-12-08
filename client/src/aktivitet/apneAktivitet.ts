/**
 * Opens an activity, from its block in the month grid or its row in the day
 * overview. `utloser` is the element that was chosen, so focus can go back to
 * it (Story 2.4). App owns the function and the open activity.
 */
export type ApneAktivitet = (id: string, utloser: HTMLElement) => void;
