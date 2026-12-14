/**
 * F7, the active suggestion (Story 3.4 and 3.5): a form with the F4 field
 * components, the error summary at the top when something blocks, and
 * «Godkjenn» and «Avvis». The values live in the review state in App (AD-2);
 * statuses, the summary and what blocks «Godkjenn» are computed from it
 * (gjennomgangsberegning.ts). All text from the document and the model is shown
 * as plain text in the controls (AD-13).
 *
 * A field the user has not changed shows its message at once; a changed field
 * when it has been left, as in F4. «Godkjenn» follows the effective status at
 * every rendering.
 */
import { createRef, useId, useState, type Ref } from 'react';
import { usikkerTekst, type Feltnavn } from '../../../shared/valider';
import { Feiloppsummering } from '../aktivitet/Feiloppsummering';
import { SKJEMAREKKEFOLGE } from '../aktivitet/feltvisning';
import { Kategorifelt } from '../aktivitet/felter/Kategorifelt';
import { Merknadsfelt } from '../aktivitet/felter/Merknadsfelt';
import { Tekstfelt } from '../aktivitet/felter/Tekstfelt';
import { Chevron } from '../felles/Chevron';
import type { EtterMuseslipp } from '../felles/useEtterMuseslipp';
import { utilgjengelig } from '../felles/utilgjengelig';
import { Behandlingsikon } from './Behandlingsikon';
import { ForslagsDatofelt } from './ForslagsDatofelt';
import {
  effektivStatus,
  erEndret,
  feltarsak,
  godkjenningshinder,
  hindertekst,
  visningsverdier,
  type Forslagstilstand,
} from './gjennomgangsberegning';
import {
  avvis,
  endreFelt,
  forlatFelt,
  godkjenn,
  nesteForslag,
  type Behandling,
  type Gjennomgangsendring,
} from './gjennomgangstilstand';
import '../aktivitet/felter/felter.css';

/* [FORELØPIG] */
const BEHANDLINGSTEKST: Record<Behandling, string> = {
  ubehandlet: 'Status: Ubehandlet',
  godkjent: 'Status: Godkjent',
  avvist: 'Status: Avvist',
};

const oppsummeringstittel = (antall: number) => `! ${antall} felt må rettes før godkjenning:`; // [FORELØPIG]

export interface AktivtForslagEgenskaper {
  tilstand: Forslagstilstand;
  behandling: Behandling;
  /** Position in the list + 1, not the id. */
  nummer: number;
  antall: number;
  /** Today as ÅÅÅÅ-MM-DD, for the date pickers. */
  idag: string;
  onEndre: (endring: Gjennomgangsendring) => void;
  /** True when another suggestion is unprocessed, so «Neste» has somewhere to go (P05). */
  harNeste: boolean;
  /** The heading «Aktivt forslag N av M»; it takes the focus after a choice. */
  overskriftRef: Ref<HTMLHeadingElement>;
  /** Owned by F7, which outlives this form: a field left by a press on another suggestion is still marked. */
  etterMuseslipp: EtterMuseslipp;
}

