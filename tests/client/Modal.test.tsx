import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Modal } from '../../client/src/felles/Modal';

afterEach(() => {
  cleanup();
  // Also after a failing test: remove elements a test added beside the modal.
  document.body.replaceChildren();
});

interface ProveProps {
  escSperret?: boolean;
  onLukk?: () => void;
  medStartfokus?: boolean;
  paDialogen?: boolean;
}

function Prove({ escSperret, onLukk, medStartfokus, paDialogen }: ProveProps) {
  const [apen, setApen] = useState(false);
  const andre = useRef<HTMLInputElement>(null);
  const slukEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  return (
    <>
      <button type="button" onClick={() => setApen(true)}>
        Åpne
      </button>
      <button type="button">Bakgrunn</button>
      {apen && (
        <Modal
          tittel="Prøvemodal"
          escSperret={escSperret}
          initialFokus={paDialogen ? 'dialog' : medStartfokus ? andre : undefined}
          onLukk={() => {
            onLukk?.();
            setApen(false);
          }}
        >
          <p tabIndex={-1}>Melding</p>
          <input aria-label="Første" />
          <input aria-label="Andre" ref={andre} />
          <input aria-label="Egen Esc" onKeyDown={slukEsc} />
          <button type="button" onClick={() => setApen(false)}>
            Siste
          </button>
        </Modal>
      )}
    </>
  );
}

function apne(props: ProveProps = {}) {
  const resultat = render(<Prove {...props} />);
  const utloser = screen.getByRole('button', { name: 'Åpne' });
  utloser.focus();
  fireEvent.click(utloser);
  return { ...resultat, utloser };
}

const felt = (navn: string) => screen.getByRole('textbox', { name: navn });
const siste = () => screen.getByRole('button', { name: 'Siste' });
const trykk = (tast: string, valg: { shiftKey?: boolean } = {}) =>
  fireEvent.keyDown(document.activeElement ?? document.body, { key: tast, ...valg });

