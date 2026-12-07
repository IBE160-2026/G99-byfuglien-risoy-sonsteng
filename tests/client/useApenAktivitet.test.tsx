import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AktivitetModal } from '../../client/src/aktivitet/AktivitetModal';
import { useApenAktivitet } from '../../client/src/aktivitet/useApenAktivitet';
import type { Aktivitet } from '../../shared/api';
import { aktivitet } from './planeksempler';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

const alfa: Aktivitet = { ...aktivitet('2026-03-18'), tittel: 'Alfa' };
const bravo: Aktivitet = { ...aktivitet('2026-03-19'), tittel: 'Bravo' };

interface Side {
  plan?: Aktivitet[] | null;
  /** The triggers and focus targets that stand in the page. */
  utlosere?: boolean;
  dagsoversikt?: boolean;
  /** Blocks that get a new element when the activity is moved, as in the month grid. */
  blokker?: boolean;
}

/** Two fake triggers and the two lasting focus targets; the test changes what stands. */
function Prove({ plan = [alfa, bravo], utlosere = true, dagsoversikt = true, blokker = false }: Side) {
  const { apneAktivitet, apen, lukk, byttVisning } = useApenAktivitet(plan);
  const [ukjent, setUkjent] = useState(0);
  return (
    <>
      <h1 tabIndex={-1} data-fokusmaal="maned">
        Måned
      </h1>
      {dagsoversikt && (
        <h2 tabIndex={-1} data-fokusmaal="dagsoversikt">
          Dagen
        </h2>
      )}
      {utlosere &&
        [alfa, bravo].map((a) => (
          <button key={a.id} type="button" onClick={(e) => apneAktivitet(a.id, e.currentTarget)}>
            {a.tittel}
          </button>
        ))}
      <button
        type="button"
        onClick={(e) => {
          apneAktivitet('finnes-ikke', e.currentTarget);
          setUkjent((n) => n + 1);
        }}
      >
        {`Ukjent ${ukjent}`}
      </button>
      {apen && (
        <AktivitetModal
          {...apen}
          onVisning={byttVisning}
          onLukk={lukk}
          onSlettet={() => {}}
          onSlettetEtterLukking={() => {}}
          ukjenteSlettinger={new Map()}
          idag="2026-03-02"
          aktiviteter={plan ?? []}
          onPlanEndret={() => {}}
          startHenting={() => () => {}}
        />
      )}
      {blokker &&
        plan?.map((a) => (
          <button
            key={`${a.id}-${a.startdato}`}
            type="button"
            data-aktivitetsblokk={a.id}
            onClick={(e) => apneAktivitet(a.id, e.currentTarget)}
          >
            {`Blokk ${a.tittel}`}
          </button>
        ))}
    </>
  );
}

function vis(side: Side = {}) {
  const resultat = render(<Prove {...side} />, { wrapper: StrictMode });
  return { ...resultat, endre: (nytt: Side) => resultat.rerender(<Prove {...side} {...nytt} />) };
}

const knapp = (name: string) => screen.getByRole('button', { name });
const dialog = () => screen.queryByRole('dialog');
const maned = () => document.querySelector<HTMLElement>('[data-fokusmaal="maned"]')!;
const dagen = () => document.querySelector<HTMLElement>('[data-fokusmaal="dagsoversikt"]')!;

