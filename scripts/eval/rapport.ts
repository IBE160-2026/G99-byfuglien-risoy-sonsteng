/**
 * The report of one eval run (Story 4.4): Markdown for people and JSON for
 * machines. The report never holds the API key (nothing here takes it in),
 * never overwrites an earlier report, and holds the processed suggestions of
 * every run so a run can be scored again against a new fasit by hand.
 */
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Aktivitetsforslag } from '../../shared/api';
import { type Feltvurdering, KODER, OBLIGATORISKE_FELT } from './feltvurdering';
import { MIN_ORD_TEGN, MIN_UTDRAG_TEGN } from './matching';
import { kostnad, summerBruk, tallForKvalitet, tregeste, variasjon, variasjonPerTall, type Priser, type Spenn } from './statistikk';
import type { DokumentResultat, FeiletKjoring, Kjoring, VellykketKjoring } from './typer';

export interface RapportMeta {
  modell: string;
  effort: string;
  maxTokens: number;
  instruksjonsversjon: string;
  /** ISO 8601 in UTC. */
  tidspunkt: string;
  runs: number;
  fristMs: number;
  /** From lesCommit(). */
  commit: string;
  priser?: Priser;
}

export interface RapportJson {
  versjon: 1;
  meta: RapportMeta & { terskler: { minUtdragTegn: number; minOrdTegn: number } };
  dokumenter: {
    filnavn: string;
    dokumentFil: string;
    fasitSha256: string;
    fasitDato: string;
    kjoringer: Kjoring[];
  }[];
}

const tall = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const sek = (ms: number) => `${(ms / 1000).toFixed(1).replace('.', ',')} s`;
const prosent = (andel: number) => `${Math.round(andel * 100)} %`;
const penger = (n: number) => n.toFixed(4).replace('.', ',');
/** Keeps model and fasit text on one line and inside its table cell. */
const celle = (tekst: string) => tekst.replace(/\|/g, '\\|').replace(/\s*[\r\n]+\s*/g, ' ');
const rad = (...celler: string[]) => `| ${celler.map(celle).join(' | ')} |`;
const tabell = (hode: string[], rader: string[][]) => [rad(...hode), rad(...hode.map(() => '---')), ...rader.map((r) => rad(...r))].join('\n');
const spenn = (s: Spenn | undefined) => (s === undefined ? '–' : s.min === s.max ? String(s.min) : `${s.min}–${s.max}`);

const vellykkede = (d: DokumentResultat) => d.kjoringer.filter((k): k is VellykketKjoring => k.utfall === 'vellykket');
const feilede = (d: DokumentResultat) => d.kjoringer.filter((k): k is FeiletKjoring => k.utfall === 'feilet');

export const TALLRADER: readonly [string, string][] = [
  ['Falsk sikkerhet i hovedtreff', 'falskSikkerhet.hovedtreff'],
  ['Falsk sikkerhet i duplikater', 'falskSikkerhet.duplikater'],
  ['Felt presentert som ok i feilaktige forslag', 'falskSikkerhet.feilaktige'],
  ['Aktiviteter i fasit', 'antallFasit'],
  ['Funnet', 'funnet'],
  ['Ikke funnet', 'ikkeFunnet'],
  ['Uavklart (bare tvetydige kandidater)', 'uavklart'],
  ['Feilaktige forslag', 'feilaktige'],
  ['Tvetydige forslag', 'tvetydige'],
  ['Duplikater', 'duplikater'],
  ['Startdato riktig, alle funnet', 'datoer.alle.startdatoRiktig'],
  ['Sluttdato riktig, alle funnet', 'datoer.alle.sluttdatoRiktig'],
  ['Frister i fasit', 'iFasit.frister'],
  ['Funnet frister (antall)', 'datoer.frister.antall'],
  ['Startdato riktig, frister', 'datoer.frister.startdatoRiktig'],
  ['Sluttdato riktig, frister', 'datoer.frister.sluttdatoRiktig'],
  ['Aktiviteter med ufullstendig dato i fasit', 'iFasit.ufullstendige'],
  ['Funnet med ufullstendig dato (antall)', 'datoer.ufullstendige.antall'],
  ['Startdato riktig, ufullstendige datoer', 'datoer.ufullstendige.startdatoRiktig'],
  ['Sluttdato riktig, ufullstendige datoer', 'datoer.ufullstendige.sluttdatoRiktig'],
  ['Kategori riktig', 'kategori.riktig'],
  ['«Annet» i fasit, blant funnet', 'kategori.annetIFasit'],
  ['«Annet» i hovedtreff', 'kategori.annetIForslag'],
  ['«Annet» satt feil i hovedtreff', 'kategori.annetFeilIForslag'],
  ['«Annet» i fasit, men ikke i hovedtreffet', 'kategori.annetMistet'],
  ['Forslag med manglende ansvarsområde', 'ansvarsomradeManglende.antall'],
  ['Forslag i alt', 'ansvarsomradeManglende.avForslag'],
  ['Kildeutdrag verifisert', 'kildeutdrag.verifisert'],
  ['Kildeutdrag ikke verifisert', 'kildeutdrag.ikkeVerifisert'],
  ['Nødvendige feltendringer, samlet', 'kontrollarbeid.nodvendigeFeltendringer'],
  ['Felt med særskilt kontrollbehov (usikker, men riktig)', 'kontrollarbeid.sarskiltKontrollbehov'],
  ['Funnet forslag med ikke-verifisert eller manglende utdrag', 'kontrollarbeid.utdragTilKontroll'],
];

