---
title: 'Story 3.7a: Atomisk fullføring på serveren'
type: 'feature'
created: '2026-12-02'
status: 'in-progress'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '3bc11cd025260440091c7e175715b367a2ecf611'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Serveren kan bare opprette én aktivitet per kall. Godkjente forslag fra en gjennomgang kan derfor ikke lagres samlet uten risiko for en halvveis lagret plan.

**Approach:** Ny rute `POST /api/review/commit` som kontrollerer alle aktivitetene med samme regler som `POST /api/activities` og legger dem til i planen i én `PlanStore`-operasjon.

## Boundaries & Constraints

**Always:**
- Akseptansekriteriene for Story 3.7a i `epics.md` gjelder ordrett.
- Samme regler som enkeltoppretting (`AktivitetInput`, `rensTekst` på merknader, `valider()`, UUID fra serveren, sju lagrede felt) i én felles funksjon.
- Alt kontrolleres før noe lagres. Lagringen er ett `endre()`-kall, og ny plan bygges bare på planen `endre()` gir inn.
- Når `endre()` har lagret, gjøres ingen flere lagerkall, og ingen feil oversettes til noe klienten leser som «ingenting er lagret» (`STORE_WRITE_FAILED`, `STORE_CORRUPT`, `VALIDATION_FAILED`, `NOT_FOUND`, 413).
- Feil svares som `{ code, message, details? }` med eksisterende koder. Ny brukertekst er på bokmål og merket [FORELØPIG].
- I Elias' fellesfiler (`shared/api.ts`, `server/http/app.ts`) gjøres bare nødvendige tillegg.