describe('Modal', () => {
  it('er en modal dialog navngitt av tittelen', () => {
    apne();
    const dialog = screen.getByRole('dialog', { name: 'Prøvemodal' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe(screen.getByRole('heading', { name: 'Prøvemodal' }).id);
  });

  it('gir fokus til første kontroll, eller til elementet som er angitt', () => {
    apne();
    expect(document.activeElement).toBe(felt('Første'));
    cleanup();
    apne({ medStartfokus: true });
    expect(document.activeElement).toBe(felt('Andre'));
  });

  it('kan gi innledende fokus til selve dialogen, uten å rulle forbi toppen av et langt innhold', () => {
    const fokus = vi.spyOn(HTMLElement.prototype, 'focus');
    const { utloser } = apne({ paDialogen: true });
    const dialog = screen.getByRole('dialog');
    expect(document.activeElement).toBe(dialog);
    expect(fokus.mock.contexts.at(-1)).toBe(dialog);
    expect(fokus.mock.calls.at(-1)).toEqual([{ preventScroll: true }]);
    fokus.mockRestore();
    // Tab goes on to the first control as usual; Shift+Tab wraps to the last.
    expect(trykk('Tab')).toBe(true);
    expect(trykk('Tab', { shiftKey: true })).toBe(false);
    expect(document.activeElement).toBe(siste());
    trykk('Escape');
    expect(document.activeElement).toBe(utloser);
  });

  it('holder fokus inne: Tab fra siste går til første, Shift+Tab fra første til siste', () => {
    apne();
    siste().focus();
    expect(trykk('Tab')).toBe(false); // default prevented
    expect(document.activeElement).toBe(felt('Første'));
    expect(trykk('Tab', { shiftKey: true })).toBe(false);
    expect(document.activeElement).toBe(siste());
  });

  it('lar nettleseren flytte fokus mellom kontrollene inne i modalen', () => {
    apne();
    felt('Andre').focus();
    expect(trykk('Tab')).toBe(true);
    expect(trykk('Tab', { shiftKey: true })).toBe(true);
  });

  it('holder fokus inne også fra en melding som ikke er et tabulatorstopp', () => {
    apne();
    screen.getByText('Melding').focus();
    trykk('Tab', { shiftKey: true });
    expect(document.activeElement).toBe(siste());
  });

  it('tar fokus tilbake med Tab hvis fokus har havnet på dokumentet', () => {
    apne();
    (document.activeElement as HTMLElement).blur();
    trykk('Tab');
    expect(document.activeElement).toBe(felt('Første'));
  });

  it('sperrer bakgrunnen for tastatur og mus, og åpner den igjen etterpå', () => {
    const { container } = apne();
    const bakgrunn = screen.getByRole('button', { name: 'Bakgrunn' });
    expect(bakgrunn.closest('[inert]')).toBe(container);
    expect(screen.getByRole('dialog').closest('[inert]')).toBeNull();
    bakgrunn.focus();
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
    // The layer covers the page; pressing on it does not move focus out.
    const lag = screen.getByRole('dialog').parentElement!;
    expect(lag.parentElement).toBe(document.body);
    expect(fireEvent.mouseDown(lag)).toBe(false);
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(siste());
    expect(document.querySelector('[inert]')).toBeNull();
  });

  it('beholder inert på elementer som hadde det fra før', () => {
    const annet = document.createElement('div');
    annet.setAttribute('inert', '');
    document.body.append(annet);
    apne();
    fireEvent.click(siste());
    expect(annet.hasAttribute('inert')).toBe(true);
    annet.remove();
  });

  it('lukkes med Esc og gir fokus tilbake til elementet som åpnet den', () => {
    const onLukk = vi.fn();
    const { utloser } = apne({ onLukk });
    trykk('Escape');
    expect(onLukk).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(utloser);
  });

  it('gir fokus tilbake også når den lukkes på annen måte', () => {
    const { utloser } = apne();
    fireEvent.click(siste());
    expect(document.activeElement).toBe(utloser);
  });

  it('lukkes med Esc også når fokus har havnet på dokumentet', () => {
    const onLukk = vi.fn();
    apne({ onLukk });
    (document.activeElement as HTMLElement).blur();
    trykk('Escape');
    expect(onLukk).toHaveBeenCalledTimes(1);
  });

  it('gjør ingenting ved Esc når Esc er sperret', () => {
    const onLukk = vi.fn();
    apne({ onLukk, escSperret: true });
    trykk('Escape');
    expect(onLukk).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it.each([
    ['en holdt tast', { repeat: true }],
    ['tekstkomponering', { isComposing: true }],
  ])('lukkes ikke av Esc fra %s', (_navn, valg) => {
    const onLukk = vi.fn();
    apne({ onLukk });
    fireEvent.keyDown(document.activeElement!, { key: 'Escape', ...valg });
    expect(onLukk).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();
    trykk('Escape');
    expect(onLukk).toHaveBeenCalledTimes(1);
  });

  it('henter fokus inn igjen ved museklikk på bakgrunnen når fokus er tapt', () => {
    apne();
    (document.activeElement as HTMLElement).blur();
    fireEvent.mouseDown(screen.getByRole('dialog').parentElement!);
    expect(document.activeElement).toBe(felt('Første'));
  });

  it('flytter ikke fokus ved museklikk på bakgrunnen når fokus er i modalen', () => {
    apne();
    felt('Andre').focus();
    fireEvent.mouseDown(screen.getByRole('dialog').parentElement!);
    expect(document.activeElement).toBe(felt('Andre'));
  });

  it('lar en kontroll inne i modalen bruke Esc selv', () => {
    const onLukk = vi.fn();
    apne({ onLukk });
    felt('Egen Esc').focus();
    trykk('Escape');
    expect(onLukk).not.toHaveBeenCalled();
  });

  it('regner ikke skjulte elementer som tabulatorstopp', () => {
    render(
      <Modal tittel="Prøve" onLukk={vi.fn()}>
        <div hidden>
          <input aria-label="Skjult først" />
        </div>
        <button type="button">Synlig</button>
        <button type="button">Synlig sist</button>
        <div hidden>
          <input aria-label="Skjult sist" />
        </div>
      </Modal>,
    );
    const synlig = screen.getByRole('button', { name: 'Synlig' });
    const sist = screen.getByRole('button', { name: 'Synlig sist' });
    expect(document.activeElement).toBe(synlig);
    sist.focus();
    expect(trykk('Tab')).toBe(false);
    expect(document.activeElement).toBe(synlig);
    expect(trykk('Tab', { shiftKey: true })).toBe(false);
    expect(document.activeElement).toBe(sist);
  });
});