const KODEFORKLARING: Record<(typeof KODER)[number], string> = {
  R: 'riktig verdi, riktig status',
  'R-m': 'riktig markering (manglende eller usikker der fasiten sier det)',
  FS: 'falsk sikkerhet: feil verdi eller verdi i et felt fasiten sier mangler, presentert som ok',
  FU: 'feil verdi, men presentert som usikker',
  FM: 'verdi mistet: presentert som manglende, men fasiten har verdi',
  FG: 'presentert som ugyldig; er verdien lik fasiten, kan feilen stå i fasiten eller i kilden',
  OS: 'riktig verdi, men for sikker status',
  OU: 'riktig verdi, men unødig usikker',
  Tekstavvik: 'tittel eller ansvarsområde med annen ordlyd; vurderes manuelt, telles ikke som feil',
};

function tidOgTokens(kjoringer: readonly Kjoring[], meta: RapportMeta) {
  const bruk = kjoringer.flatMap((k) => k.bruk);
  const sum = summerBruk(bruk);
  return {
    sum,
    tregeste: tregeste(kjoringer.map((k) => k.tidMs), meta.fristMs),
    kostnad: kostnad(sum, meta.priser),
  };
}

/** A run with no reported usage (timeout, lost connection) has an unknown count, not zero. */
const tokenPar = (k: Kjoring) => {
  if (k.bruk.length === 0) return 'ukjent';
  const s = summerBruk(k.bruk);
  return `${tall(s.innTokens)} / ${tall(s.utTokens)}`;
};

/** Lowest and highest value per analysis; «ukjent» when no analysis has the number. */
function ytterpunkter(verdier: readonly number[], vis: (n: number) => string): string {
  const s = variasjon(verdier);
  if (s === undefined) return 'ukjent';
  return vis(s.min) === vis(s.max) ? vis(s.min) : `${vis(s.min)}–${vis(s.max)}`;
}

