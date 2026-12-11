import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { aktiviteterPerManed } from '../../client/src/arshjul/aktiviteterPerManed';
import { Arshjul } from '../../client/src/arshjul/Arshjul';
import type { Aktivitet } from '../../shared/api';
import { aktivitet, fordelt, MATRISE } from './planeksempler';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** jsdom has no layout; this places the wheel `topp()` px below the top of the window. */
function plasserHjulet(topp: () => number): void {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return { top: this.classList.contains('arshjul') ? topp() : 0 } as DOMRect;
  });
}

const KORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Des'];
const FULLT = [
  'Januar',
  'Februar',
  'Mars',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Desember',
];

interface HjulProps {
  ar?: number;
  aktiviteter?: Aktivitet[];
  start?: number;
  valgtManed?: number;
  taFokus?: boolean;
  onApneManed?: (maned: number) => void;
}

function Hjul({ ar = 2026, aktiviteter = [], start = 1, valgtManed, taFokus, onApneManed = () => {} }: HjulProps) {
  const [tabulatormaned, setTabulatormaned] = useState(start);
  return (
    <Arshjul
      ar={ar}
      perManed={aktiviteterPerManed(aktiviteter, ar)}
      tabulatormaned={tabulatormaned}
      onTabulatormaned={setTabulatormaned}
      onApneManed={onApneManed}
      valgtManed={valgtManed}
      taFokus={taFokus}
    />
  );
}

const hjulet = () => screen.getByRole('application');
const maneder = () => within(hjulet()).getAllByRole('button');
const maned = (nummer: number) => maneder()[nummer - 1] as HTMLElement;
const tabulatorstopp = () => [...hjulet().querySelectorAll('[tabindex="0"]')];

function fokuser(nummer: number): void {
  act(() => maned(nummer).focus());
}

/** Sends the key to the focused month. False if the default action was prevented. */
function tast(key: string, valg: Partial<KeyboardEventInit> = {}): boolean {
  let ikkeHindret = true;
  act(() => {
    ikkeHindret = fireEvent.keyDown(document.activeElement as Element, { key, ...valg });
  });
  return ikkeHindret;
}

describe('årshjulet: innhold', () => {
  it('har en beholder med rollen application og navnet «Årshjul ‹år›»', () => {
    render(<Hjul ar={2027} />);
    expect(screen.getByRole('application', { name: 'Årshjul 2027' })).toBeTruthy();
  });

  it('har tolv månedselementer i rekkefølgen Jan–Des med forkortet navn og antall', () => {
    render(<Hjul aktiviteter={[aktivitet('2026-03-15')]} />);
    expect(maneder()).toHaveLength(12);
    maneder().forEach((element, i) => {
      const tekster = [...element.querySelectorAll('text')].map((t) => t.textContent);
      expect(tekster.slice(0, 2)).toEqual([KORT[i], i === 2 ? '1' : '0']);
    });
  });

  it('gir hver måned fullt navn, år og antall, med bøyning', () => {
    render(<Hjul aktiviteter={[aktivitet('2026-03-15'), aktivitet('2026-04-01'), aktivitet('2026-04-02')]} />);
    const navn = maneder().map((element) => element.getAttribute('aria-label'));
    expect(navn).toEqual(
      FULLT.map(
        (fullt, i) => `${fullt} 2026, ${i === 2 ? '1 aktivitet: U 1' : i === 3 ? '2 aktiviteter: U 2' : '0 aktiviteter'}`,
      ),
    );
    expect(screen.getByRole('button', { name: 'Mars 2026, 1 aktivitet: U 1' })).toBe(maned(3));
    expect(screen.getByRole('button', { name: 'Juli 2026, 0 aktiviteter' })).toBe(maned(7));
  });

  it('viser «0» og «Ingen aktiviteter» i en tom måned, og bare der', () => {
    render(<Hjul aktiviteter={[aktivitet('2026-03-15')]} />);
    expect(maned(7).textContent).toContain('Ingen aktiviteter');
    expect(maned(7).textContent).toContain('0');
    expect(maned(3).textContent).not.toContain('Ingen');
  });

  it('deler «Ingen aktiviteter» på to linjer', () => {
    render(<Hjul />);
    const linjer = [...maned(7).querySelectorAll('.arshjul__ingen tspan')];
    expect(linjer.map((linje) => linje.textContent?.trim())).toEqual(['Ingen', 'aktiviteter']);
    const [forste, andre] = linjer.map((linje) => Number(linje.getAttribute('y')));
    expect(andre).toBeGreaterThan(forste as number);
  });

  it('viser bare året i sentrum', () => {
    render(<Hjul aktiviteter={[aktivitet('2026-01-01', '2026-12-31')]} />);
    const utenforManedene = [...hjulet().querySelectorAll('text')].filter((t) => t.closest('[role="button"]') === null);
    expect(utenforManedene.map((t) => t.textContent)).toEqual(['2026']);
  });
});

