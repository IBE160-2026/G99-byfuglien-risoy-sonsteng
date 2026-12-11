// NFR-6: automatisk analyse av et Chromium-ytelsesspor (Performance-opptak).
// Fungerer både på spor eksportert fra DevTools («Lagre profil», JSON) og på spor tatt av
// maal-spor.mjs. Måler tiden fra inndatahendelsen til slutten av den første PRESENTERTE rammen
// som inneholder den siste visuelle oppdateringen etter inndata (testplan §3.2).
//
// Bruk: node --import tsx scripts/nfr6/analyser-spor.ts <spor.json> [<spor2.json> ...]
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const INNDATA_TYPER = ['pointerdown', 'mousedown', 'keydown', 'click'];
/** Event Timing-typer som hører til én interaksjon (kontrollmålet). */
const KONTROLL_TYPER = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'keydown', 'keyup'];
/** Stille periode (µs) uten ny prepaint som avslutter «oppdateringen». */
export const STILLE_US = 400_000;
/** Lengste tid fra «pointerdown» til «click» som regnes som samme handling. */
const KLIKK_VINDU_US = 1_000_000;
const ENDRINGSMERKE = 'nfr6-endring';
const STARTMERKE = 'nfr6-start';

export interface SporHendelse {
  name: string;
  ph: string;
  ts: number;
  id?: unknown;
  id2?: unknown;
  args?: any;
}

export type Analyse =
  | { ok: true; ms: number; metode: string; inndataType: string; hendelseTimingMs: number | null }
  | { ok: false; grunn: string };

export function lesEvents(json: unknown): SporHendelse[] {
  const data: any = typeof json === 'string' ? JSON.parse(json) : json;
  const ev = Array.isArray(data) ? data : data?.traceEvents;
  if (!Array.isArray(ev)) throw new Error('Ukjent sporformat: forventet en liste eller { traceEvents }.');
  return ev.filter((e: any) => typeof e?.ts === 'number');
}

/** Parer PipelineReporter b/e per id i rekkefølge; gir { start, slutt, tilstand }. */
export function rammer(events: SporHendelse[]) {
  const idStr = (e: SporHendelse) => JSON.stringify(e.id2 ?? e.id ?? '');
  const apne = new Map<string, SporHendelse>();
  const ut: { start: number; slutt: number; tilstand: string }[] = [];
  for (const e of [...events].filter((x) => x.name === 'PipelineReporter').sort((a, b) => a.ts - b.ts)) {
    const k = idStr(e);
    const b = apne.get(k);
    if (e.ph === 'b') apne.set(k, e);
    else if (e.ph === 'e' && b) {
      apne.delete(k);
      ut.push({ start: b.ts, slutt: e.ts, tilstand: b.args?.frame_reporter?.state ?? b.args?.data?.frame_reporter?.state ?? '' });
    }
  }
  return ut;
}

export function analyser(events: SporHendelse[]): Analyse {
  const sorter = [...events].sort((a, b) => a.ts - b.ts);
  const fra = sorter.find((e) => e.name === STARTMERKE)?.ts ?? -Infinity;
  const forste = sorter.find((e) => e.name === 'EventDispatch' && e.ts >= fra && INNDATA_TYPER.includes(e.args?.data?.type));
  // Det er «click» som utløser oppdateringen, ikke «pointerdown». Holdetiden mellom nedtrykk og slipp (et menneske holder
  // typisk 80–100 ms) er ikke systemets ventetid, så tellingen starter ved «click» når den kommer innen 1 s. Tastetrykk
  // måles fra «keydown». Uten «click» innen 1 s brukes den første inndatahendelsen.
  const klikk = forste && ['pointerdown', 'mousedown'].includes(forste.args?.data?.type)
    ? sorter.find((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'click' && e.ts >= forste.ts && e.ts <= forste.ts + KLIKK_VINDU_US)
    : undefined;
  const inndata = klikk ?? forste;
  // Klikkets egen input delay (fra operativsystemets tidsstempel til «click» kjøres) er en del av ventetiden brukeren opplever.
  // Event Timing for «click» bærer det tidsstempelet; det brukes som start når det ligger rett før «click»-dispatchen.
  const klikkTid = inndata && inndata.args?.data?.type === 'click'
    ? sorter.filter((e) => e.name === 'EventTiming' && e.ph === 'b' && e.args?.data?.type === 'click' && e.ts <= inndata.ts && e.ts >= inndata.ts - 100_000).pop()
    : undefined;
  const startTs = klikkTid?.ts ?? inndata?.ts;
  if (!inndata) return { ok: false, grunn: 'Fant ingen inndatahendelse (pointerdown/mousedown/keydown/click) i sporet.' };

  let endringTs: number;
  let metode: string;
  const merker = sorter.filter((e) => e.name === ENDRINGSMERKE && e.ts >= inndata.ts);
  if (merker.length) {
    endringTs = merker.at(-1)!.ts;
    metode = 'merke: siste DOM-endring (maal-spor)';
  } else {
    // Eksportert manuelt opptak: siste prepaint i den sammenhengende oppdateringen etter inndata.
    const pp = sorter.filter((e) => e.name === 'PrePaint' && e.ts >= inndata.ts);
    if (!pp.length) return { ok: false, grunn: 'Fant ingen oppdatering (PrePaint) etter inndata.' };
    endringTs = pp[0]!.ts;
    for (const p of pp) {
      if (p.ts - endringTs > STILLE_US) break;
      endringTs = p.ts;
    }
    metode = 'siste PrePaint i sammenhengende oppdatering (eksportert opptak)';
  }
  const ramme = rammer(sorter)
    .filter((r) => r.tilstand === 'STATE_PRESENTED_ALL' && r.slutt >= endringTs)
    .sort((a, b) => a.slutt - b.slutt)[0];
  if (!ramme) return { ok: false, grunn: 'Fant ingen presentert ramme etter siste endring (sporet er kuttet for tidlig?).' };

  // Kontrollmål: Event Timing (8 ms oppløsning). Handlingen er hele museklikket/tastetrykket, og det er
  // «click»/«keyup»-behandlingen som utløser oppdateringen, ikke «pointerdown». Derfor tas den lengste
  // varigheten blant inndatahendelsene i samme interaksjon (innen 1 s etter første inndata).
  const et = sorter.filter(
    (e) =>
      e.name === 'EventTiming' &&
      e.ph === 'b' &&
      KONTROLL_TYPER.includes(String(e.args?.data?.type)) &&
      e.ts >= inndata.ts - 100_000 &&
      e.ts <= inndata.ts + 1_000_000,
  );
  const hendelseTimingMs = et.length ? Math.max(...et.map((e) => Number(e.args.data.duration))) : null;
  return { ok: true, ms: Math.round((ramme.slutt - (startTs ?? inndata.ts)) / 100) / 10, metode, inndataType: String(inndata.args.data.type), hendelseTimingMs };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const filer = process.argv.slice(2);
  if (!filer.length) {
    console.error('Bruk: node --import tsx scripts/nfr6/analyser-spor.ts <spor.json> [...]');
    process.exit(2);
  }
  for (const f of filer) {
    const r = analyser(lesEvents(readFileSync(f, 'utf8')));
    console.log(f, r.ok ? `${r.ms} ms (${r.inndataType}; ${r.metode}; EventTiming ${r.hendelseTimingMs ?? '–'} ms)` : `FEIL: ${r.grunn}`);
  }
}