function tidOgTokensMarkdown(kjoringer: readonly Kjoring[], meta: RapportMeta): string {
  if (kjoringer.length === 0) return '';
  const t = tidOgTokens(kjoringer, meta);
  const ukjente = kjoringer.filter((k) => k.bruk.length === 0).length;
  const mangler = ukjente === 0 ? '' : ` (ukjent bruk i ${ukjente} ${ukjente === 1 ? 'analyse' : 'analyser'}, som ikke er med)`;
  const alleUkjente = ukjente === kjoringer.length;
  const kjente = kjoringer.filter((k) => k.bruk.length > 0).map((k) => summerBruk(k.bruk));
  const ytterkostnad = meta.priser ? `, kostnad ${ytterpunkter(kjente.map((b) => kostnad(b, meta.priser)!), penger)}` : '';
  const linjer = [
    `- Tid per analyse: ${kjoringer.map((k) => sek(k.tidMs)).join(', ')}`,
    `- Tregeste analyse: ${t.tregeste ? `${sek(t.tregeste.tregesteMs)} (${prosent(t.tregeste.andel)} av fristen på ${sek(meta.fristMs).replace(',0', '')})` : '–'}`,
    `- Tokens per analyse (inn / ut): ${kjoringer.map(tokenPar).join(', ')}`,
    `- Laveste–høyeste per analyse: tid ${ytterpunkter(kjoringer.map((k) => k.tidMs), sek)}, tokens inn ${ytterpunkter(kjente.map((b) => b.innTokens), tall)}, tokens ut ${ytterpunkter(kjente.map((b) => b.utTokens), tall)}${ytterkostnad}`,
    alleUkjente ? `- Samlet: ukjent${mangler}` : `- Samlet: ${tall(t.sum.innTokens)} inn, ${tall(t.sum.utTokens)} ut, ${t.sum.kall} kall${mangler}`,
    `- Kall som ikke endte normalt (stoppårsak annet enn end_turn, for eksempel kuttet av max_tokens): ${alleUkjente ? 'ukjent' : t.sum.avkuttet}`,
  ];
  if (meta.priser) {
    const perAnalyse = kjoringer.map((k) => (k.bruk.length === 0 ? 'ukjent' : penger(kostnad(summerBruk(k.bruk), meta.priser)!)));
    linjer.push(
      `- Kostnad per analyse: ${perAnalyse.join(', ')} (i prisenes valuta, ${meta.priser.inn} inn og ${meta.priser.ut} ut per million tokens)`,
      `- Kostnad samlet: ${alleUkjente ? 'ukjent' : penger(t.kostnad!)}${mangler}`,
    );
  }
  return linjer.join('\n');
}

function forslagTittel(forslag: readonly Aktivitetsforslag[], id: number): string {
  return forslag.find((f) => f.id === id)?.tittel.verdi || '(uten tittel)';
}

/** «tittel» (start til slutt): what is needed to judge a suggestion without a match by hand. */
function kortForslag(forslag: readonly Aktivitetsforslag[], id: number): string {
  const f = forslag.find((x) => x.id === id);
  return `«${forslagTittel(forslag, id)}» (${f?.startdato.verdi || 'uten startdato'} til ${f?.sluttdato.verdi || 'uten sluttdato'})`;
}

/**
 * One field side by side: the value alone when it equals the fasit, otherwise
 * both, always with the code. The presented status is added where the code does
 * not say it.
 */
function feltCelle(v: Feltvurdering): string {
  const fasit = v.fasit || '(tom)';
  const forslag = v.forslag || '(tom)';
  const merke = [
    v.kode,
    ...(v.kode === 'R-m' || v.kode === 'Tekstavvik' ? [v.presentert] : []),
    ...(v.muligFasitfeil ? ['mulig feil i fasit eller kilde'] : []),
  ].join(', ');
  return fasit === forslag ? `${forslag} (${merke})` : `fasit ${fasit}, forslag ${forslag} (${merke})`;
}

const KOLONNER = ['Tittel', 'Ansvarsområde', 'Startdato', 'Sluttdato', 'Kategori'];
const verdiOgStatus = (f: { verdi: string; status: string }) => `${f.verdi || '(tom)'} (${f.status})`;
const sitater = (tekster: string[]) => tekster.join('; ') || 'ingen';

/** Ambiguous and wrong suggestions with everything needed to judge them by hand. */
function manuellTabell(d: DokumentResultat, k: VellykketKjoring): string | undefined {
  const forslagRad = (id: number, merke: string) => {
    const f = k.forslag.find((x) => x.id === id)!;
    return [
      `forslag ${id} (${merke})`,
      ...OBLIGATORISKE_FELT.map((felt) => verdiOgStatus(f[felt])),
      sitater(f.kildeutdrag.map((u) => `«${u.tekst}»${u.status === 'verifisert' ? '' : ' (ikke verifisert)'}`)),
    ];
  };
  const kandidatRad = (id: string) => {
    const a = d.fasit.aktiviteter.find((x) => x.id === id)!;
    return [`kandidat ${id} (fasit)`, ...OBLIGATORISKE_FELT.map((felt) => verdiOgStatus(a[felt])), sitater(a.kildeankre.map((t) => `«${t}»`))];
  };
  const rader = [
    ...k.matching.tvetydige.flatMap((t) => [forslagRad(t.forslag, 'tvetydig'), ...t.kandidater.map(kandidatRad)]),
    ...k.matching.feilaktige.map((id) => forslagRad(id, 'feilaktig')),
  ];
  return rader.length > 0 ? tabell(['Til manuell vurdering', ...KOLONNER, 'Kildeutdrag eller anker'], rader) : undefined;
}