const globalCss = readFileSync(path.resolve(import.meta.dirname, '../../client/src/styles/global.css'), 'utf8');

/** Font size and line height in px of a typography token in global.css. */
function typografi(token: string): { storrelse: number; linje: number } {
  const treff = new RegExp(`--${token}:\\s*\\d+ (\\d+)px/([\\d.]+) `).exec(globalCss);
  const storrelse = Number(treff?.[1]);
  return { storrelse, linje: storrelse * Number(treff?.[2]) };
}

const merker = (element: HTMLElement) => [...element.querySelectorAll('.kategorimerke')].map((m) => m.textContent);
const restlinjer = (element: HTMLElement) => [...element.querySelectorAll('.arshjul__ovrige tspan')];

describe('årshjulet: kategorifordeling', () => {
  it.each(MATRISE)('$navn: sektoren og det tilgjengelige navnet i mars', (rad) => {
    render(<Hjul aktiviteter={[...rad.aktiviteter()]} />);
    const mars = maned(3);
    expect(mars.getAttribute('aria-label')).toBe(rad.tilgjengelig);
    expect(mars.querySelectorAll('text')[1]?.textContent).toBe(String(rad.antall));
    expect(merker(mars)).toEqual(rad.merker);
    expect(restlinjer(mars).map((linje) => linje.textContent?.trim())).toEqual(rad.rest);
    // Read as one text, the two lines are «+12 øvrige aktiviteter».
    expect(mars.querySelector('.arshjul__ovrige')?.textContent ?? '').toBe(rad.rest.join(' '));
    expect(mars.textContent?.includes('Ingen aktiviteter')).toBe(rad.antall === 0);
    // The badge numbers plus N is the count of the month.
    const iMerkene = merker(mars).reduce((sum, merke) => sum + Number(merke?.split(' ')[1]), 0);
    const iResten = Number(/\+(\d+)/.exec(restlinjer(mars)[0]?.textContent ?? '')?.[1] ?? 0);
    expect(iMerkene + iResten).toBe(rad.antall);
  });

  it('viser «P 1» i både mars og april for en aktivitet over månedsskiftet', () => {
    render(<Hjul aktiviteter={fordelt({ P: 1 }, '2026-03-30', '2026-04-02')} />);
    expect(maneder().map(merker)).toEqual(Array.from({ length: 12 }, (_, i) => (i === 2 || i === 3 ? ['P 1'] : [])));
    expect(maned(3).getAttribute('aria-label')).toBe('Mars 2026, 1 aktivitet: P 1');
    expect(maned(4).getAttribute('aria-label')).toBe('April 2026, 1 aktivitet: P 1');
  });

  it('har restindikatoren på to linjer under hverandre', () => {
    render(<Hjul aktiviteter={fordelt({ Ø: 3, U: 2, S: 1 })} />);
    const [forste, andre] = restlinjer(maned(3)).map((linje) => Number(linje.getAttribute('y')));
    expect(andre).toBeGreaterThan(forste as number);
  });

  it('viser verken merker eller restindikator i en tom måned', () => {
    render(<Hjul />);
    for (const element of maneder()) {
      expect(element.querySelector('foreignObject, .kategorimerke, .arshjul__ovrige')).toBeNull();
    }
  });

  it('holder navn og antall som SVG-tekst og merkene i et foreignObject som ikke tar pekeren', () => {
    render(<Hjul aktiviteter={fordelt({ Ø: 3, U: 2 })} />);
    const mars = maned(3);
    expect([...mars.querySelectorAll('text')].map((t) => t.textContent)).toEqual(['Mar', '5']);
    const merkene = [...mars.querySelectorAll('.kategorimerke')];
    expect(merkene).toHaveLength(2);
    expect(merkene.every((m) => mars.querySelector('foreignObject')?.contains(m))).toBe(true);
    expect(regler(/^\.arshjul__merkeflate$/)).toContain('pointer-events: none');
  });

  it('klipper aldri et merke, og gir merkene i hjulet den tette sideluften', () => {
    expect(regler(/^\.arshjul__merkeflate$/)).toContain('overflow: visible');
    const tett = regler(/^\.arshjul__merker \.kategorimerke$/);
    expect(tett).toContain('padding: 0 calc(var(--space-1) * 1.5)');
    // The badge's min-width would otherwise let the row squeeze it narrower than its text.
    expect(tett).toContain('flex: none');
  });

  it('holder linjene i en måned fra hverandre, og merkeflaten stor nok, ved diameter 720 px', () => {
    vi.stubGlobal('innerHeight', 700);
    render(<Hjul aktiviteter={fordelt({ Ø: 3, U: 2, S: 1 })} />);
    expect(diameter()).toBe(720);
    const navn = typografi('font-label');
    const antall = typografi('font-wheel-count');
    const liten = typografi('font-metadata');
    // A badge is one line of metadata text inside a 1 px border.
    const merkehoyde = liten.linje + 2;
    const tall = (element: Element, attributt: string) => Number(element.getAttribute(attributt));
    const rundt = (midte: number, hoyde: number) => [midte - hoyde / 2, midte + hoyde / 2] as const;

    maneder().forEach((element, i) => {
      const linjer = [
        rundt(tall(element.querySelector('.arshjul__navn') as Element, 'y'), navn.linje),
        rundt(tall(element.querySelector('.arshjul__antall') as Element, 'y'), antall.linje),
        ...[...element.querySelectorAll('foreignObject')].map((f) =>
          rundt(tall(f, 'y') + tall(f, 'height') / 2, merkehoyde),
        ),
        ...[...element.querySelectorAll('tspan')].map((t) => rundt(tall(t, 'y'), liten.linje)),
      ];
      // March: name, count, badges and the two lines of the rest. Empty months: «Ingen aktiviteter».
      expect(linjer).toHaveLength(i === 2 ? 5 : 4);
      linjer.forEach(([topp, bunn], a) => {
        for (const [annenTopp, annenBunn] of linjer.slice(a + 1)) {
          expect(Math.min(bunn, annenBunn) - Math.max(topp, annenTopp)).toBeLessThanOrEqual(0.01);
        }
      });
    });

    const flate = maned(3).querySelector('foreignObject') as Element;
    expect(tall(flate, 'height')).toBeGreaterThanOrEqual(merkehoyde);
    // Two badges like «M 105»: five characters of at most 0.6 em, 6 px air and 1 px border on each
    // side, and --space-1 between them.
    const treSifre = 'M 105'.length * 0.6 * liten.storrelse + 2 * (6 + 1);
    expect(tall(flate, 'width')).toBeGreaterThanOrEqual(2 * treSifre + 4);
  });

  it.each([700, 1200])('har merker og restindikator midt i sin egen sektor (vindushøyde %i px)', (hoyde) => {
    vi.stubGlobal('innerHeight', hoyde);
    render(<Hjul aktiviteter={fordelt({ Ø: 3, U: 2, S: 1 }, '2026-01-01', '2026-12-31')} />);
    maneder().forEach((element, i) => {
      const flate = element.querySelector('foreignObject') as SVGElement;
      const tall = (navn: string) => Number(flate.getAttribute(navn));
      const punkter = [
        [tall('x') + tall('width') / 2, tall('y') + tall('height') / 2],
        ...restlinjer(element).map((linje) => [Number(linje.getAttribute('x')), Number(linje.getAttribute('y'))]),
      ] as [number, number][];
      expect(punkter).toHaveLength(3);
      for (const [x, y] of punkter) {
        const grader = vinkel(x, y, midten());
        expect(grader).toBeGreaterThan(i * 30);
        expect(grader).toBeLessThan((i + 1) * 30);
        expect(avstand(x, y)).toBeGreaterThan(indreRadius());
        expect(avstand(x, y)).toBeLessThan(ytreRadius());
      }
    });
  });

  it('gir samme koder, sortering og navn for samme plan i en ny økt', () => {
    const plan = fordelt({ U: 4, M: 4, Ø: 3, F: 3, P: 2, L: 2, E: 2 });
    render(<Hjul aktiviteter={plan} />);
    const for_ = hjulet().innerHTML;
    cleanup();
    render(<Hjul aktiviteter={[...plan].reverse()} />);
    expect(hjulet().innerHTML).toBe(for_);
  });
});