const LUKKEMATER: [string, () => void][] = [
  ['«Lukk»', () => fireEvent.click(knapp('Lukk'))],
  ['Esc', () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' })],
];

describe('åpen aktivitet', () => {
  it('åpner aktiviteten med den valgte id-en i visningen «detaljer», uten nye kall', () => {
    vis();
    expect(dialog()).toBeNull();
    // fireEvent.click gives no focus, as in Safari.
    fireEvent.click(knapp('Bravo'));
    expect(screen.getByRole('dialog', { name: 'Aktivitetsdetaljer' }).textContent).toContain('Bravo');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(LUKKEMATER)('%s gir fokus tilbake til utløseren, også uten fokus fra klikket', (_navn, lukk) => {
    vis();
    fireEvent.click(knapp('Bravo'));
    lukk();
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(knapp('Bravo'));
  });

  it.each(LUKKEMATER)('%s gir fokus til dagsoversiktens overskrift når utløseren er borte', (_navn, lukk) => {
    const { endre } = vis();
    fireEvent.click(knapp('Alfa'));
    endre({ utlosere: false });
    expect(dialog()).not.toBeNull();
    lukk();
    expect(document.activeElement).toBe(dagen());
  });

  it('gir fokus til månedsoverskriften når verken utløseren eller dagsoversikten finnes', () => {
    const { endre } = vis();
    fireEvent.click(knapp('Alfa'));
    endre({ utlosere: false, dagsoversikt: false });
    fireEvent.click(knapp('Lukk'));
    expect(document.activeElement).toBe(maned());
  });

  it('åpner ingenting og flytter ikke fokus ved ukjent id', () => {
    vis();
    maned().focus();
    fireEvent.click(knapp('Ukjent 0'));
    expect(knapp('Ukjent 1')).toBeTruthy();
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(maned());
  });

  it('åpner ingenting uten hentet plan', () => {
    vis({ plan: null });
    fireEvent.click(knapp('Alfa'));
    expect(dialog()).toBeNull();
  });

  it('viser de nye verdiene når planen byttes og aktiviteten består', () => {
    const { endre } = vis();
    fireEvent.click(knapp('Alfa'));
    endre({ plan: [{ ...alfa, tittel: 'Alfa endret' }] });
    expect(dialog()!.textContent).toContain('Alfa endret');
    expect(document.activeElement).toBe(dialog());
  });

  it.each([
    ['utløseren når den finnes', {}, () => knapp('Alfa')],
    ['dagsoversiktens overskrift', { utlosere: false }, dagen],
    ['månedsoverskriften', { utlosere: false, dagsoversikt: false }, maned],
  ])('lukkes når id-en forsvinner fra planen, med fokus på %s', (_navn, side, mal) => {
    const { endre } = vis();
    fireEvent.click(knapp('Alfa'));
    endre({ ...side, plan: [bravo] });
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(mal());
    expect(document.querySelector('[inert]')).toBeNull();
    // It does not open again by itself if the activity comes back.
    endre({ ...side, plan: [alfa, bravo] });
    expect(dialog()).toBeNull();
  });

  it('flytter ikke fokus ved senere endringer etter lukking', () => {
    const { endre } = vis();
    fireEvent.click(knapp('Alfa'));
    fireEvent.click(knapp('Lukk'));
    maned().focus();
    endre({ plan: [bravo] });
    expect(document.activeElement).toBe(maned());
  });
});

describe('åpen aktivitet i redigering (Story 2.5)', () => {
  const rediger = () => fireEvent.click(knapp('Rediger'));
  const tittelfeltet = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Tittel (obligatorisk)' });

  it('lukkes ikke når id-en forsvinner fra planen, og beholder det brukeren har skrevet', () => {
    const { endre } = vis();
    fireEvent.click(knapp('Alfa'));
    rediger();
    fireEvent.change(tittelfeltet(), { target: { value: 'Skrevet' } });
    endre({ plan: [bravo] });
    expect(tittelfeltet().value).toBe('Skrevet');
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(knapp('Forkast endringene'));
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(knapp('Alfa'));
    // It does not open again by itself if the activity comes back.
    endre({ plan: [alfa, bravo] });
    expect(dialog()).toBeNull();
  });

  it('slår opp blokken på nytt når den åpne aktiviteten har fått et nytt element', () => {
    const { endre } = vis({ blokker: true, utlosere: false });
    fireEvent.click(knapp('Blokk Alfa'));
    endre({ blokker: true, utlosere: false, plan: [{ ...alfa, startdato: '2026-03-25', sluttdato: '2026-03-25' }, bravo] });
    fireEvent.click(knapp('Lukk'));
    expect(document.activeElement).toBe(knapp('Blokk Alfa'));
  });

  it('en annen utløser enn en blokk flytter ikke fokus til en blokk', () => {
    const { endre } = vis({ blokker: true });
    fireEvent.click(knapp('Alfa'));
    endre({ blokker: true, utlosere: false });
    fireEvent.click(knapp('Lukk'));
    expect(document.activeElement).toBe(dagen());
  });
});