function kjoringMarkdown(d: DokumentResultat, k: VellykketKjoring): string {
  const tittelFor = (id: string) => d.fasit.aktiviteter.find((a) => a.id === id)?.tittel.verdi ?? '';
  const linjer: string[] = [`#### Kjøring ${k.nr}`];
  const rader = k.kvalitet.vurderinger.map((v) => [
    `${v.aktivitetId} ${tittelFor(v.aktivitetId)}`,
    `${v.rolle} (forslag ${v.forslag})`,
    ...OBLIGATORISKE_FELT.map((felt) => feltCelle(v.vurdering.felter[felt])),
    String(v.vurdering.nodvendigeFeltendringer),
  ]);
  linjer.push(
    rader.length > 0
      ? tabell(['Aktivitet', 'Rolle', ...KOLONNER, 'Nødvendige endringer'], rader)
      : 'Ingen aktiviteter ble funnet i denne kjøringen.',
  );
  const m = k.matching;
  const avsnitt = (tekst: string) => linjer.push(celle(tekst));
  if (m.ikkeFunnet.length > 0) avsnitt(`Ikke funnet: ${m.ikkeFunnet.map((id) => `${id} (${tittelFor(id)})`).join('; ')}.`);
  if (m.uavklart.length > 0) {
    avsnitt(`Uavklart: ${m.uavklart.map((u) => `${u.aktivitetId} (${tittelFor(u.aktivitetId)}) med forslag ${u.forslag.join(', ')}`).join('; ')}.`);
  }
  if (m.tvetydige.length > 0) {
    avsnitt(
      `Tvetydige forslag: ${m.tvetydige.map((t) => `forslag ${t.forslag} ${kortForslag(k.forslag, t.forslag)} kan være ${t.kandidater.map((id) => `${id} (${tittelFor(id)})`).join(' eller ')}`).join('; ')}.`,
    );
  }
  if (m.feilaktige.length > 0) {
    avsnitt(`Feilaktige forslag (ingen aktivitet i fasiten): ${m.feilaktige.map((id) => `${id} ${kortForslag(k.forslag, id)}`).join('; ')}.`);
  }
  const manuell = manuellTabell(d, k);
  if (manuell !== undefined) linjer.push(manuell);
  return linjer.join('\n\n');
}

const MATCHING_MARKDOWN = [
  '## Slik er forslagene matchet',
  [
    `- Sammenligningen er deterministisk og uavhengig av rekkefølgen modellen ga forslagene i. Tekst sammenlignes etter sammenligningsnokkel (mellomrom og linjeskift slås sammen), aldri uskarpt.`,
    `- Et forslag peker på en aktivitet når et verifisert kildeutdrag på minst ${MIN_UTDRAG_TEGN} tegn og et anker i fasiten overlapper (det ene inneholder det andre).`,
    `- Uten ankertreff: lik startdato og minst ett felles ord på minst ${MIN_ORD_TEGN} tegn i tittelen.`,
    '- Ingen kandidat gir et feilaktig forslag. To eller flere kandidater gir et tvetydig forslag, som verken er funnet eller feilaktig; en aktivitet som bare har tvetydige kandidater er uavklart.',
    '- Peker flere forslag på samme aktivitet, er hovedtreff det som kommer først i en fast rekkefølge etter innholdet, uansett hvilket som er riktigst. Resten er duplikater.',
    '- Gruppen gjør den endelige vurderingen (SM-3) for hånd.',
  ].join('\n'),
].join('\n\n');