/** Degrees clockwise from 12 o'clock, seen from the middle of the drawing. */
function vinkel(x: number, y: number, midten: number): number {
  const grader = (Math.atan2(x - midten, midten - y) * 180) / Math.PI;
  return Math.round(((grader + 360) % 360) * 100) / 100;
}

const svg = () => hjulet().querySelector('svg') as SVGSVGElement;
const midten = () => Number(svg().getAttribute('width')) / 2;
const diameter = () => Number(svg().querySelector('.arshjul__omriss')?.getAttribute('r')) * 2 + 2;
const indreRadius = () => diameter() / 10;
const ytreRadius = () => diameter() / 2 - 1;
const avstand = (x: number, y: number) => Math.hypot(x - midten(), y - midten());
/** Signed distance in degrees from `mal` to `grader`, the short way round. */
const avvik = (grader: number, mal: number) => ((grader - mal + 540) % 360) - 180;

describe('årshjulet: geometri', () => {
  it('har tolv like sektorer med januar fra klokken 12 og månedene med klokka', () => {
    render(<Hjul />);
    maneder().forEach((element, i) => {
      const d = element.querySelector('.arshjul__sektor')?.getAttribute('d') ?? '';
      const tall = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
      // M x y A r r 0 0 1 x y …: start and end of the outer arc.
      const [x0 = 0, y0 = 0, radius = 0] = tall;
      const [x1 = 0, y1 = 0] = tall.slice(7, 9);
      expect(vinkel(x0, y0, midten())).toBeCloseTo(i * 30, 1);
      expect(vinkel(x1, y1, midten()) || 360).toBeCloseTo((i + 1) * 30, 1);
      expect(radius).toBe(diameter() / 2 - 1);
    });
  });

  it.each([700, 1200])('har tekstankrene inne i sin egen sektor (vindushøyde %i px)', (hoyde) => {
    vi.stubGlobal('innerHeight', hoyde);
    render(<Hjul />);
    maneder().forEach((element, i) => {
      for (const tekst of element.querySelectorAll('text, tspan[x]')) {
        if (!tekst.hasAttribute('x')) continue;
        const x = Number(tekst.getAttribute('x'));
        const y = Number(tekst.getAttribute('y'));
        const grader = vinkel(x, y, midten());
        expect(grader).toBeGreaterThan(i * 30);
        expect(grader).toBeLessThan((i + 1) * 30);
        expect(avstand(x, y)).toBeGreaterThan(indreRadius());
        expect(avstand(x, y)).toBeLessThan(ytreRadius());
      }
    });
  });

  it('har tolv sektorlinjer og regner i faktiske piksler uten viewBox', () => {
    render(<Hjul />);
    const linjer = [...svg().querySelectorAll('.arshjul__linje')];
    expect(linjer).toHaveLength(12);
    linjer.forEach((linje, i) => {
      const tall = (navn: string) => Number(linje.getAttribute(navn));
      for (const [x, y, radius] of [
        [tall('x1'), tall('y1'), indreRadius()],
        [tall('x2'), tall('y2'), ytreRadius()],
      ] as const) {
        expect(avvik(vinkel(x, y, midten()), i * 30)).toBeCloseTo(0, 1);
        expect(avstand(x, y)).toBeCloseTo(radius, 1);
      }
    });
    expect(svg().hasAttribute('viewBox')).toBe(false);
    expect(svg().getAttribute('height')).toBe(svg().getAttribute('width'));
  });

  it.each([
    [700, 720],
    [1000, 875],
    [1200, 900],
  ])('ved vindushøyde %i px er diameteren %i px', (hoyde, ventet) => {
    vi.stubGlobal('innerHeight', hoyde);
    render(<Hjul />);
    expect(diameter()).toBe(ventet);
    // Air around the circle, so the focus ring is not clipped.
    expect(Number(svg().getAttribute('width'))).toBeGreaterThanOrEqual(ventet + 14);
  });

  // 93 px: top bar and margin. 171 px: a message strip of 78 px in between.
  it.each([
    [1000, 93, 875],
    [1000, 171, 797],
    [1000, 213, 755],
    [1000, 400, 720],
    [1200, 93, 900],
    [1200, 171, 900],
  ])('vindushøyde %i px med hjulet %i px nede gir diameteren %i px', (hoyde, topp, ventet) => {
    vi.stubGlobal('innerHeight', hoyde);
    plasserHjulet(() => topp);
    render(<Hjul />);
    expect(diameter()).toBe(ventet);
  });

  it('måler fra toppen av siden, ikke av vinduet, når siden er rullet', () => {
    vi.stubGlobal('innerHeight', 1000);
    vi.stubGlobal('scrollY', 100);
    plasserHjulet(() => 71);
    render(<Hjul />);
    expect(diameter()).toBe(797);
  });

  it('måler på nytt ved ny rendring og ved endret vindu', () => {
    vi.stubGlobal('innerHeight', 1000);
    let topp = 93;
    plasserHjulet(() => topp);
    const { rerender } = render(<Hjul />);
    topp = 171;
    rerender(<Hjul ar={2027} />);
    expect(diameter()).toBe(797);
    topp = 213;
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(diameter()).toBe(755);
  });

  it('følger endret vindushøyde', () => {
    vi.stubGlobal('innerHeight', 700);
    render(<Hjul />);
    expect(diameter()).toBe(720);
    for (const [hoyde, ventet] of [
      [1000, 875],
      [1200, 900],
      [900, 775],
    ] as const) {
      vi.stubGlobal('innerHeight', hoyde);
      act(() => {
        window.dispatchEvent(new Event('resize'));
      });
      expect(diameter()).toBe(ventet);
    }
  });
});

