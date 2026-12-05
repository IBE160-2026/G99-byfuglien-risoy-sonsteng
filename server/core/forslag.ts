/**
 * Turns an untrusted answer from an AnalysisProvider into Aktivitetsforslag
 * (AD-8, AD-16, FR-17, FR-28): structure check → field status with valider()
 * → verification of each source excerpt against the same cleaned text.
 * Deterministic and pure apart from the provider call; knows only the port.
 */
import type { Aktivitetsforslag, Forslagsfelt, Kildeutdrag } from '../../shared/api';
import type { Feilkode } from '../../shared/feilkoder';
import { type KiStatus, type RaattFelt, type RaattForslag, RaattSvar } from '../../shared/raaskjema';
import { rensTekst, sammenligningsnokkel } from '../../shared/tekst';
import { type AktivitetFelter, type Feltfeil, valider } from '../../shared/valider';
import type { AnalysisProvider } from './ports';

/** The answer failed the structure check (FR-20); translated to ANALYSIS_FAILED. */
export class AnalysisFailedError extends Error {
  override name = 'AnalysisFailedError';
  readonly code: Feilkode = 'ANALYSIS_FAILED';

  constructor(options?: { cause?: unknown }) {
    super('Svaret fra analysen har ugyldig struktur.', options);
  }
}

/**
 * Checks structure and types against RaattSvar. Throws AnalysisFailedError
 * for anything else (not a list, missing field, wrong type, unknown AI
 * status). A valid empty list is a successful result (FR-19).
 */
export function strukturkontroll(svar: unknown): RaattSvar {
  const resultat = RaattSvar.safeParse(svar);
  if (!resultat.success) throw new AnalysisFailedError({ cause: resultat.error });
  return resultat.data;
}

/**
 * Status for one field: a status from valider() wins over the AI status, and
 * «manglende» always has an empty value. Otherwise the AI status (ok/usikker)
 * is kept.
 */
function lagFelt(verdi: string, kiStatus: KiStatus, feil: Feltfeil | undefined): Forslagsfelt {
  const status = feil?.status ?? kiStatus;
  return { verdi: status === 'manglende' ? '' : verdi, status };
}

/** The AI value, or empty when the AI said the field is missing. */
function kiVerdi(felt: RaattFelt): string {
  return felt.status === 'manglende' ? '' : felt.verdi;
}

/**
 * FR-28: each excerpt is «verifisert» when its comparison key is a substring
 * of the comparison key of the document text, otherwise «ikke verifisert».
 * Excerpts that are empty after cleaning are discarded (an empty key would
 * match any text). Plain string comparison only, no model or semantics.
 */
export function verifiserKildeutdrag(utdrag: readonly string[], dokumenttekst: string): Kildeutdrag[] {
  const dokumentnokkel = sammenligningsnokkel(dokumenttekst);
  const resultat: Kildeutdrag[] = [];
  for (const tekst of utdrag) {
    const nokkel = sammenligningsnokkel(tekst);
    if (nokkel === '') continue;
    resultat.push({
      tekst: rensTekst(tekst),
      status: dokumentnokkel.includes(nokkel) ? 'verifisert' : 'ikke verifisert',
    });
  }
  return resultat;
}

/**
 * FR-17: one structurally valid raw suggestion → Aktivitetsforslag, with the
 * same rules as manual activities (valider() from shared/). Notes are cleaned
 * with rensTekst and never shortened; other values are kept as given.
 */
export function behandleForslag(raatt: RaattForslag, id: number, dokumenttekst: string): Aktivitetsforslag {
  const felter: AktivitetFelter = {
    tittel: kiVerdi(raatt.tittel),
    ansvarsomrade: kiVerdi(raatt.ansvarsomrade),
    startdato: kiVerdi(raatt.startdato),
    sluttdato: kiVerdi(raatt.sluttdato),
    kategori: kiVerdi(raatt.kategori),
    merknader: rensTekst(raatt.merknader ?? ''),
  };
  const { feltstatus } = valider(felter);

  return {
    id,
    tittel: lagFelt(felter.tittel, raatt.tittel.status, feltstatus.tittel),
    ansvarsomrade: lagFelt(felter.ansvarsomrade, raatt.ansvarsomrade.status, feltstatus.ansvarsomrade),
    startdato: lagFelt(felter.startdato, raatt.startdato.status, feltstatus.startdato),
    sluttdato: lagFelt(felter.sluttdato, raatt.sluttdato.status, feltstatus.sluttdato),
    kategori: lagFelt(felter.kategori, raatt.kategori.status, feltstatus.kategori),
    // Notes have no AI status: «ok», or «ugyldig» over the limit with the whole text kept.
    merknader: lagFelt(felter.merknader, 'ok', feltstatus.merknader),
    kildeutdrag: verifiserKildeutdrag(raatt.kildeutdrag, dokumenttekst),
  };
}

/** Structure check and processing of a whole answer; ids are 1, 2, … in answer order. */
export function behandleSvar(svar: unknown, dokumenttekst: string): Aktivitetsforslag[] {
  return strukturkontroll(svar).map((raatt, i) => behandleForslag(raatt, i + 1, dokumenttekst));
}

/**
 * The whole chain (AD-8): the cleaned text is taken once and the same text is
 * sent to the provider and used for verification. Errors from the provider
 * (unknown demo document, abort, model errors) are passed on unchanged.
 */
export async function lagAktivitetsforslag(
  rensetTekst: string,
  provider: AnalysisProvider,
  signal: AbortSignal,
): Promise<Aktivitetsforslag[]> {
  const svar = await provider.analyser(rensetTekst, signal);
  return behandleSvar(svar, rensetTekst);
}
