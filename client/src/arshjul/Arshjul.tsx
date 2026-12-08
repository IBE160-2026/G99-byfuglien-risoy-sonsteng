/**
 * The year wheel (UX-DR13, UX-DR15): an SVG circle with twelve equal sectors,
 * January from 12 o'clock and the months clockwise. Everything is calculated in
 * real pixels from the diameter, so the text keeps its size when the wheel grows.
 * Each month shows its number of activities, badges for its two largest
 * categories and the number outside them (FR-12, FR-13).
 *
 * The wheel is one tab stop with a roving tabindex. Each month is a button that
 * opens the month view with a click, Enter or Space. The month last visited can
 * be marked, with the marking also written under the wheel.
 */
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import type { Aktivitet } from '../../../shared/api';
import { manedstittel } from '../felles/manednavn';
import { Kategorimerke } from '../felles/Kategorimerke';
import { kategorifordeling, type Kategoriantall } from './kategorifordeling';
import './Arshjul.css';

/** Short names shown in the wheel, January first. */
const MANEDER = ['Jan', 'Feb', 'Mar', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Des'] as const;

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

/** How far inside the sector the border of the marked month lies, so it is seen beside the sector lines. */
const VALGT_INN = 4;

/** The middle of each month's text, as a share of the radius. */
const TEKSTRADIUS = 0.79;
/**
 * The middle of each line of a month, in px from that point. The distances keep
 * apart both the line heights in global.css and the taller font boxes of Segoe UI;
 * the whole block fits inside every sector at the smallest diameter, also with
 * three digits in the count and the badges.
 */
const LINJE = { navn: -58, antall: -27, merker: 4, rest1: 27.5, rest2: 50, ingen1: 4, ingen2: 26.5 } as const;
/** The area the badges are centred in: wider than two badges with three digits. */
const MERKEFLATE = { bredde: 150, hoyde: 28 } as const;

/** The diameter for the room left in the window when `over` px are taken above the wheel and `under` px below it. */
function diameterFor(vindushoyde: number, over: number, under = 0): number {
  return Math.min(MAKS_DIAMETER, Math.max(MIN_DIAMETER, vindushoyde - over - under - MARG_UNDER - 2 * LUFT));
}

/**
 * Measured from where the wheel actually starts on the page, so the message strip
 * counts whatever its height, and with the height of the text under the wheel.
 * Measured after every rendering (the owner renders the wheel again when the
 * strip appears, changes or closes) and when the window changes, which can wrap
 * the text in the strip.
 */
function useDiameter(omrade: RefObject<HTMLElement | null>, undertekst: RefObject<HTMLElement | null>): number {
  const [diameter, setDiameter] = useState(() => diameterFor(window.innerHeight, STANDARD_OVER));
  useLayoutEffect(() => {
    function mal() {
      const topp = (omrade.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
      const under = undertekst.current?.getBoundingClientRect().height ?? 0;
      // 0 means that there is no layout to measure.
      setDiameter(diameterFor(window.innerHeight, topp > 0 ? topp : STANDARD_OVER, under));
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

function aktiviteterOrd(antall: number): string {
  return antall === 1 ? 'aktivitet' : 'aktiviteter';
}

function antallTekst(antall: number): string {
  return `${antall} ${aktiviteterOrd(antall)}`;
}

/** «Mars 2026, 6 aktiviteter: Ø 3, U 2, S 1» (UX-DR15): the whole distribution, not just the badges. */
function manedsnavn(maned: number, ar: number, antall: number, fordeling: readonly Kategoriantall[]): string {
  const navn = `${manedstittel({ ar, maned })}, ${antallTekst(antall)}`;
  if (fordeling.length === 0) return navn;
  return `${navn}: ${fordeling.map((k) => `${k.kode} ${k.antall}`).join(', ')}`;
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
  /** Called when a month (1–12) is chosen. */
  onApneManed: (maned: number) => void;
  /** The month (1–12) of this year that is marked as last visited, if any. */
  valgtManed?: number;
  /** If true when the wheel appears, the month with the tab stop gets the focus. */
  taFokus?: boolean;
}

export function Arshjul({
  ar,
  perManed,
  tabulatormaned,
  onTabulatormaned,
  onApneManed,
  valgtManed,
  taFokus = false,
}: ArshjulEgenskaper) {
  const omradeRef = useRef<HTMLDivElement>(null);
  const valgttekstRef = useRef<HTMLParagraphElement>(null);
  const diameter = useDiameter(omradeRef, valgttekstRef);
  const elementer = useRef<(SVGGElement | null)[]>([]);

  // Only as the wheel appears; a later change must not move the focus.
  useLayoutEffect(() => {
    if (taFokus) elementer.current[tabulatormaned - 1]?.focus();
  }, []);

  const side = diameter + 2 * LUFT;
  const midten = side / 2;
  // The 2 px outline stays inside the diameter.
  const ytre = diameter / 2 - HALV_LINJE;
  const indre = diameter / 10;

  function vedTast(hendelse: KeyboardEvent, maned: number): void {
    if (hendelse.ctrlKey || hendelse.altKey || hendelse.metaKey) return;
    if (hendelse.key === 'Enter' || hendelse.key === ' ') {
      // Space must not scroll the page.
      hendelse.preventDefault();
      // A held key, for example the one that chose «Til årsvisning», opens nothing.
      if (!hendelse.repeat) onApneManed(maned);
      return;
    }
    const mal = malForTast(hendelse.key, maned);
    if (mal === undefined) return;
    hendelse.preventDefault();
    elementer.current[mal - 1]?.focus();
  }

  return (
    <div>
      {/* role="application" lets the arrow keys reach the wheel also with a screen reader.
          The name «Årshjul ‹år›» is [FORELØPIG]. */}
      <div className="arshjul" ref={omradeRef} role="application" aria-label={`Årshjul ${ar}`}>
        <svg className="arshjul__svg" width={side} height={side}>
          <circle className="arshjul__omriss" cx={midten} cy={midten} r={ytre} />
          {MANEDER.map((kort, indeks) => {
            const fra = punkt(midten, indre, indeks * GRADER_PER_MANED);
            const til = punkt(midten, ytre, indeks * GRADER_PER_MANED);
            return <line key={kort} className="arshjul__linje" x1={fra.x} y1={fra.y} x2={til.x} y2={til.y} />;
          })}
          <circle className="arshjul__sentrum" cx={midten} cy={midten} r={indre} />
          <text className="arshjul__ar" x={midten} y={midten}>
            {ar}
          </text>
          {MANEDER.map((kort, indeks) => {
            const maned = indeks + 1;
            const valgt = maned === valgtManed;
            const aktiviteter = perManed[indeks] ?? [];
            const antall = aktiviteter.length;
            const { alle, storste, ovrige } = kategorifordeling(aktiviteter);
            const { x, y } = punkt(midten, ytre * TEKSTRADIUS, (indeks + 0.5) * GRADER_PER_MANED);
            return (
              <g
                key={kort}
                ref={(element) => {
                  elementer.current[indeks] = element;
                }}
                className="arshjul__maned"
                role="button"
                // «Valgt: » in front of the name is [FORELØPIG].
                aria-label={`${valgt ? 'Valgt: ' : ''}${manedsnavn(maned, ar, antall, alle)}`}
                tabIndex={maned === tabulatormaned ? 0 : -1}
                onFocus={() => onTabulatormaned(maned)}
                onClick={() => onApneManed(maned)}
                onKeyDown={(hendelse) => vedTast(hendelse, maned)}
              >
                <path className="arshjul__sektor" d={sektorbane(midten, indre, ytre, indeks)} />
                {valgt && <path className="arshjul__valgt" d={sektorbane(midten, indre, ytre, indeks, -VALGT_INN)} />}
                <text className="arshjul__navn" x={x} y={y + LINJE.navn}>
                  {kort}
                </text>
                <text className="arshjul__antall" x={x} y={y + LINJE.antall}>
                  {antall}
                </text>
                {antall === 0 && (
                  // Two lines, so the text fits inside the sector at the smallest diameter.
                  <text className="arshjul__ingen">
                    <tspan x={x} y={y + LINJE.ingen1}>
                      Ingen{' '}
                    </tspan>
                    <tspan x={x} y={y + LINJE.ingen2}>
                      aktiviteter
                    </tspan>
                  </text>
                )}
                {storste.length > 0 && (
                  // HTML, so the wheel uses the same badge as the key beside it.
                  <foreignObject
                    className="arshjul__merkeflate"
                    x={avrund(x - MERKEFLATE.bredde / 2)}
                    y={avrund(y + LINJE.merker - MERKEFLATE.hoyde / 2)}
                    width={MERKEFLATE.bredde}
                    height={MERKEFLATE.hoyde}
                  >
                    <div className="arshjul__merker">
                      {storste.map((k) => (
                        <Kategorimerke key={k.kode} kode={k.kode} antall={k.antall} />
                      ))}
                    </div>
                  </foreignObject>
                )}
                {ovrige > 0 && (
                  // Always two lines. The wording is [FORELØPIG].
                  <text className="arshjul__ovrige">
                    <tspan x={x} y={y + LINJE.rest1}>
                      +{ovrige} {ovrige === 1 ? 'øvrig' : 'øvrige'}{' '}
                    </tspan>
                    <tspan x={x} y={y + LINJE.rest2}>
                      {aktiviteterOrd(ovrige)}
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
      {valgtManed !== undefined && (
        <p className="arshjul__valgttekst" ref={valgttekstRef}>
          {/* «Valgt: » in front of the name is [FORELØPIG]. */}
          {`Valgt: ${manedstittel({ ar, maned: valgtManed })}`}
        </p>
      )}
    </div>
  );
}