describe('årshjulet: tastatur', () => {
  it('gir januar tabulatorstoppet første gang, og bare januar', () => {
    render(<Hjul />);
    expect(tabulatorstopp()).toEqual([maned(1)]);
    expect(maneder().map((m) => m.getAttribute('tabindex'))).toEqual(['0', ...Array.from({ length: 11 }, () => '-1')]);
  });

  it('kan få tabulatorstoppets måned utenfra, også etter første visning', () => {
    const props = { ar: 2026, perManed: aktiviteterPerManed([], 2026), onTabulatormaned: () => {}, onApneManed: () => {} };
    const { rerender } = render(<Arshjul {...props} tabulatormaned={8} />);
    expect(tabulatorstopp()).toEqual([maned(8)]);
    rerender(<Arshjul {...props} tabulatormaned={2} />);
    expect(tabulatorstopp()).toEqual([maned(2)]);
  });

  it('tar fokus på måneden med tabulatorstoppet ved visning når det bes om det', () => {
    render(<Hjul start={5} taFokus />);
    expect(document.activeElement).toBe(maned(5));
  });

  it('tar ikke fokus ved vanlig visning, og ikke igjen ved en senere rendring', () => {
    const { rerender } = render(<Hjul start={5} />);
    expect(document.activeElement).toBe(document.body);
    rerender(<Hjul start={5} taFokus />);
    expect(document.activeElement).toBe(document.body);
  });

  it.each([
    ['ArrowRight', 4],
    ['ArrowDown', 4],
    ['ArrowLeft', 2],
    ['ArrowUp', 2],
    ['Home', 1],
    ['End', 12],
  ])('fra mars gir %s fokus på måned %i, med ett tabulatorstopp', (key, ventet) => {
    render(<Hjul />);
    fokuser(3);
    expect(tast(key)).toBe(false);
    expect(document.activeElement).toBe(maned(ventet));
    expect(tabulatorstopp()).toEqual([maned(ventet)]);
  });

  it.each([
    ['ArrowRight', 12, 1],
    ['ArrowDown', 12, 1],
    ['ArrowLeft', 1, 12],
    ['ArrowUp', 1, 12],
  ])('går rundt: %s fra måned %i gir måned %i', (key, fra, til) => {
    render(<Hjul />);
    fokuser(fra);
    tast(key);
    expect(document.activeElement).toBe(maned(til));
    expect(screen.getByRole('application', { name: 'Årshjul 2026' })).toBeTruthy();
  });

  it('lar sist fokuserte måned beholde tabulatorstoppet', () => {
    render(<Hjul />);
    fokuser(5);
    act(() => maned(5).blur());
    expect(tabulatorstopp()).toEqual([maned(5)]);
  });

  it.each(['ctrlKey', 'altKey', 'metaKey'] as const)('ignorerer taster med %s', (modifikator) => {
    render(<Hjul />);
    fokuser(3);
    for (const key of ['ArrowRight', 'ArrowLeft', 'Home', 'End', ' ']) {
      expect(tast(key, { [modifikator]: true })).toBe(true);
      expect(document.activeElement).toBe(maned(3));
    }
  });

  it('lar andre taster være i fred', () => {
    const onApneManed = vi.fn();
    render(<Hjul onApneManed={onApneManed} />);
    fokuser(3);
    expect(tast('Tab')).toBe(true);
    expect(tast('PageDown')).toBe(true);
    expect(tast('a')).toBe(true);
    expect(document.activeElement).toBe(maned(3));
    expect(onApneManed).not.toHaveBeenCalled();
  });
});