export function AktivtForslag({ tilstand, behandling, nummer, antall, idag, onEndre, harNeste, overskriftRef, etterMuseslipp }: AktivtForslagEgenskaper) {
  const id = useId();
  const hinderId = `${id}-hinder`;
  const nesteArsakId = `${id}-neste`;
  const forslagId = tilstand.forslag.id;
  const { redigering } = tilstand;
  const tekst = visningsverdier(tilstand);
  const [kontroller] = useState(() => ({
    tittel: createRef<HTMLInputElement>(),
    startdato: createRef<HTMLInputElement>(),
    sluttdato: createRef<HTMLInputElement>(),
    kategori: createRef<HTMLSelectElement>(),
    ansvarsomrade: createRef<HTMLInputElement>(),
    merknader: createRef<HTMLTextAreaElement>(),
  }));

  /** The message under a field: at once for a field that is not changed, otherwise once it is left. */
  const melding = (navn: Feltnavn) =>
    !erEndret(tilstand, navn) || redigering.besokt.includes(navn) ? feltarsak(tilstand, navn) : undefined;
  const kontroll = (navn: Feltnavn) => (effektivStatus(tilstand, navn).status === 'usikker' ? usikkerTekst(navn) : undefined);
  const felles = (navn: Feltnavn) => ({
    feil: melding(navn),
    kontroll: kontroll(navn),
    // Messages move the content, so they wait for a press to end (as in F4).
    onForlat: () => etterMuseslipp(() => onEndre(forlatFelt(forslagId, navn))),
  });
  const endre = (navn: Feltnavn) => (verdi: string) => onEndre(endreFelt(forslagId, navn, verdi));
  const endreDato = (navn: 'startdato' | 'sluttdato') => (verdi: string | null, skrevet: string) =>
    onEndre(endreFelt(forslagId, navn, verdi, skrevet));

  // The same fields as the reason under «Godkjenn», also those changed but not yet left (review 2026-12-09).
  const oppsummering = godkjenningshinder(tilstand);
  const hinder = hindertekst(tilstand);

  return (
    <section className="gjennomgang__sone aktivt-forslag" aria-labelledby={`${id}-overskrift`}>
      <div className="gjennomgang__sonehode">
        <h2 className="section-title" id={`${id}-overskrift`} ref={overskriftRef} tabIndex={-1}>
          {`Aktivt forslag ${nummer} av ${antall}`}
        </h2>
      </div>
      {oppsummering.length > 0 && (
        <Feiloppsummering
          tittel={oppsummeringstittel(oppsummering.length)}
          feil={oppsummering}
          onVelg={(navn) => kontroller[navn].current?.focus()}
        />
      )}
      <div className="aktivt-forslag__skjema">
        <Tekstfelt
          etikett="Tittel (obligatorisk)"
          ref={kontroller.tittel}
          verdi={tekst.tittel}
          onEndre={endre('tittel')}
          {...felles('tittel')}
        />
        <div className="aktivt-forslag__rad">
          <ForslagsDatofelt
            etikett="Startdato (obligatorisk)"
            feltnavn="startdato"
            idag={idag}
            ref={kontroller.startdato}
            verdi={redigering.verdier.startdato}
            datotekst={redigering.datotekst.startdato}
            onEndre={endreDato('startdato')}
            {...felles('startdato')}
          />
          <ForslagsDatofelt
            etikett="Sluttdato (obligatorisk)"
            feltnavn="sluttdato"
            idag={idag}
            ref={kontroller.sluttdato}
            verdi={redigering.verdier.sluttdato}
            datotekst={redigering.datotekst.sluttdato}
            onEndre={endreDato('sluttdato')}
            {...felles('sluttdato')}
          />
        </div>
        <div className="aktivt-forslag__rad aktivt-forslag__rad--valg">
          <Kategorifelt
            etikett="Kategori (obligatorisk)"
            ref={kontroller.kategori}
            verdi={tekst.kategori}
            onEndre={endre('kategori')}
            {...felles('kategori')}
          />
          <Tekstfelt
            etikett="Ansvarsområde (obligatorisk)"
            ref={kontroller.ansvarsomrade}
            verdi={tekst.ansvarsomrade}
            onEndre={endre('ansvarsomrade')}
            {...felles('ansvarsomrade')}
          />
        </div>
        <Merknadsfelt
          etikett="Merknader (valgfritt)"
          ref={kontroller.merknader}
          verdi={tekst.merknader}
          onEndre={endre('merknader')}
          {...felles('merknader')}
        />
      </div>
      <div className="aktivt-forslag__handlingsomrade">
        <p className={`aktivt-forslag__behandling behandlingsstatus behandlingsstatus--${behandling}`}>
          <Behandlingsikon type={behandling} />
          {BEHANDLINGSTEKST[behandling]}
        </p>
        {hinder !== null && (
          <p className="aktivt-forslag__hinder" id={hinderId}>
            {hinder}
          </p>
        )}
        <div className="aktivt-forslag__handlinger">
          <button
            type="button"
            className="button button--bekreft"
            {...utilgjengelig(hinder !== null ? hinderId : undefined)}
            onClick={() => {
              if (hinder === null) onEndre(godkjenn(forslagId));
            }}
          >
            <Behandlingsikon type="godkjent" />
            Godkjenn
          </button>
          <button type="button" className="button button--avvis" onClick={() => onEndre(avvis(forslagId))}>
            <Behandlingsikon type="avvist" />
            Avvis
          </button>
          {/* P05: leaves this suggestion unprocessed and goes on. Neutral, so it does not compete with the choices. */}
          <button
            type="button"
            className="button button--secondary"
            {...utilgjengelig(!harNeste ? nesteArsakId : undefined)}
            onClick={() => {
              if (harNeste) onEndre(nesteForslag(forslagId));
            }}
          >
            Neste
            <Chevron retning="hoyre" />
          </button>
        </div>
        {!harNeste && (
          <p className="aktivt-forslag__hinder aktivt-forslag__neste-arsak" id={nesteArsakId}>
            Ingen andre ubehandlede forslag.
          </p>
        )}
      </div>
    </section>
  );
}