**Never:**
- Endre `PlanStore`-porten, `json-store.ts`, `error-handler.ts`, `shared/feilkoder.ts`, `MAX_JSON_BYTES`, `tests/server/helpers.ts` eller `epic-3-context.md`.
- Egen Origin- eller annen sikkerhetsmekanisme (Origin-sjekken kommer med PR #10).
- Klientkode (3.7b), idempotensnøkkel, duplikatkontroll, lagret gjennomgang eller nye avhengigheter.
- Logge feltverdier eller merknader.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Gyldig fullføring | Planen har 2; 3 gyldige sendes | Suksessvar med de 3 i innsendt rekkefølge, nye UUID, sju felt; planen har 5, de 2 uendret og først; én skriving; finnes etter omstart | N/A |
| Merknader | CRLF, NFD, 5 000 tegn, tom | `rensTekst`-normalisert og uforkortet; tom blir `""` | N/A |
| Verdifeil | Nr. 2 har sluttdato før start, nr. 4 merknad på 5 001 tegn | 400 `VALIDATION_FAILED`; `details` peker på begge med indeks og felt | Planfilen byte for byte uendret |
| Strukturfeil | Ukjent felt (`kildeutdrag`, `feltstatus`, `id`), manglende felt, feil type, element som ikke er objekt | 400 `VALIDATION_FAILED` med indeks og felt; strukturfeil meldes før verdifeil, som i `POST /api/activities` | Uendret |
| Feil konvolutt | Kropp som ikke er objekt, `aktiviteter` mangler eller er ikke liste, ukjent felt på toppnivå | 400 `VALIDATION_FAILED` uten aktivitetsoppføringer | Uendret |
| Uleselig kropp | Ugyldig JSON; over 1 MB | 400 / 413 `VALIDATION_FAILED` fra feilhåndtereren | Uendret |
| Tom liste | `{ "aktiviteter": [] }` | Suksessvar med tom liste | Planfilen skrives eller opprettes ikke |
| Samtidige skrivinger | Flere fullføringer og `POST /api/activities` mens en skriving pågår | Alle lykkes; planen har alle tidligere og alle nye aktiviteter, med unike `id` | N/A |
| Feil før `rename` | Med 3 aktiviteter: `writeFile` feiler etter halve innholdet, eller `rename` feiler | 500 `STORE_WRITE_FAILED` | Byte for byte uendret; ingen midlertidig fil igjen |
| Korrupt planfil | Ikke parsbar eller ukjent `schemaVersion` | 500 `STORE_CORRUPT` | Uendret |
| Feil etter vellykket `rename` | `endre()` har lagret, deretter kastes en feil | 500 `INTERNAL_ERROR` (ukjent utfall) | Aktivitetene står i planen |
| Lesing ville feilet etter lagring | `list()` kaster `StoreCorruptError` etter `endre()` | Suksessvar; `list()` kalles ikke | N/A |
| Pågående skriving | `rename` holdes tilbake og deretter lykkes eller avvises | Intet svar før kø-operasjonen er ferdig; en `GET` sendt etter svaret viser utfallet | N/A |

</frozen-after-approval>

## Code Map

- `server/core/aktiviteter.ts` -- reglene ligger i `opprettAktivitet`, med `ValideringsFeil`. Byggingen trekkes ut og gjenbrukes.
- `server/adapters/json-store.ts` -- `endre()` er én kø-operasjon (les → endre → skriv) og skriver alltid. `StoreWriteError` kastes bare når `rename` ikke er gjennomført.
- `server/http/activities.ts`, `server/http/validering.ts` -- `erObjekt`, lokal `strukturdetaljer`, `valideringsfeil`.
- `server/http/error-handler.ts` -- dekker `STORE_*`, 413, ugyldig JSON og `INTERNAL_ERROR`.
- `server/http/app.ts` -- ny rute i `api`-routeren etter `/activities`.
- `shared/api.ts` -- gjenbruk `AktivitetInput`, `Aktivitet`, `FeltfeilDetaljer`; nye skjemaer mellom `FeltfeilDetaljer` og `FeilSvar` (PR #9 og #10 legger til sist i filen).
- `tests/server/activities.test.ts`, `helpers.ts` -- mønster: midlertidig `DATA_FILE`, injisert `Filsystem`, `rawRequest`. En omsluttende `PlanStore` i testen teller og forsinker kall.
- `epic-3-context.md` -- beskriver også analysemoduler som ikke finnes på denne branchen.

## Tasks & Acceptance

**Execution** (TDD, G4; i denne rekkefølgen, med grønt `npm test` etter hvert steg):

Refaktorering uten endret atferd, hver for seg:
- [ ] R1 `tests/server/activities.test.ts` -- karakteriseringstester for det som flyttes: NFD-merknad lagres som NFC via `POST`; `arsak` for ukjent felt, manglende felt og feil type. Grønne mot uendret kode, og vist røde med en midlertidig mutasjon
- [ ] R2 `server/core/aktiviteter.ts` -- trekk ut funksjonen som bygger og kontrollerer én aktivitet
- [ ] R3 `server/http/validering.ts`, `server/http/activities.ts` -- flytt `strukturdetaljer` til felles bruk

Ny atferd i `tests/server/review.test.ts`: skriv testen, se den feile av oppgitt grunn, implementer, refaktorer med grønne tester:
- [ ] N1 AC3, radene Gyldig fullføring og Merknader -- rødt: 404. `shared/api.ts` (skjemaer, statuskoder i doc-kommentar), `server/core/fullforing.ts`, `server/http/review.ts`, `server/http/app.ts`; bare gyldig vei
- [ ] N2 AC1, Strukturfeil og Feil konvolutt -- rødt: svaret er ikke 400 med indeks og felt
- [ ] N3 AC2, Verdifeil -- rødt: ikke alle ugyldige aktiviteter pekes ut med indeks. Samle feil; meldinger
- [ ] N4 AC5, Tom liste -- rødt: planfilen skrives. Tidlig retur
- [ ] N5 AC3, Samtidige skrivinger: hold første skriving tilbake til alle kall har nådd `endre()` -- ventet grønt (M1)
- [ ] N6 AC4, de øvrige radene -- ventet grønt (M2–M5)
- [ ] N7 `it.todo` for fremmed `Origin`; er PR #10 merget før denne PR-en, merges `main` og testen skrives

Er en test grønn før ny kode, vises den rød med en midlertidig mutasjon, som tilbakestilles og noteres i «Implementation Notes»:
- M1: ny plan bygges av en `list()` hentet før `endre()` → samtidige skrivinger taper aktiviteter
- M2: ruten svelger feil fra lagringen og svarer suksess → feil før `rename` og korrupt fil blir røde
- M3: ruten gjør alle feil om til `STORE_WRITE_FAILED` → korrupt fil og feil etter lagring blir røde
- M4: svaret bygges av en `list()` etter `endre()` → «lesing ville feilet etter lagring» blir rød
- M5: svaret sendes uten å vente på `endre()` → pågående skriving blir rød

413 og ugyldig JSON er ren karakterisering av feilhåndtereren og noteres uten mutasjon.

**Acceptance Criteria** (nummerert etter Given-blokkene i `epics.md`):
- AC1 Given et ukjent felt, when fullføringen sendes, then hele kallet avvises og planen er uendret
- AC2 Given én ugyldig aktivitet blant flere, when serveren validerer, then ingen lagres og `details` peker på indeks og felt
- AC3 Given et gyldig kall, when det lagres, then alle kommer inn i én operasjon og én skriving uten KI-data, og verken tidligere eller samtidig lagrede aktiviteter går tapt (FR-7, FR-23, FR-25)
- AC4 Given en feil under fullføringen, when serveren svarer, then bekreftet lagringsfeil gis bare når planfilen er uendret, og svaret kommer etter kø-operasjonen (NFR-1)
- AC5 Given en tom liste, when kallet behandles, then svaret har tom liste og ingenting skrives

## Implementation Notes

## Spec Change Log

**2026-12-04 – godkjent ved CHECKPOINT 1 av Lars Tellef Risøy.** «Story 3.7a ved CHECKPOINT 1, med API-alternativ A/A og øvrige foreslåtte løsninger. Origin-testen må verifiseres før ferdigstilling. Meldinger om bekreftet mislykket lagring skal bare beskrive det aktuelle forsøket. Koordiner konkrete grensesnittkonflikter ved behov.» Endret ved godkjenningen: de åpne spørsmålene er lukket med A/A og fjernet, og de to meldingene hevder ikke lenger noe om planen utover dette forsøket. Ingen bekreftelse fra Elias eller Sebastian er registrert.

## Review Triage Log

## Design Notes

**Godkjent kontrakt (A på begge, Lars 2026-12-04):** `details` er `{ aktiviteter: [{ indeks, felt }] }`; suksess er `200 { aktiviteter }`.

```json
200 { "aktiviteter": [ { "id": "…", "tittel": "…" } ] }
400 { "code": "VALIDATION_FAILED", "message": "…", "details": { "aktiviteter": [
      { "indeks": 1, "felt": { "sluttdato": { "status": "ugyldig", "arsak": "sluttdato er før startdato" } } } ] } }
```

`indeks` er 0-basert posisjon i innsendt liste; bare aktiviteter med feil, stigende. Feil konvolutt gir `{ "aktiviteter": [] }`.

**Før og etter `rename`:** Ruten fanger bare kjernens valideringsfeil, som kastes før `endre()`; alt annet går til den globale feilhåndtereren. Toppkommentaren i `shared/api.ts` sier at planen er uendret også ved `INTERNAL_ERROR`; det gjelder ikke etter lagring (spinen, «Tapt svar»). Linjen endres ikke her; den nye doc-kommentaren sier «ukjent utfall», og Elias gjøres oppmerksom.

**`PlanStore`:** `endre()` oppfyller det tekniske notatet om en operasjon for mange aktiviteter; porten utvides ikke.

**Meldinger [FORELØPIG, Sebastian godkjenner]** – beskriver bare det aktuelle forsøket (Lars 2026-12-04):
- Felt må rettes: «Ingen aktiviteter ble lagret i dette forsøket. Aktiviteter med felt som må rettes: {n} av {m}. Rett feltene og prøv igjen.»
- Feil konvolutt: «Forespørselen hadde feil form. Ingen aktiviteter ble lagret i dette forsøket. Prøv igjen.» (ber ikke om omlasting, som ville slettet gjennomgangen)

**1 MB-grensen beholdes** (Lars 2026-12-02). Beregnet plass: om lag 1 370 aktiviteter med 500 tegn merknad, 50 i verste fall. Overskridelse gir 413 før noe lagres.

**Origin:** Ruten ligger i `api`-routeren og dekkes av `originCheck` (AD-1, presisering 2026-12-02) når PR #10 er integrert. Ventet konflikt: importblokken i `app.ts`.

**Til 3.7b (ikke del av denne storyen):** `client/src/lagring/lagringsutfall.ts` (1.5 del A, ikke på `main`) tolker bare `FeltfeilDetaljer`, så fullføringens `details` går tapt til modulen utvides. 413 gir `VALIDATION_FAILED` uten `details`.

**Epic-kontekst:** byte-identisk kopi av Elias' versjon fra commit 6f04bae (blob 3b8e852, lik på branchene til PR #8–#10), valgt av Lars 2026-12-02. Den utelater noen serverdetaljer for 3.7a; denne spesifikasjonen gjelder for dem.

## Verification

**Commands:**
- `npm test` -- expected: alle grønne (utgangspunkt på bbf94b6: 177)
- `npm run typecheck` -- expected: ingen feil
- `npm run build` -- expected: klienten bygges

**Manual checks:** ingen; alle kriteriene verifiseres automatisk (Vitest, node).
