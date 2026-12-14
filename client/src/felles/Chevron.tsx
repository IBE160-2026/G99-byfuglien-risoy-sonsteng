/**
 * The chevron of the period buttons in the year picker and the month navigation (Story 3.11, P01 and P02):
 * one inline SVG, so both use the same arrow, size and colour. Decorative: the name of the button carries
 * the meaning. It takes its colour from the text (currentColor).
 */
export function Chevron({ retning }: { retning: 'venstre' | 'hoyre' }) {
  return (
    <svg className="periodeknapp__chevron" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d={retning === 'venstre' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
