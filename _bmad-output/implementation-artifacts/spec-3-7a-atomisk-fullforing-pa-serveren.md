---
title: 'Story 3.7a: Atomisk fullføring på serveren'
type: 'feature'
created: '2026-12-02'
status: 'done'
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
- [x] R1 `tests/server/activities.test.ts` -- karakteriseringstester for det som flyttes: NFD-merknad lagres som NFC via `POST`; `arsak` for ukjent felt, manglende felt og feil type. Grønne mot uendret kode, og vist røde med en midlertidig mutasjon
- [x] R2 `server/core/aktiviteter.ts` -- trekk ut funksjonen som bygger og kontrollerer én aktivitet
- [x] R3 `server/http/validering.ts`, `server/http/activities.ts` -- flytt `strukturdetaljer` til felles bruk

Ny atferd i `tests/server/review.test.ts`: skriv testen, se den feile av oppgitt grunn, implementer, refaktorer med grønne tester:
- [x] N1 AC3, radene Gyldig fullføring og Merknader -- rødt: 404. `shared/api.ts` (skjemaer, statuskoder i doc-kommentar), `server/core/fullforing.ts`, `server/http/review.ts`, `server/http/app.ts`; bare gyldig vei
- [x] N2 AC1, Strukturfeil og Feil konvolutt -- rødt: svaret er ikke 400 med indeks og felt
- [x] N3 AC2, Verdifeil -- rødt: ikke alle ugyldige aktiviteter pekes ut med indeks. Samle feil; meldinger
- [x] N4 AC5, Tom liste -- rødt: planfilen skrives. Tidlig retur
- [x] N5 AC3, Samtidige skrivinger: hold første skriving tilbake til alle kall har nådd `endre()` -- ventet grønt (M1)
- [x] N6 AC4, de øvrige radene -- ventet grønt (M2–M5)
- [x] N7 `it.todo` for fremmed `Origin`; er PR #10 merget før denne PR-en, merges `main` og testen skrives (2026-12-06: `main` 090fc21 merget inn; testen skrevet, se N7 under)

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

**Implementert 2026-12-04 (KI-agent).** Rekkefølgen under «Tasks & Acceptance» er fulgt, med grønn `npm test` etter hvert steg. Ingenting er committet av implementøren.

**Rødt før ny kode:**
- N1: 404 i stedet for 200 (2 tester).
- N2: 500 `INTERNAL_ERROR` i stedet for 400 (16 tester).
- N3: `details` hadde enkeltaktivitetens form uten indeks (2 tester).
- N4: planfilen ble opprettet, og `writeFile` ble kalt (2 tester).

**Midlertidige mutasjoner, alle tilbakestilt:**
- R1: `rensTekst` erstattet med bare linjeskiftbytte i `server/core/aktiviteter.ts`, og de tre `arsak`-tekstene endret i `server/http/activities.ts` → 7 røde i `activities.test.ts`, blant dem NFD-testen og testene for ukjent felt, manglende felt og feil type.
- M1: ny plan bygget av `list()` hentet før `endre()` → samtidighetstesten rød fordi aktiviteter gikk tapt (3 røde i alt).
- M2: ruten svelget lagringsfeil og svarte suksess → 6 røde: feil før `rename` (2), korrupt fil (2), feil etter lagring og pågående skriving som avvises.
- M3: alle feil gjort om til `STORE_WRITE_FAILED` → 3 røde: korrupt fil (2) og feil etter lagring.
- M4: svaret bygget av `list()` etter `endre()` → 3 røde, blant dem «lesing ville feilet etter lagring».
- M5: svar uten å vente på `endre()` → 8 røde, blant dem begge testene for pågående skriving.

**Ren karakterisering uten mutasjon:** 413, ugyldig JSON og kroppene `null`, tekst og tall. De tre siste avvises av `express.json()` på samme vei som ugyldig JSON og får derfor feilhåndtererens melding uten `details`.