function dokumentMarkdown(d: DokumentResultat, meta: RapportMeta): string {
  const ok = vellykkede(d);
  const del: string[] = [
    `## Dokument: ${d.filnavn}`,
    `Dokument: ${d.fasit.dokument.fil}. Fasit laget av ${d.fasit.laget_av}, ${d.fasit.dato}; fasitens SHA-256: ${d.fasitSha256}.`,
    '### Kjøringer',
    d.kjoringer
      .map((k) => {
        const sum = summerBruk(k.bruk);
        const bruk = k.bruk.length === 0 ? 'tokenbruk ukjent' : `${tall(sum.innTokens)} inn, ${tall(sum.utTokens)} ut`;
        if (k.utfall === 'vellykket') return `- Kjøring ${k.nr}: vellykket, ${sek(k.tidMs)}, ${bruk}`;
        const kjent = k.bruk.length === 0 ? '' : ' der det er kjent';
        return `- Kjøring ${k.nr}: feilet (${k.kode}) etter ${sek(k.tidMs)}, ${bruk}${kjent}. Telles ikke i kvalitetstallene.`;
      })
      .join('\n'),
    `### Kvalitet: ${ok.length} av ${d.kjoringer.length} kjøringer vellykket`,
  ];
  if (ok.length === 0) {
    del.push('Ingen vellykkede kjøringer, så ingen kvalitetstall.');
  } else {
    const perKjoring = ok.map((k) => tallForKvalitet(k.kvalitet));
    const v = variasjonPerTall(ok.map((k) => k.kvalitet));
    const numre = `kjøring ${ok.map((k) => k.nr).join(', ')}`;
    const andeler = ok.map((k) => {
      const { antall, avForslag } = k.kvalitet.ansvarsomradeManglende;
      return avForslag === 0 ? '0 av 0' : `${antall} av ${avForslag} (${prosent(antall / avForslag)})`;
    });
    const prosentSpenn = variasjon(
      ok.flatMap((k) => {
        const { antall, avForslag } = k.kvalitet.ansvarsomradeManglende;
        return avForslag === 0 ? [] : [Math.round((antall / avForslag) * 100)];
      }),
    );
    const hoystEn = ok.map((k) => k.kvalitet.kontrollarbeid.nodvendigeFeltendringerPerForslag.filter((n) => n <= 1).length);
    const koderPerKjoring = (rolle: 'hovedtreff' | 'duplikater', kode: (typeof KODER)[number]) => ok.map((k) => k.kvalitet.koder[rolle][kode]);
    del.push(
      tabell(
        ['Tall', `K${numre.slice(1)}`, 'Laveste–høyeste'],
        [
          ...TALLRADER.map(([navn, nokkel]) => [navn, perKjoring.map((t) => t[nokkel] ?? 0).join(', '), spenn(v[nokkel])]),
          ['Andel forslag med manglende ansvarsområde', andeler.join(', '), prosentSpenn === undefined ? '–' : `${spenn(prosentSpenn)} %`],
          [
            'Funnet forslag med høyst én nødvendig feltendring',
            ok.map((k, i) => `${hoystEn[i]} av ${k.kvalitet.kontrollarbeid.funnetForslag}`).join(', '),
            spenn(variasjon(hoystEn)),
          ],
        ],
      ),
      '#### Feltkoder',
      tabell(
        ['Kode', 'Forklaring', `Hovedtreff, ${numre}`, 'Laveste–høyeste', `Duplikater, ${numre}`, 'Laveste–høyeste'],
        KODER.map((kode) => [
          kode,
          KODEFORKLARING[kode],
          koderPerKjoring('hovedtreff', kode).join(', '),
          spenn(variasjon(koderPerKjoring('hovedtreff', kode))),
          koderPerKjoring('duplikater', kode).join(', '),
          spenn(variasjon(koderPerKjoring('duplikater', kode))),
        ]),
      ),
      '### Forslag og fasit side om side',
      ...ok.map((k) => kjoringMarkdown(d, k)),
    );
  }
  del.push('### Tid og tokens', tidOgTokensMarkdown(d.kjoringer, meta));
  return del.join('\n\n');
}

