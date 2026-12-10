/**
 * F6 «Last opp dokument» (Story 3.3b): choose a file, analyse it, and show the
 * outcome. Four states: velg fil, analyserer, ingen aktiviteter, feil. Uploading
 * never changes the plan. File names and messages are shown as plain text (AD-13).
 */
import { useId, useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import type { Aktivitetsforslag } from '../../../shared/api';
import { ANALYSEMELDINGER, type Feilkode } from '../../../shared/feilkoder';
import { MAX_FILE_BYTES } from '../../../shared/grenser';
import { Modal } from '../felles/Modal';
import { analyserDokument, MELDING_UGYLDIG_SVAR, type Analyseutfall } from './analyser';
import './AnalyseModal.css';

/* Microcopy marked [FORELØPIG] awaits approval (Sebastian). The reminders below are fixed by epics.md › 3.3b. */
const TEKST = {
  paminnelse: 'Bruk bare fiktive dokumenter – ikke last opp ekte dokumenter fra Forsvaret.',
  lagres: 'Dokumentet brukes bare til analysen og lagres ikke.',
  velgFilForst: 'Velg en fil først.', // [FORELØPIG]
  tidsbruk: 'Dette kan ta litt tid. Analysen avsluttes automatisk hvis den ikke gir svar.',
  pagar: 'Analysen pågår. «Analyser dokumentet» er utilgjengelig til appen har svart.', // [FORELØPIG]
};

/** The server rejected the file itself: trying the same file again cannot help. */
const FILAVVISNING: ReadonlySet<Feilkode> = new Set([
  'FILE_TOO_LARGE',
  'TEXT_TOO_LONG',
  'UNSUPPORTED_FORMAT',
  'DOCUMENT_UNREADABLE',
  'NO_TEXT',
  'DEMO_UNKNOWN_DOCUMENT',
]);

type Fase = 'velg' | 'analyserer' | 'ingen' | 'feil';

interface AnalyseModalProps {
  /** The analysis found at least one suggestion; the owner closes F6 and shows F7. */
  onForslag: (resultat: { demoMode: boolean; forslag: Aktivitetsforslag[]; filnavn: string }) => void;
  /** Closed after a result or an error, or before analysing. */
  onLukk: () => void;
}

export function AnalyseModal({ onForslag, onLukk }: AnalyseModalProps) {
  const [fase, setFase] = useState<Fase>('velg');
  const [fil, setFil] = useState<File | null>(null);
  /** The file name shown in the status text; stays after a rejected file is dropped. */
  const [filnavn, setFilnavn] = useState('');
  const [melding, setMelding] = useState('');
  /** True once an attempt ended with an error that the same file may survive: the button then reads «Prøv igjen». */
  const [kanProveIgjen, setKanProveIgjen] = useState(false);

  const id = useId();
  const arsakId = `${id}-arsak`;
  const velgRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  /** Same as fase === 'analyserer', but updated at once, so a second press before the next rendering is stopped. */
  const pagar = useRef(false);
  const montert = useRef(true);
  useLayoutEffect(() => {
    montert.current = true;
    return () => {
      montert.current = false;
    };
  }, []);

  const analyserer = fase === 'analyserer';

  function lukk() {
    if (!pagar.current) onLukk();
  }

  function vedFilvalg(e: ChangeEvent<HTMLInputElement>) {
    const valgt = e.target.files?.[0];
    // The same file can be chosen again after it was dropped.
    e.target.value = '';
    if (valgt === undefined || pagar.current) return;
    setKanProveIgjen(false);
    if (valgt.size > MAX_FILE_BYTES) {
      setFil(null);
      setFilnavn('');
      setFase('velg');
      setMelding(ANALYSEMELDINGER.FILE_TOO_LARGE);
      return;
    }
    setFil(valgt);
    setFilnavn(valgt.name);
    setFase('velg');
    setMelding('');
  }

  async function analyser() {
    if (pagar.current || fil === null) return;
    pagar.current = true;
    setFase('analyserer');
    setMelding('');
    let utfall: Analyseutfall;
    try {
      utfall = await analyserDokument(fil);
    } catch {
      // analyserDokument is not meant to throw; if it does, F6 must not stay locked.
      utfall = { utfall: 'ugyldig-svar', melding: MELDING_UGYLDIG_SVAR };
    } finally {
      pagar.current = false;
    }
    if (!montert.current) return;

    switch (utfall.utfall) {
      case 'forslag':
        onForslag({ demoMode: utfall.demoMode, forslag: utfall.forslag, filnavn: fil.name });
        return;
      case 'ingen':
        setFil(null);
        setKanProveIgjen(false);
        setMelding(`Fant ingen aktiviteter i «${fil.name}». Planen er uendret.`);
        setFase('ingen');
        return;
      case 'feil':
        if (FILAVVISNING.has(utfall.kode)) {
          setFil(null);
          setKanProveIgjen(false);
        } else {
          setKanProveIgjen(true);
        }
        setMelding(utfall.melding);
        setFase('feil');
        return;
      default:
        // No connection, or an answer that cannot be read: the same file may be tried again.
        setKanProveIgjen(true);
        setMelding(utfall.melding);
        setFase('feil');
    }
  }

  const utenFil = fil === null && !analyserer;
  const beskrivelse = analyserer ? `${id}-pagar` : utenFil ? arsakId : undefined;

  return (
    <Modal tittel="Last opp dokument" onLukk={lukk} escSperret={analyserer} initialFokus={velgRef}>
      <div className="analyse">
        <p>{TEKST.paminnelse}</p>
        <p>{TEKST.lagres}</p>

        <div className="analyse__fil">
          <input
            ref={inputRef}
            type="file"
            hidden
            tabIndex={-1}
            accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={vedFilvalg}
          />
          <button
            type="button"
            className="button button--secondary"
            ref={velgRef}
            aria-disabled={analyserer || undefined}
            aria-describedby={analyserer ? `${id}-pagar` : undefined}
            onClick={() => {
              if (!pagar.current) inputRef.current?.click();
            }}
          >
            Velg fil
          </button>
          <p className="analyse__filnavn">{fil === null ? 'Ingen fil er valgt.' : `Valgt fil: ${filnavn}`}</p>
        </div>

        <div role="status" className="analyse__status">
          {analyserer && (
            <>
              <p>Analyserer «{filnavn}» …</p>
              <p>{TEKST.tidsbruk}</p>
            </>
          )}
          {!analyserer && melding !== '' && (
            <p className={`analyse__melding analyse__melding--${fase === 'feil' || fase === 'velg' ? 'feil' : 'info'}`}>
              {melding}
            </p>
          )}
        </div>
        {analyserer && <progress className="analyse__fremdrift" aria-label="Analysen pågår" />}

        <div className="analyse__arsaker">
          {analyserer && <p id={`${id}-pagar`}>{TEKST.pagar}</p>}
          {utenFil && <p id={arsakId}>{TEKST.velgFilForst}</p>}
        </div>

        <div className="analyse__handlinger">
          <button
            type="button"
            className="button button--primary"
            aria-disabled={analyserer || utenFil || undefined}
            aria-describedby={beskrivelse}
            onClick={() => void analyser()}
          >
            {kanProveIgjen ? 'Prøv igjen' : 'Analyser dokumentet'}
          </button>
          {!analyserer && (
            <button type="button" className="button button--secondary" onClick={lukk}>
              Lukk
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