describe('årshjulet: åpne en måned', () => {
  it('har tolv månedsknapper', () => {
    render(<Hjul />);
    expect(within(hjulet()).getAllByRole('button')).toHaveLength(12);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });

  it('åpner måneden som klikkes, også på teksten i sektoren', () => {
    const onApneManed = vi.fn();
    render(<Hjul onApneManed={onApneManed} />);
    fireEvent.click(maned(3));
    expect(onApneManed).toHaveBeenLastCalledWith(3);
    fireEvent.click(maned(11).querySelector('.arshjul__antall')!);
    expect(onApneManed).toHaveBeenLastCalledWith(11);
    expect(onApneManed).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['Enter', 'Enter'],
    ['mellomrom', ' '],
  ])('%s åpner måneden i fokus, uten standardhandlingen (rulling)', (_navn, key) => {
    const onApneManed = vi.fn();
    render(<Hjul onApneManed={onApneManed} />);
    fokuser(3);
    tast('ArrowRight');
    expect(tast(key)).toBe(false);
    expect(onApneManed).toHaveBeenCalledExactlyOnceWith(4);
  });

  it.each(['Enter', ' '])('en holdt «%s» åpner ingenting, og ruller ikke siden', (key) => {
    const onApneManed = vi.fn();
    render(<Hjul onApneManed={onApneManed} />);
    fokuser(3);
    expect(tast(key, { repeat: true })).toBe(false);
    expect(onApneManed).not.toHaveBeenCalled();
  });

  it.each(['ctrlKey', 'altKey', 'metaKey'] as const)('Enter og mellomrom med %s åpner ingenting', (modifikator) => {
    const onApneManed = vi.fn();
    render(<Hjul onApneManed={onApneManed} />);
    fokuser(3);
    for (const key of ['Enter', ' ']) expect(tast(key, { [modifikator]: true })).toBe(true);
    expect(onApneManed).not.toHaveBeenCalled();
  });

  it('Home, End og piltastene flytter bare fokus', () => {
    const onApneManed = vi.fn();
    render(<Hjul onApneManed={onApneManed} />);
    fokuser(3);
    for (const key of ['Home', 'End', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown']) tast(key);
    expect(onApneManed).not.toHaveBeenCalled();
  });
});

describe('årshjulet: valgt måned', () => {
  const merket = () => [...hjulet().querySelectorAll('.arshjul__valgt')];
  const valgttekst = () => screen.queryByText(/^Valgt: /);

  it('har ingen markering uten valgt måned', () => {
    render(<Hjul />);
    expect(merket()).toEqual([]);
    expect(valgttekst()).toBeNull();
    expect(maneder().some((m) => m.getAttribute('aria-label')?.includes('Valgt'))).toBe(false);
  });

  it('markerer sektoren, skriver «Valgt: ‹måned år›» under hjulet og i månedens navn', () => {
    render(<Hjul ar={2027} valgtManed={1} />);
    expect(merket()).toHaveLength(1);
    expect(maned(1).contains(merket()[0]!)).toBe(true);
    // Drawn under the month's text, so the text stays readable.
    expect(merket()[0]!.compareDocumentPosition(maned(1).querySelector('text')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(maned(1).getAttribute('aria-label')).toBe('Valgt: Januar 2027, 0 aktiviteter');
    expect(maned(2).getAttribute('aria-label')).toBe('Februar 2027, 0 aktiviteter');
    const tekst = valgttekst()!;
    expect(tekst.textContent).toBe('Valgt: Januar 2027');
    expect(hjulet().querySelector('svg')!.compareDocumentPosition(tekst) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(tekst.closest('svg')).toBeNull();
  });

  it('beholder tabulatorstoppet uavhengig av markeringen', () => {
    render(<Hjul valgtManed={3} start={3} />);
    fokuser(4);
    expect(tabulatorstopp()).toEqual([maned(4)]);
    expect(maned(3).contains(merket()[0]!)).toBe(true);
  });

  // 93 px above the wheel, and the text under it takes 31 px.
  it.each([
    [1000, 844],
    [1200, 900],
    [700, 720],
  ])('regner med teksten under hjulet: vindushøyde %i px gir diameteren %i px', (hoyde, ventet) => {
    vi.stubGlobal('innerHeight', hoyde);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return {
        top: this.classList.contains('arshjul') ? 93 : 0,
        height: this.classList.contains('arshjul__valgttekst') ? 31 : 0,
      } as DOMRect;
    });
    render(<Hjul valgtManed={3} />);
    expect(diameter()).toBe(ventet);
  });
});

const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/arshjul/Arshjul.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

/** The declarations of every rule whose selector list matches. */
function regler(velger: RegExp): string {
  return [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter((treff) => velger.test((treff[1] ?? '').trim()))
    .map((treff) => treff[2])
    .join('\n');
}

describe('årshjulet: fokusring', () => {
  const ringlag = () => svg().querySelector('.arshjul__fokuslag') as SVGGElement;
  const ringer = () => [...ringlag().querySelectorAll('path')].map((p) => p.getAttribute('d'));

  it('ligger i et lag over alle sektorer og følger måneden med tabulatorstoppet', () => {
    render(<Hjul />);
    expect(svg().lastElementChild).toBe(ringlag());
    expect(ringlag().getAttribute('aria-hidden')).toBe('true');
    const forJanuar = ringer();
    expect(forJanuar).toHaveLength(2);
    fokuser(7);
    expect(ringer()).not.toEqual(forJanuar);
    fokuser(1);
    expect(ringer()).toEqual(forJanuar);
  });

  it('ligger rundt måneden i fokus, like utenfor de rette sidene', () => {
    render(<Hjul />);
    for (let nummer = 1; nummer <= 12; nummer++) {
      fokuser(nummer);
      for (const bane of ringer()) {
        const tall = (bane?.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
        // M x y A r r 0 0 1 x y …: start and end of the outer arc.
        const [x0 = 0, y0 = 0] = tall;
        const [x1 = 0, y1 = 0] = tall.slice(7, 9);
        const start = avvik(vinkel(x0, y0, midten()), (nummer - 1) * 30);
        const slutt = avvik(vinkel(x1, y1, midten()), nummer * 30);
        expect(start).toBeLessThan(0);
        expect(start).toBeGreaterThan(-3);
        expect(slutt).toBeGreaterThan(0);
        expect(slutt).toBeLessThan(3);
      }
    }
  });

  it('holder seg innenfor tegneflaten på alle tolv månedene', () => {
    render(<Hjul />);
    for (let nummer = 1; nummer <= 12; nummer++) {
      fokuser(nummer);
      const ytterste = ringer()[1] ?? '';
      const radius = Number(/A (\S+)/.exec(ytterste)?.[1]);
      // Half of the 3 px stroke lies outside the path.
      expect(radius + 1.5).toBeLessThanOrEqual(midten());
      expect(radius).toBeGreaterThan(diameter() / 2 + 3);
    }
  });

  it('vises bare ved :focus-visible', () => {
    expect(regler(/^\.arshjul__fokuslag$/)).toContain('display: none');
    expect(regler(/:has\(\.arshjul__maned:focus-visible\) \.arshjul__fokuslag$/)).toContain('display: inline');
  });

  it('er 3 px fokusfarge utenfor 3 px hvit luft', () => {
    expect(regler(/^\.arshjul__fokusring$/)).toContain('stroke-width: 3px');
    expect(regler(/^\.arshjul__fokusring--luft$/)).toContain('stroke: var(--color-focus-offset)');
    expect(regler(/^\.arshjul__fokusring--farge$/)).toContain('stroke: var(--color-focus)');
    expect(css.match(/var\(--color-focus\)/g)).toHaveLength(1);
  });

  it('viser valgt måned med 2 px sterk kant og panelbakgrunn, og månedene som klikkbare', () => {
    const valgt = regler(/^\.arshjul__valgt$/);
    expect(valgt).toContain('fill: var(--color-panel)');
    expect(valgt).toContain('stroke: var(--color-line-strong)');
    expect(valgt).toContain('stroke-width: 2px');
    expect(regler(/^\.arshjul__maned$/)).toContain('cursor: pointer');
  });

  it('slår av den globale rammen for månedselementene', () => {
    const avslatt = regler(/\.arshjul__maned:focus-visible$/);
    expect(avslatt).toContain('outline: none');
    expect(avslatt).toContain('box-shadow: none');
  });

  it.each(['arshjul__ar', 'arshjul__navn', 'arshjul__antall', 'arshjul__ingen', 'arshjul__ovrige', 'arshjul__valgttekst'])(
    'har tabulære tall på .%s, også etter font-kortformen',
    (klasse) => {
      // These rules are single classes, so the last declaration wins; «font» resets the numerals.
      const deklarasjoner = regler(new RegExp(`\\.${klasse}(?![\\w-])`)).split(';');
      let tall = 'normal';
      for (const deklarasjon of deklarasjoner) {
        const [egenskap, verdi = ''] = deklarasjon.split(':').map((del) => del.trim());
        if (egenskap === 'font') tall = 'normal';
        if (egenskap === 'font-variant-numeric') tall = verdi;
      }
      expect(tall).toBe('tabular-nums');
    },
  );

  it('bruker bare farger og typografi fra global.css', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(css).not.toMatch(/font-size|font-family|font-weight/);
    for (const token of ['--font-year-in-wheel', '--font-wheel-count', '--font-label', '--font-metadata']) {
      expect(css).toContain(`font: var(${token})`);
    }
  });
});