function falskSikkerhetMarkdown(dokumenter: readonly DokumentResultat[]): string {
  const rader = dokumenter.map((d) => {
    const ok = vellykkede(d);
    const per = (valg: 'hovedtreff' | 'duplikater' | 'feilaktige') => spenn(variasjon(ok.map((k) => k.kvalitet.falskSikkerhet[valg])));
    return [d.filnavn, `${ok.length} av ${d.kjoringer.length}`, per('hovedtreff'), per('duplikater'), per('feilaktige')];
  });
  return [
    '## Falsk sikkerhet',
    'Felt som er feil, men presentert som sikre (FS). Dette er det farligste tallet: brukeren kontrollerer det ikke. Laveste–høyeste over de vellykkede kjøringene.',
    tabell(['Dokument', 'Vellykkede kjøringer', 'FS i hovedtreff', 'FS i duplikater', 'Felt presentert som ok i feilaktige forslag'], rader),
  ].join('\n\n');
}

export function lagRapport(meta: RapportMeta, dokumenter: readonly DokumentResultat[]): { markdown: string; json: RapportJson } {
  const alle = dokumenter.flatMap((d) => d.kjoringer);
  const samlet = tidOgTokens(alle, meta);
  const markdown = [
    `# Evalueringsrapport: ${meta.modell}`,
    'Rapporten gir tall og velger ingen modell, gir ingen poengsum og rangerer ikke. Modellvalget er en gruppebeslutning.',
    '## Oppsett',
    tabell(
      ['Egenskap', 'Verdi'],
      [
        ['Modell', meta.modell],
        ['effort', meta.effort],
        ['max_tokens', tall(meta.maxTokens)],
        ['Instruksjonsversjon', meta.instruksjonsversjon],
        ['Tidspunkt (UTC)', meta.tidspunkt],
        ['Kjøringer', `${meta.runs} kjøringer per dokument`],
        ['Frist per analyse', sek(meta.fristMs)],
        ['Commit', meta.commit],
      ],
    ),
    tabell(
      ['Fasitfil', 'Dokument', 'Fasitens SHA-256', 'Fasit laget'],
      dokumenter.map((d) => [d.filnavn, d.fasit.dokument.fil, d.fasitSha256, d.fasit.dato]),
    ),
    falskSikkerhetMarkdown(dokumenter),
    ...dokumenter.map((d) => dokumentMarkdown(d, meta)),
    MATCHING_MARKDOWN,
    '## Samlet for alle dokumenter',
    tidOgTokensMarkdown(alle, meta),
    ...(meta.priser ? [] : ['Kostnad er ikke beregnet: oppgi --pris-inn og --pris-ut (pris per million tokens) for å få den med. Priser er ikke lagt inn i koden.']),
  ].join('\n\n') + '\n';

  const json: RapportJson = {
    versjon: 1,
    meta: { ...meta, terskler: { minUtdragTegn: MIN_UTDRAG_TEGN, minOrdTegn: MIN_ORD_TEGN } },
    dokumenter: dokumenter.map((d) => ({
      filnavn: d.filnavn,
      dokumentFil: d.fasit.dokument.fil,
      fasitSha256: d.fasitSha256,
      fasitDato: d.fasit.dato,
      kjoringer: d.kjoringer,
    })),
  };
  return { markdown, json };
}

/** `2026-12-06T14-30-12Z_<model>`: sorts by time, and has no character that is invalid in a file name. */
export function rapportFilnavn(modell: string, tidspunkt: string): string {
  const tid = `${tidspunkt.slice(0, 19).replace(/:/g, '-')}Z`;
  const navn = modell.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return `${tid}_${navn || 'modell'}`;
}

/** Writes both files and never overwrites: an existing name gets «-2», «-3» and so on. */
export async function skrivRapport(
  mappe: string,
  basisnavn: string,
  markdown: string,
  json: RapportJson,
): Promise<{ markdown: string; json: string }> {
  await mkdir(mappe, { recursive: true });
  for (let n = 1; ; n++) {
    const navn = n === 1 ? basisnavn : `${basisnavn}-${n}`;
    const md = path.join(mappe, `${navn}.md`);
    const js = path.join(mappe, `${navn}.json`);
    try {
      await writeFile(md, markdown, { flag: 'wx' });
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'EEXIST') continue;
      throw err;
    }
    try {
      await writeFile(js, `${JSON.stringify(json, null, 2)}\n`, { flag: 'wx' });
    } catch (err) {
      await unlink(md);
      if ((err as NodeJS.ErrnoException).code === 'EEXIST') continue;
      throw err;
    }
    return { markdown: md, json: js };
  }
}