**Valg under implementeringen:**
- `erObjekt` er flyttet til `server/http/validering.ts` sammen med `strukturdetaljer`.
- Kjernen samler verdifeilene i `FullforingsFeil` (`server/core/fullforing.ts`); ruten oversetter bare den.
- Et element som ikke er objekt, får `{ indeks, felt: {} }`.
- Samtidighetstesten har en tidsgrense på 2 s på den tilbakeholdte skrivingen, så mutasjon M1 gir tapte aktiviteter i stedet for en test som henger.

**N7 – lukket 2026-12-06:** `main` (090fc21, med PR #10) er merget inn; eneste kodekonflikt var importblokken i `app.ts`, som ventet. `it.todo` er erstattet av fire tester i `tests/server/review.test.ts` › «Origin (AD-1)»: 403 `VALIDATION_FAILED` uten kall til lagringen og uten planfil for fremmed `Origin` (JSON og `text/plain`) og for `Origin: null`, og 200 med lagring for appens eget `Origin`. Mutasjonsprøve: med `api.use(originCheck)` fjernet feiler de tre avvisningstestene. `npm test` 469 grønne, typecheck og build uten feil.

**N7 – Origin ikke verifisert (historikk):** PR #10 var åpen 2026-12-04 (`gh pr view 10`), og `origin/main` (cbae060) har ingen `originCheck`. Testen står som `it.todo` i `tests/server/review.test.ts`. Den må skrives og være grønn før storyen ferdigstilles.

**Verifisert:** `npm test` 214 grønne og 1 todo (utgangspunkt 177), `npm run typecheck` uten feil, `npm run build` grønn. CI er ikke kjørt.

**Etter review 2026-12-04:** tre `patch`-funn rettet (konvolutten avledes av `CommitRequest`, doc-kommentaren, rekkefølgen i samtidighetstesten). `npm test` 214 grønne og 1 todo, `npm run typecheck` uten feil, `npm run build` grønn. Den nye rekkefølgekontrollen er ikke prøvd med en mutasjon. Én tidligere kjøring ga 2 feil mens andre testkjøringer pågikk samtidig på maskinen; hvilke tester ble ikke registrert, og to påfølgende kjøringer var grønne.

**Origin prøvd lokalt (ikke en del av branchen):** diffen er lagt oppå `feat/3-3a-analyse-api` (5f7192e, PR #10) med `main` merget inn, i en midlertidig worktree. Med en midlertidig test ga `POST /api/review/commit` 403 uten planfil for fremmed `Origin` (JSON og `text/plain`) og for `null`, og 200 med lagring for appens eget `Origin`. Eneste konflikt var importblokken i `app.ts`. N7 står fortsatt åpen: testen skal inn i branchen etter at #10 er merget. Storyen er derfor ikke ferdig, og status er ikke satt videre.

## Spec Change Log

**2026-12-04 – godkjent ved CHECKPOINT 1 av Lars Tellef Risøy.** «Story 3.7a ved CHECKPOINT 1, med API-alternativ A/A og øvrige foreslåtte løsninger. Origin-testen må verifiseres før ferdigstilling. Meldinger om bekreftet mislykket lagring skal bare beskrive det aktuelle forsøket. Koordiner konkrete grensesnittkonflikter ved behov.» Endret ved godkjenningen: de åpne spørsmålene er lukket med A/A og fjernet, og de to meldingene hevder ikke lenger noe om planen utover dette forsøket. Ingen bekreftelse fra Elias eller Sebastian er registrert.

## Review Triage Log

Review 2026-12-04, tre lag (BH = Blind Hunter, EC = Edge Case Hunter, VG = Verification Gap). VG hadde ingen gap-funn.

| # | Lag | Funn | Vurdering | Rute | Grunnlag |
|---|-----|------|-----------|------|----------|
| 1 | BH | Feilsvaret har ingen øvre grense (300 000 tomme elementer gir ca. 145 MB) | low | avvist | Reelt, men nås bare med en håndlaget forespørsel fra lokal maskin; fiksen krever ny grense eller avkorting |
| 2 | EC | Samme som 1 | low | avvist | Samme grunnlag |
| 3 | BH | `__proto__` som ukjent felt gir tom `felt` | low | defer | Reelt; feilen ligger i `strukturdetaljer`, som fantes for `POST /api/activities` før storyen |
| 4 | EC | Samme som 3 | low | defer | Samme innslag |
| 5 | BH | «Rett feltene» vises for elementer uten felt å rette | low | avvist | Krever en feilprogrammert klient; fiksen krever ny meldingsgren |
| 6 | BH | Antallet i meldingen teller ikke verdifeil når det også finnes strukturfeil | low | avvist | Reelt, men krever strukturfeil, som den planlagte klienten ikke sender; rekkefølgen følger matrisen |
| 7 | EC | Samme som 6 | low | avvist | Samme grunnlag |
| 8 | BH | Meldingen alene navngir ikke aktiviteter eller felt | false | avvist | `details` gir indeks og felt; ingen klient bruker ruten før 3.7b, som viser dem |
| 9 | BH | `CommitRequest` brukes ikke; `Konvolutt` gjentar formen | low | patch | Rettet: konvolutten avledes av `CommitRequest` |
| 10 | VG | Samme som 9 | low | patch | Samme rettelse |
| 11 | BH | Doc-kommentaren om manglende `details` stemmer ikke for kropper som ikke sendes som JSON | low | patch | Rettet i kommentaren |
| 12 | BH | Filhodet i `shared/api.ts` sier at planen er uendret ved `INTERNAL_ERROR` | medium | defer | Linjen fantes før storyen; Elias' fellesfil |
| 13 | VG | Samme som 12 | medium | defer | Samme innslag |
| 14 | BH | Feilhåndtererens meldinger («planen er uendret», 413) passer ikke for fullføringen | medium | defer | `error-handler.ts` er eksisterende og utenfor intensjonen; klientens tekst bestemmes i 3.7b |
| 15 | EC | «Prøv igjen» etter `INTERNAL_ERROR` kan gi dobbel lagring | medium | defer | Samme innslag; 3.7b må behandle utfallet som ukjent |
| 16 | VG | Samme som 15 | medium | defer | Samme innslag |
| 17 | BH | Samtidighetstesten sorterer titlene og ser ikke rekkefølgen per kall | low | patch | Rettet: hvert kalls aktiviteter kontrolleres samlet og i rekkefølge |
| 18 | BH | Ingen test av at feltverdier ikke logges | false | avvist | `error-handler.ts` logger bare feilnavn og kode, og `review.ts` logger ingenting |
| 19 | BH | Origin-beskyttelsen er bare `it.todo` | medium | defer | Krever PR #10 i `main`; sporet som N7 og føres som sperre for ferdigstilling |
| 20 | VG | Samme som 19 | medium | defer | Samme innslag |

### Review Findings

Review 2026-12-05 (andre runde, fersk økt), `bmad-code-review` mot `origin/main...HEAD` (bare `server/`, `shared/`, `tests/`; main-mergen er ikke reviewet på nytt). Fire lag som egne underagenter: Blind Hunter (BH), Edge Case Hunter (EC), Verification Gap (VG) og Acceptance Auditor (AA). VG fant ingen gap; AA fant ingen brudd på AC1–AC5, matrisen eller «Never»-listen. 0 `decision-needed`, 0 `patch`, 3 `defer`, 15 avvist.

- [x] [Review][Defer] Ingen idempotens eller gjenopptakelsesregel etter ukjent utfall (`INTERNAL_ERROR`, dobbeltklikk, nytt forsøk gir dobbel lagring) [server/http/review.ts] — deferred: føres allerede som triage nr. 15/16 og i `deferred-work.md` (3.7b må behandle utfallet som ukjent). Funnet av BH, EC og BH-påstanden «én operasjon eller ingen».
- [x] [Review][Defer] `strukturdetaljer` mister feltnavnet `__proto__` [server/http/validering.ts] — deferred: føres allerede som triage nr. 3/4 og i `deferred-work.md`; fantes før storyen. Funnet av EC.
- [x] [Review][Defer] Filhodet i `shared/api.ts` sier at planen er uendret også ved `INTERNAL_ERROR`, mens doc-kommentaren til `CommitRequest` sier «ukjent utfall» [shared/api.ts] — deferred: føres allerede som triage nr. 12/13 og i `deferred-work.md` (Elias). Funnet av AA.

Ingen nye punkter er ført i `deferred-work.md`; de tre over fantes der fra før.

**Avvist**
- Ingen øvre grense for antall aktiviteter (BH, EC): som triage nr. 1; bare nådd med en håndlaget forespørsel, og fiksen krever en ny grense.
- Element som ikke er objekt gir `felt: {}` uten årsak (BH): som triage nr. 5; spec-matrisen bestemmer formen.
- Meldingens antall og strukturfeil før verdifeil (BH, EC, AA): som triage nr. 6/7; matrisen krever at strukturfeil meldes først.
- To veier bygger `details` (BH): falsk. `valideringsfeil` bruker visningsnavnene bare i meldingen; `felt` er `feltstatus` begge steder og testes med eksakte `arsak`-tekster.
- Kjernen mangler egne enhetstester (BH): lav; alle grenene dekkes gjennom HTTP og mutasjonene M1–M5.
- Tester med reelle tidsavbrudd (BH, EC): falsk. Samtidighetstesten kontrollerer `alleFremmeUnderSkrivingen` etterpå, og `vent(50)`-testen ble rød under M5 (8 røde).
- Manglende testplan, README og API-dokumentasjon (BH): ingen AC krever dem; README hører til 3.9.
- 200 i stedet for 201 (BH): kontrakten er godkjent (A/A, Lars 2026-12-04).
- Kommentarplassering og lang importlinje (BH): kosmetisk.
- Ugyldig kategori gir status `manglende` (BH): falsk. Det er `valider()` i `shared/`, uendret og utenfor storyen.
- 415 mangler i doc-kommentaren (EC): falsk. Prøvd med `Content-Type: application/json; charset=utf-16`: svaret var 400, ikke 415. Midlertidig test og doc-endring er forkastet.
- Tom liste mot korrupt planfil gir 200 uten lesing (EC): matrisen og AC5 krever tom liste og ingen skriving; fiksen ville endre kravet.
- `[FORELØPIG]` bare som kodekommentar (AA): stemmer med specens bruk av merket.
- `CommitRequest` er ikke håndhevet som type (AA): rettet i første review (nr. 9/10); `Konvolutt` avledes av det.
- `PlanStore` fikk ikke en ny operasjon, slik `epics.md` antyder (AA): valgt og begrunnet i specen (`endre()`, «Never»-listen).

**Kontroller etter review (ingen kodeendring):** `npm run typecheck` uten feil, `npm test` 469 grønne i 29 filer, `npm run build` grønn. CI på PR #20 var grønn (Node 24 og 26) ved review; PR-godkjenning fra et annet gruppemedlem og kontrollert KI-logg gjenstår.

**Status:** statusen i `sprint-status.yaml` er ikke endret (`in-progress`) og specens status står på `in-review`. Reviewen ga ingen åpne funn, men «ferdig» etter arbeidsreglene krever også godkjenning fra et annet gruppemedlem og kontrollert KI-logg, og denne reviewen er gjort av en KI-agent. Gruppen setter videre status når disse er på plass.

### Review 2026-12-06 (fersk context, stoppunkter lagt fram for Lars)

Tredje runde, `bmad-code-review` i fersk context etter at Lars valgte å gå veien om workflowen (forrige runde, 062939a, hoppet over CHECKPOINT og HALT). Mål: `origin/main...HEAD` (main 090fc21, head 062939a), avgrenset til `server/ shared/ tests/ client/` (9 filer, +804/−38). Main-mergen (#8–#10, 7d813d4) ligger i main og er ikke med i diffen; `.logs/`, spec, `deferred-work.md` og `sprint-status.yaml` er lest av meg, ikke av reviewlagene. Fire lag som egne underagenter: Blind Hunter (BH), Edge Case Hunter (EC), Verification Gap (VG) og Acceptance Auditor (AA). CHECKPOINT besvart av Lars: «Fortsett (anbefalt)». AA fant ingen brudd på AC1–AC5, matrisen eller «Never»-listen. VG fant ingen gap. 0 `decision-needed` (D1 løst som defer), 1 `patch`, 2 `defer`, 11 avvist (gruppert etter årsak).

- [x] [Review][Defer] `strukturdetaljer` mister feltnavnet `__proto__` [server/http/validering.ts] — deferred: pre-existing (Elias, 74ea409), flyttet til `validering.ts` i 3.7a. BH, EC og VG fant det uavhengig; VG prøvde i node: `JSON.stringify` gir `{"felt":{}}`, kallet avvises likevel. Gjelder også `POST /api/activities`. Verdikt low. **D1 løst av Lars 2026-12-06 (valg 1):** beholdes som defer med Lars (3.7a-eier) som navngitt eier; rettes i egen oppfølging (`Object.create(null)` og test på begge rutene) etter at `validering.ts`-konflikten mot 2.5/2.6 er løst.
- [x] [Review][Patch] `deferred-work.md`: filhodepunktet er utdatert, og punktet om feilhåndtererens meldinger mangler henvisning til 3.7b-kriteriene [_bmad-output/implementation-artifacts/deferred-work.md] — Filhodet i `shared/api.ts` sier nå «500 INTERNAL_ERROR: unknown outcome; a change may have been saved» (Elias, 5779329, 2026-12-05, kommet inn med main-mergen); punktet «Filhodet … sier at planen er uendret» stemmer ikke lenger og lukkes. Punktet om feilhåndtererens meldinger får en henvisning til hvilke 3.7b-kriterier som dekker risikoen for dobbel lagring (ingen automatisk gjentakelse, sperret knapp under kallet og til planen er hentet, sammenligning av planen) og påpeker at 3.7b-kriteriene ikke sier hva klienten viser ved `VALIDATION_FAILED` uten `details` (413, ugyldig JSON, 403). Ingen eier flyttes.
- [x] [Review][Defer] Ingen idempotens eller duplikatkontroll; «prøv igjen» etter `INTERNAL_ERROR`, tapt svar eller dobbeltklikk kan gi dobbel lagring [server/http/review.ts, server/core/fullforing.ts] — deferred: føres allerede som triage nr. 15/16 (2026-12-04) og i `deferred-work.md`. Funnet av BH og EC. Avgrensningen er kontrollert mot Story 3.7b i `epics.md` og er korrekt: 3.7b-kriteriene krever at kallet ikke gjentas automatisk, at «Fullfør og lagre» er sperret mens kallet pågår (dobbeltklikk gir ett kall) og utilgjengelig til planen er hentet, og at planen sammenlignes med planen før kallet (lagret, ikke funnet, uavklart; nytt forsøk ved uavklart krever bekreftelse). Ingen idempotensnøkkel er et bevisst valg (spinen: Deferred). Eier: 3.7b (Sebastian), uendret. Gjenstående rest: kravene sier ikke hva som vises ved `VALIDATION_FAILED` uten `details` (413, ugyldig JSON, 403); sporet i `deferred-work.md` (patch over).

**Status (Lars 2026-12-06):** D1 løst som defer (valg 1, eier Lars) og P1 gjennomført (valg 1, «Apply every patch»). Alle decision-needed og patcher er løst, og spec-status og `sprint-status.yaml` settes til `review`. `done` settes først når prosjektets DoD er oppfylt (godkjenning fra et annet gruppemedlem, grønn CI og kontrollert KI-logg). Spec-frontmatter sto på `in-review`, som ikke er en gyldig status, og er rettet til `review`. Design Notes sier fortsatt at filhodet i `shared/api.ts` angir uendret plan ved `INTERNAL_ERROR`; det er utdatert (Elias, 5779329) og ligger i det frosne/historiske avsnittet.

**Steg 7 (Lars 2026-12-06):** valg 3, ferdig; workflowen er avsluttet. Gjenstår for `done`: godkjenning fra et annet gruppemedlem, grønn CI og kontrollert KI-logg.

**Avvist**
- Strukturfeil skjuler verdifeil og antallet i meldingen undertelles (BH): som triage nr. 6/7; matrisen krever at strukturfeil meldes før verdifeil, og en rettelse ville endre den frosne matrisen.
- 403 mangler i `CommitRequest`-kommentaren (BH): falsk. Filhodet i `shared/api.ts` lister 403 for Host/Origin for hele API-et.
- `details` mangler også for andre 4xx fra body-parseren (EC): falsk. Prøvd i node med `express.json()`: `charset=utf-16` og `Content-Encoding: br` gir begge 400 (`entity.parse.failed`), og kommentaren sier «bare når `express.json()` avviser kroppen» om 400.
- Ingen direkte enhetstester av kjernen (`byggAlle`, `byggAktivitet`, kastende `lagId`) (BH): lav; grenene dekkes gjennom HTTP og mutasjonene M1–M5, og en `lagId` som kaster er ikke en situasjon appen kan komme i.
- Tom liste mot korrupt planfil gir 200 (BH, EC): AC5 og matrisen krever tom liste uten skriving; en lesing ville endre kravet.
- Ingen øvre grense for antall aktiviteter og stor feilrespons (BH, EC): som triage nr. 1; nås bare med en håndlaget forespørsel fra lokal maskin bak Origin-kontrollen, og fiksen krever en ny grense i `shared/`.
- Tester med reelle ventetider (BH): lav; `vent(50)` kan bare gi en negativ kontroll som passerer uten å fange feil (M5 gjorde den rød, 8 røde), ikke en falsk feil, og 2 s-grensen brukes bare ved feil.
- Mangler testplan- og KI-logg-endringer (BH): falsk. `docs/testplan/testplan.md` lister ikke ruter per story, og KI-logg føres etter økten og først etter godkjenning (CLAUDE.md).
- Dupliserte [FORELØPIG]-tekster og blandet språk i kommentarer (BH): kosmetisk.
- Commit-meldingen til 6c6ba81 sier at N7 gjenstår (EC): historikk; N7 er lukket i 7d813d4 og testene finnes.
- Den tekniske noten i `epics.md` sier at `PlanStore` «får en operasjon» (AA): akseptansekriteriet («én operasjon i `PlanStore`-køen») er oppfylt med `endre()`, begrunnet i Design Notes og «Never»-listen; en endring av noten er en presisering for gruppen, ikke en kodefeil.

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

**Avslutning (2026-12-07, `bmad-code-review` steg 6, godkjent av Lars):** alle decision-needed og patcher var løst 06.12, og ingen funn av grad high eller medium står åpne. Prosjektets ferdig-definisjon er oppfylt: akseptansekriteriene er verifisert automatisk (ingen manuelle kontroller kreves), typesjekk, test og bygg er grønne i CI på main (`5dc066b`), PR #20 er godkjent av Elias og merget, og KI-loggene er kontrollert av Lars (04.12, godkjent 05.12; 06.12-loggene godkjent 07.12). Godkjenningen ble gitt på `14c730c`; senere commits var fletting av main og dokumentasjon. Status satt til `done`. Åpent utenfor ferdig-definisjonen: Sebastians godkjenning av to [FORELØPIG] meldinger, og oppfølgingen i 3.7b.

Steg 7 (Lars 2026-12-07): valg 3, ferdig; workflowen er avsluttet.
