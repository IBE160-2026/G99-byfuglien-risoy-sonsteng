/**
 * The year wheel (UX-DR13, UX-DR15): an SVG circle with twelve equal sectors,
 * January from 12 o'clock and the months clockwise. Everything is calculated in
 * real pixels from the diameter, so the text keeps its size when the wheel grows.
 *
 * The wheel is one tab stop with a roving tabindex. The months have no function
 * yet, so they are not buttons; Story 2.1 gives them one.
 */
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import type { Aktivitet } from '../../../shared/api';
import './Arshjul.css';

/** Short name shown in the wheel, and the full name used in the accessible name. */
const MANEDER = [
  ['Jan', 'Januar'],
  ['Feb', 'Februar'],
  ['Mar', 'Mars'],
  ['Apr', 'April'],
  ['Mai', 'Mai'],
  ['Jun', 'Juni'],
  ['Jul', 'Juli'],
  ['Aug', 'August'],
  ['Sep', 'September'],
  ['Okt', 'Oktober'],
  ['Nov', 'November'],
  ['Des', 'Desember'],
] as const;

const GRADER_PER_MANED = 360 / MANEDER.length;

const MIN_DIAMETER = 720;
const MAKS_DIAMETER = 900;
/** Air between the circle and the edge of the drawing, so the focus ring is not clipped. */
const LUFT = 8;
/** The padding below the wheel, in main (App.css). */
const MARG_UNDER = 16;
/** What stands above the wheel before it is measured: top bar (77 px) and the padding in main (16 px). */
const STANDARD_OVER = 93;

/** Half the width of a sector line: the focus ring starts outside it. */
const HALV_LINJE = 1;
const RINGBREDDE = 3;
/** How far outside the sector the middle of the white gap and of the focus ring lie. */
const LUFTRING_UT = HALV_LINJE + RINGBREDDE / 2;
const FOKUSRING_UT = LUFTRING_UT + RINGBREDDE;

/** The diameter for the room left in the window when `over` px are taken above the wheel. */
function diameterFor(vindushoyde: number, over: number): number {
  return Math.min(MAKS_DIAMETER, Math.max(MIN_DIAMETER, vindushoyde - over - MARG_UNDER - 2 * LUFT));
}

/**
 * Measured from where the wheel actually starts on the page, so the message strip
 * counts whatever its height. Measured after every rendering (the owner renders
 * the wheel again when the strip appears, changes or closes) and when the window
 * changes, which can wrap the text in the strip.
 */
function useDiameter(omrade: RefObject<HTMLElement | null>): number {
  const [diameter, setDiameter] = useState(() => diameterFor(window.innerHeight, STANDARD_OVER));
  useLayoutEffect(() => {
    function mal() {
      const topp = (omrade.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
      // 0 means that there is no layout to measure.
      setDiameter(diameterFor(window.innerHeight, topp > 0 ? topp : STANDARD_OVER));
    }
    mal();
    window.addEventListener('resize', mal);
    return () => window.removeEventListener('resize', mal);
  });
  return diameter;
}

function avrund(tall: number): number {
  return Math.round(tall * 1000) / 1000;
}

/** The point at a distance from the middle, in degrees clockwise from 12 o'clock. */
function punkt(midten: number, radius: number, grader: number): { x: number; y: number } {
  const vinkel = (grader * Math.PI) / 180;
  return { x: avrund(midten + radius * Math.sin(vinkel)), y: avrund(midten - radius * Math.cos(vinkel)) };
}

/** The outline of a sector, moved `ut` px outwards on all four sides. */
function sektorbane(midten: number, indre: number, ytre: number, indeks: number, ut = 0): string {
  const start = indeks * GRADER_PER_MANED;
  const slutt = start + GRADER_PER_MANED;
  const ytterst = ytre + ut;
  const innerst = indre - ut;
  // Moving a straight side `ut` px turns its end points by a different angle on each arc.
  const vri = (radius: number) => (Math.asin(ut / radius) * 180) / Math.PI;
  const p = (radius: number, grader: number) => {
    const { x, y } = punkt(midten, radius, grader);
    return `${x} ${y}`;
  };
  return [
    `M ${p(ytterst, start - vri(ytterst))}`,
    `A ${ytterst} ${ytterst} 0 0 1 ${p(ytterst, slutt + vri(ytterst))}`,
    `L ${p(innerst, slutt + vri(innerst))}`,
    `A ${innerst} ${innerst} 0 0 0 ${p(innerst, start - vri(innerst))}`,
    'Z',
  ].join(' ');
}

function antallTekst(antall: number): string {
  return `${antall} ${antall === 1 ? 'aktivitet' : 'aktiviteter'}`;
}

/** The month (1–12) a key moves the focus to, or undefined for other keys. Goes round the wheel. */
function malForTast(tast: string, maned: number): number | undefined {
  switch (tast) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (maned % 12) + 1;
    case 'ArrowLeft':
    case 'ArrowUp':
      return ((maned + 10) % 12) + 1;
    case 'Home':
      return 1;
    case 'End':
      return 12;
    default:
      return undefined;
  }
}

