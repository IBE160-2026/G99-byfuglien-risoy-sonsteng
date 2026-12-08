/**
 * The fasit format and the checks made before any call to the model (Story
 * 4.4, testplan §7, beslutningsgrunnlag §4). `lesFasit` checks the shape
 * (schema, unique ids); `kontrollerFasit` checks it against the actual file
 * and text (hashes, anchors, category list, values and the manglende/akseptert
 * rules).
 */
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { erGyldigDato } from '../../shared/dato';
import { erKategorikode } from '../../shared/kategorier';
import { sammenligningsnokkel } from '../../shared/tekst';
import { MIN_UTDRAG_TEGN } from './matching';

const HASH_MONSTER = /^[0-9a-f]{64}$/;

/** SHA-256 of the file bytes, lower-case hex. */
export function sha256(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/** SHA-256 of sammenligningsnokkel(tekst) (AD-11); same formula as the demo adapter's demoHash. */
export function teksthash(tekst: string): string {
  return createHash('sha256').update(sammenligningsnokkel(tekst), 'utf8').digest('hex');
}

const FasitStatus = z.enum(['ok', 'usikker', 'manglende']);
const FasitDatotype = z.enum(['fullstendig', 'uten-aar', 'uke', 'ingen']);

const FasitFeltSchema = z.strictObject({
  verdi: z.string(),
  status: FasitStatus,
  akseptert: z.array(z.string()),
});
export type FasitFelt = z.infer<typeof FasitFeltSchema>;

const FasitDatoSchema = z.strictObject({
  verdi: z.string(),
  status: FasitStatus,
  datotype: FasitDatotype,
  akseptert: z.array(z.string()),
});
export type FasitDato = z.infer<typeof FasitDatoSchema>;

const FasitAktivitetSchema = z.strictObject({
  id: z.string().min(1),
  tittel: FasitFeltSchema,
  ansvarsomrade: FasitFeltSchema,
  startdato: FasitDatoSchema,
  sluttdato: FasitDatoSchema,
  kategori: FasitFeltSchema,
  frist: z.boolean(),
  kildeankre: z.array(z.string()),
  kommentar: z.string().optional(),
});
export type FasitAktivitet = z.infer<typeof FasitAktivitetSchema>;

const FasitSchema = z.strictObject({
  formatversjon: z.literal(1),
  dokument: z.strictObject({
    fil: z.string(),
    filhash: z.string().regex(HASH_MONSTER),
    teksthash: z.string().regex(HASH_MONSTER),
    beskrivelse: z.string(),
  }),
  laget_av: z.string(),
  dato: z.string(),
  aktiviteter: z.array(FasitAktivitetSchema).min(1),
  ikke_aktiviteter: z.array(z.string()).optional(),
});
export type Fasit = z.infer<typeof FasitSchema>;

export type LesFasitResultat = { fasit: Fasit } | { feil: string[] };

function hent(rå: unknown, path: readonly PropertyKey[]): unknown {
  let verdi: unknown = rå;
  for (const del of path) {
    if (typeof verdi !== 'object' || verdi === null) return undefined;
    verdi = (verdi as Record<PropertyKey, unknown>)[del];
  }
  return verdi;
}

function aktivitetId(rå: unknown, indeks: number): string {
  const id = hent(rå, ['aktiviteter', indeks, 'id']);
  return typeof id === 'string' && id !== '' ? id : `#${indeks}`;
}

/** Builds a Norwegian message for one zod issue, naming the file, activity and field where possible. */
function formaterIssue(issue: z.core.$ZodIssue, rå: unknown, filnavn: string): string {
  const path = issue.path;
  if (path[0] === 'aktiviteter' && typeof path[1] === 'number') {
    const id = aktivitetId(rå, path[1]);
    const felt = typeof path[2] === 'string' ? path[2] : undefined;
    const verdi = hent(rå, path);
    const feltDel = felt === undefined ? '' : `, felt «${felt}»`;
    // An object or array has no readable value; the issue's own text says what is wrong with it.
    const verdiDel = verdi === undefined || (typeof verdi === 'object' && verdi !== null) ? '' : ` ugyldig verdi «${String(verdi)}»`;
    return `${filnavn}: aktivitet «${id}»${feltDel}:${verdiDel} (${issue.message}).`;
  }
  if (path.length === 1 && path[0] === 'aktiviteter') {
    return `${filnavn}: fasiten må ha minst én aktivitet.`;
  }
  const stiTekst = path.length > 0 ? path.join('.') : '(rot)';
  return `${filnavn}: ${stiTekst}: ${issue.message}.`;
}

function erObjekt(verdi: unknown): verdi is Record<string, unknown> {
  return typeof verdi === 'object' && verdi !== null && !Array.isArray(verdi);
}

/**
 * The approved fasit v0.3 files are kept as they are (Lars Tellef Risøy, 2026-12-07), so their
 * layout is mapped in memory: only field names and the file path move, and a missing date written
 * as null is read as ''. Files without metadata.fasitversjon are returned untouched. Anything
 * unexpected is left for the schema to report.
 */
function fraV03(rå: unknown): unknown {
  if (typeof hent(rå, ['metadata', 'fasitversjon']) !== 'string') return rå;
  const kopi = structuredClone(rå) as Record<string, unknown>;
  const filhash = hent(kopi, ['metadata', 'fil_sha256']);
  delete kopi.metadata;
  if (erObjekt(kopi.dokument)) {
    const { sha256: tekst, fil, ...resten } = kopi.dokument;
    kopi.dokument = {
      ...resten,
      fil: typeof fil === 'string' && !fil.includes('/') ? `testdata/${fil}` : fil,
      filhash: resten.filhash ?? filhash,
      teksthash: resten.teksthash ?? tekst,
    };
  }
  for (const aktivitet of Array.isArray(kopi.aktiviteter) ? kopi.aktiviteter : []) {
    for (const felt of ['startdato', 'sluttdato']) {
      const dato = hent(aktivitet, [felt]);
      if (erObjekt(dato) && dato.verdi === null) dato.verdi = '';
    }
  }
  return kopi;
}

/** Shape check: schema, unique activity ids. Does not look at the file or document text. */
export function lesFasit(innhold: unknown, filnavn: string): LesFasitResultat {
  const rå = fraV03(innhold);
  const resultat = FasitSchema.safeParse(rå, { error: z.locales.no().localeError });
  if (!resultat.success) {
    return { feil: resultat.error.issues.map((issue) => formaterIssue(issue, rå, filnavn)) };
  }
  const fasit = resultat.data;
  const antallPerId = new Map<string, number>();
  for (const aktivitet of fasit.aktiviteter) {
    antallPerId.set(aktivitet.id, (antallPerId.get(aktivitet.id) ?? 0) + 1);
  }
  const feil: string[] = [];
  for (const [id, antall] of antallPerId) {
    if (antall > 1) feil.push(`${filnavn}: aktivitets-id «${id}» er brukt ${antall} ganger.`);
  }
  if (feil.length > 0) return { feil };
  return { fasit };
}

interface FeltLikt {
  readonly verdi: string;
  readonly status: FasitFelt['status'];
  readonly akseptert: readonly string[];
}

/** Checks against the actual file and document text: hashes, anchors, category list, manglende/akseptert rules. */
export function kontrollerFasit(
  fasit: Fasit,
  { filnavn, filbytes, tekst }: { filnavn: string; filbytes: Uint8Array; tekst: string },
): string[] {
  const feil: string[] = [];

  if (sha256(filbytes) !== fasit.dokument.filhash) {
    feil.push(`${filnavn}: filen er endret siden fasiten ble laget (filhash stemmer ikke med dokument.filhash).`);
  } else if (teksthash(tekst) !== fasit.dokument.teksthash) {
    feil.push(
      `${filnavn}: tekstuttrekket er endret siden fasiten ble laget (teksthash stemmer ikke med dokument.teksthash); kontroller tekstuttrekkeren.`,
    );
  }

  const dokumentnokkel = sammenligningsnokkel(tekst);
  const alleAnkre: { id: string; anker: string; nokkel: string }[] = [];

  const feltsjekk = (id: string, feltnavn: string, felt: FeltLikt, erKategori: boolean, erDato: boolean): void => {
    if (felt.status === 'manglende') {
      if (felt.verdi !== '' || felt.akseptert.length > 0) {
        feil.push(`${filnavn}: aktivitet «${id}», felt «${feltnavn}»: status «manglende» kan ikke ha verdi eller akseptert verdi.`);
      }
    } else {
      if (erKategori && !erKategorikode(felt.verdi)) {
        feil.push(`${filnavn}: aktivitet «${id}», felt «${feltnavn}»: «${felt.verdi}» er ikke en kategori i listen.`);
      }
      if (erDato && !erGyldigDato(felt.verdi)) {
        feil.push(`${filnavn}: aktivitet «${id}», felt «${feltnavn}»: «${felt.verdi}» er ikke en gyldig kalenderdato.`);
      }
      if (!erKategori && !erDato && sammenligningsnokkel(felt.verdi) === '') {
        feil.push(`${filnavn}: aktivitet «${id}», felt «${feltnavn}»: mangler verdi; bruk status «manglende» når dokumentet ikke har den.`);
      }
    }
    for (const akseptert of felt.akseptert) {
      if (sammenligningsnokkel(akseptert) === '') {
        feil.push(`${filnavn}: aktivitet «${id}», felt «${feltnavn}», akseptert: tom streng er ikke tillatt.`);
      } else if (erDato && !erGyldigDato(akseptert)) {
        feil.push(`${filnavn}: aktivitet «${id}», felt «${feltnavn}», akseptert: «${akseptert}» er ikke en gyldig kalenderdato.`);
      } else if (erKategori && !erKategorikode(akseptert)) {
        feil.push(`${filnavn}: aktivitet «${id}», felt «${feltnavn}», akseptert: «${akseptert}» er ikke en kategori i listen.`);
      }
    }
  };

  for (const a of fasit.aktiviteter) {
    feltsjekk(a.id, 'tittel', a.tittel, false, false);
    feltsjekk(a.id, 'ansvarsomrade', a.ansvarsomrade, false, false);
    feltsjekk(a.id, 'startdato', a.startdato, false, true);
    feltsjekk(a.id, 'sluttdato', a.sluttdato, false, true);
    feltsjekk(a.id, 'kategori', a.kategori, true, false);

    const effektiveAnkre = a.kildeankre.filter((anker) => sammenligningsnokkel(anker) !== '');
    if (effektiveAnkre.length === 0) {
      feil.push(`${filnavn}: aktivitet «${a.id}», felt «kildeankre»: må ha minst ett anker.`);
    }
    for (const anker of effektiveAnkre) {
      const nokkel = sammenligningsnokkel(anker);
      // Same minimum as for excerpts: a shorter anchor would match unrelated excerpts that contain it.
      if ([...nokkel].length < MIN_UTDRAG_TEGN) {
        feil.push(`${filnavn}: anker for aktivitet «${a.id}» er for kort (under ${MIN_UTDRAG_TEGN} tegn): «${anker}».`);
      }
      if (!dokumentnokkel.includes(nokkel)) {
        feil.push(`${filnavn}: anker for aktivitet «${a.id}» finnes ikke ordrett i teksten: «${anker}».`);
      }
      alleAnkre.push({ id: a.id, anker, nokkel });
    }
  }

  for (let i = 0; i < alleAnkre.length; i++) {
    for (let j = i + 1; j < alleAnkre.length; j++) {
      const x = alleAnkre[i]!;
      const y = alleAnkre[j]!;
      if (x.id === y.id) continue;
      if (x.nokkel.includes(y.nokkel) || y.nokkel.includes(x.nokkel)) {
        feil.push(
          `${filnavn}: kildeankre for aktivitet «${x.id}» og «${y.id}» overlapper og er ikke entydige: «${x.anker}» og «${y.anker}».`,
        );
      }
    }
  }

  return feil;
}