export interface ArshjulEgenskaper {
  ar: number;
  /** Twelve lists, January first, from aktiviteterPerManed(). */
  perManed: readonly (readonly Aktivitet[])[];
  /** The month (1–12) that has the tab stop. */
  tabulatormaned: number;
  /** Called when another month gets the focus. */
  onTabulatormaned: (maned: number) => void;
}

export function Arshjul({ ar, perManed, tabulatormaned, onTabulatormaned }: ArshjulEgenskaper) {
  const omradeRef = useRef<HTMLDivElement>(null);
  const diameter = useDiameter(omradeRef);
  const elementer = useRef<(SVGGElement | null)[]>([]);

  const side = diameter + 2 * LUFT;
  const midten = side / 2;
  // The 2 px outline stays inside the diameter.
  const ytre = diameter / 2 - HALV_LINJE;
  const indre = diameter / 10;

  function vedTast(hendelse: KeyboardEvent, maned: number): void {
    if (hendelse.ctrlKey || hendelse.altKey || hendelse.metaKey) return;
    // Space does nothing yet, but must not scroll the page.
    if (hendelse.key === ' ') {
      hendelse.preventDefault();
      return;
    }
    const mal = malForTast(hendelse.key, maned);
    if (mal === undefined) return;
    hendelse.preventDefault();
    elementer.current[mal - 1]?.focus();
  }

  return (
    // role="application" lets the arrow keys reach the wheel also with a screen reader.
    // The name «Årshjul ‹år›» is [FORELØPIG].
    <div className="arshjul" ref={omradeRef} role="application" aria-label={`Årshjul ${ar}`}>
      <svg className="arshjul__svg" width={side} height={side}>
        <circle className="arshjul__omriss" cx={midten} cy={midten} r={ytre} />
        {MANEDER.map(([kort], indeks) => {
          const fra = punkt(midten, indre, indeks * GRADER_PER_MANED);
          const til = punkt(midten, ytre, indeks * GRADER_PER_MANED);
          return <line key={kort} className="arshjul__linje" x1={fra.x} y1={fra.y} x2={til.x} y2={til.y} />;
        })}
        <circle className="arshjul__sentrum" cx={midten} cy={midten} r={indre} />
        <text className="arshjul__ar" x={midten} y={midten}>
          {ar}
        </text>
        {MANEDER.map(([kort, fullt], indeks) => {
          const maned = indeks + 1;
          const antall = perManed[indeks]?.length ?? 0;
          const { x, y } = punkt(midten, ytre * 0.71, (indeks + 0.5) * GRADER_PER_MANED);
          return (
            <g
              key={kort}
              ref={(element) => {
                elementer.current[indeks] = element;
              }}
              className="arshjul__maned"
              role="img"
              aria-label={`${fullt} ${ar}, ${antallTekst(antall)}`}
              tabIndex={maned === tabulatormaned ? 0 : -1}
              onFocus={() => onTabulatormaned(maned)}
              onKeyDown={(hendelse) => vedTast(hendelse, maned)}
            >
              <path className="arshjul__sektor" d={sektorbane(midten, indre, ytre, indeks)} />
              <text className="arshjul__navn" x={x} y={y - 37}>
                {kort}
              </text>
              <text className="arshjul__antall" x={x} y={y - 9}>
                {antall}
              </text>
              {antall === 0 && (
                // Two lines, so the text fits inside the sector at the smallest diameter.
                <text className="arshjul__ingen">
                  <tspan x={x} y={y + 19}>
                    Ingen{' '}
                  </tspan>
                  <tspan x={x} y={y + 38}>
                    aktiviteter
                  </tspan>
                </text>
              )}
            </g>
          );
        })}
        {/* Drawn last, above all sectors. Arshjul.css shows it only at :focus-visible. */}
        <g className="arshjul__fokuslag" aria-hidden="true">
          <path
            className="arshjul__fokusring arshjul__fokusring--luft"
            d={sektorbane(midten, indre, ytre, tabulatormaned - 1, LUFTRING_UT)}
          />
          <path
            className="arshjul__fokusring arshjul__fokusring--farge"
            d={sektorbane(midten, indre, ytre, tabulatormaned - 1, FOKUSRING_UT)}
          />
        </g>
      </svg>
    </div>
  );
}
