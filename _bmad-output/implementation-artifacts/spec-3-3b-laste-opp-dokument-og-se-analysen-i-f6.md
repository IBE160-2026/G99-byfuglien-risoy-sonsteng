---
title: 'Story 3.3b: Laste opp dokument og se analysen i F6'
type: 'feature'
created: '2026-12-06'
status: 'done'
baseline_commit: '0be2b90247299c4ab269001901a22be00a26fe9e'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-3-3a-analyse-api-med-tydelige-avvisninger.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Troppssjefen kan ikke laste opp et dokument. Analyse-API-et (3.3a, i `main`) har ingen klient: ingen F6-modal, ingen fremdrift, ingen feilvisning og ingen overgang til F7.

**Approach:** «Last opp dokument» i toppfeltet (F1 og F2) åpner F6 i den eksisterende `Modal`. F6 har fire tilstander (velg fil · analyserer · ingen aktiviteter · feil). Ved forslag lagres gjennomgangen i `App`-tilstand (AD-2), F6 lukkes og et minimalt F7 vises med overskrift og nummerert tittelliste.

**Beslutninger (Sebastian, 2026-12-06, CHECKPOINT 1):**
- Branchgrunnlag: `origin/feat/2-1-manedsvisning` (#21, `8b05203`) → `feat/3-3b-opplasting-og-f6`. Lars' og Elias' brancher endres ikke; mergeavhengighetene #13 → #14 → #21 beholdes.
- Gjenbruk `Modal`, fokusmekanismer og toppfelt; modulene i `client/src/analyse/`; gjennomgangstilstand på `App`-nivå. Ingen nye designmønstre; manglende F6-mockup er ikke en blokkering (grunnlag: EXPERIENCE.md, DESIGN.md, wireframe F6, eksisterende komponenter).
- A. F7 bare i det omfanget ACene for 3.3b krever; navigasjon og videre funksjon hører til senere stories.
- B. «Prøv igjen» også ved `ANALYSIS_BUSY` og kommunikasjonsfeil, med gjenbruk av valgt fil. Ingen automatisk gjentakelse og ingen parallelle analyseforespørsler.
- C. `STORE_*` og `INTERNAL_ERROR` flyttes ikke til `shared/` i denne storyen (deferred-work N3 koordineres med Elias). Klienten viser serverens `message`.
- Ingen klientfrist for analysen i 3.3b, og aldri den ordinære fristen på 30 s. Ventegrensen på 130 s (AD-12) hører til 4.2.
- Ordlyd: de sju meldingene i Design Notes («Godkjent ordlyd») er godkjent av Sebastian Byfuglien som UX-ansvarlig 2026-12-06, ordrett slik de står der (kriteriet om godkjent ordlyd i `epics.md` › 3.3b er dermed besluttet; innarbeidelsen i koden gjenstår og noteres her). `MODEL_NOT_CONFIGURED` beholder eksisterende ordlyd. Sporbarhet: godkjenningen ble gitt i samtalen 2026-12-06 etter at KI-agenten (Claude Code) hadde utarbeidet forslagene; ikke gruppevedtak.
- Analysemeldingene (inkludert 6a og 6b) gjelder bare analyseflyten og gjenbrukes ikke i lagringsflyter. Analysefeil og ukjent lagringsutfall (1.5, 1.6, 2.5, 2.6) holdes adskilt.
- Parker endringer i `shared/feilkoder.ts` hvis Elias' avklaring ikke foreligger; fortsett med øvrige oppgaver.

## Boundaries & Constraints

**Always:** Akseptansekriteriene i `epics.md` › Story 3.3b er bindende (epic-3-context.md er eldre enn endringen 5.12 som la til ordlydskriteriet; `epics.md` gjelder). `Modal` gjenbrukes (`escSperret` under analyse, `initialFokus` på «Velg fil»). Filnavn, meldinger og tittel rendres som ren tekst (AD-13), aldri `dangerouslySetInnerHTML`. Grenser, feilkoder og meldinger importeres fra `shared/`. Filen sendes som rå bytes med `encodeURIComponent`-kodet filnavn i `FILNAVN_HEADER`. Én analyse om gangen: «Analyser dokumentet» og «Prøv igjen» sender ikke mens en forespørsel pågår. Planen endres aldri av analysen (FR-16).

**Never:** Ingen klientfrist. Ingen endring i `server/` utenom ordlyd i `host-check.ts` og `origin-check.ts`. Ingen nye feilkoder. Ingen dra-og-slipp, avbryt-knapp eller automatisk retur etter feil. Ingen godkjenning, redigering eller kildeutdrag i F7 (3.4–3.5). Ingen gjennomgangsindikator, «Gå til gjennomgangen» eller «Til årshjulet» (3.6). Ingen endring av Lars' eller Elias' brancher.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Forslag funnet | 200, `forslag.length ≥ 1`, fra F1 eller F2 | Gjennomgang aktiv i `App`, F6 lukkes, F7 viser overskrift (fokus; modalens fokusretur overstyrer ikke) og «nr. tittel» i rekkefølge; demo-merke fra `demoMode` | N/A |
| Ingen forslag | 200, `forslag = []` | F6 viser «Fant ingen aktiviteter i «‹fil›». Planen er uendret.» i aria-live; ingen gjennomgang | Brukeren blir i F6 |
| For stor fil | Fil > `MAX_FILE_BYTES` | Melding straks, intet kall; nøyaktig 10 485 760 byte avvises ikke | Velg ny fil eller «Lukk» |
| Serverfeil med kode | JSON-feil som tolkes som `FeilSvar` | Serverens `message`; «Prøv igjen» primær ved `ANALYSIS_FAILED`, `MODEL_NOT_CONFIGURED`, `ANALYSIS_BUSY` | Ingen retur, ingen teknisk kode |
| Ingen forbindelse | `fetch` avvises | Melding 6a | «Prøv igjen» og «Lukk» |
| Ugyldig serverrespons | Svaret leses, men er ikke JSON, passer ikke `AnalyzeResponse`/`FeilSvar`, eller har 200 med feil form | Melding 6b; ingen forslag, ingen gjennomgang | «Prøv igjen» og «Lukk» |
| Dobbel aktivering | Raskt dobbelklikk eller Enter to ganger | Ett kall | Én forespørsel om gangen |
| Esc under analyse | Tilstand «analyserer» | Ingenting; modalen forblir | N/A |
| Lukk etter avsluttet F6 | «Lukk» eller Esc | F6 lukkes; fokus på «Last opp dokument» i F1/F2 der den startet | N/A |

</frozen-after-approval>

## Code Map

Grunnlag: `feat/3-3b-opplasting-og-f6`, laget fra `origin/feat/2-1-manedsvisning` (#21, `8b05203`), som inneholder #13, #14 og `main` etter #10.

- `client/src/felles/Modal.tsx` -- gjenbrukes. NB: cleanup flytter fokus til utløseren når modalen avmonteres; F7-overskriften må få fokus i samme commit eller etter, slik at den vinner (testes).
- `client/src/App.tsx` -- toppfelt for F1 og F2. Legg til «Last opp dokument», F6-tilstand og gjennomgangstilstand. Mønsteret `nyAktivitetRef`/`fokuserNyAktivitet` gjenbrukes.
- `client/src/aktivitet/NyAktivitetModal.tsx`, `client/src/felles/Statusomrade.tsx`, `Meldingsstripe.tsx` -- mønster for modalinnhold og aria-live. `medFrist` brukes ikke.
- `client/src/DemoMerke.tsx` -- `useDemoModus`; F7 bruker `demoMode` fra analysesvaret.
- `shared/api.ts` (`AnalyzeResponse`, `FeilSvar`, `FILNAVN_HEADER`) -- endres ikke. `shared/grenser.ts` (`MAX_FILE_BYTES`).
- `shared/feilkoder.ts` -- `ANALYSEMELDINGER`; berøres bare hvis ordlyden endres (se Design Notes). Tester som fester teksten: `tests/shared/feilkoder.test.ts`.
- `server/http/host-check.ts:18`, `origin-check.ts:26` -- de to 403-meldingene (kode `VALIDATION_FAILED`; begge sjekkene kjører før alle ruter, så planen er urørt). Tester: `tests/server/origin-check.test.ts` m.fl.
- `server/http/analyze.ts` får ingen `planStore`; `tests/server/analyze-http.test.ts` og `analyse-ingen-skriving.test.ts` viser allerede at planfilen er uendret server-side.
- `tests/client/fakeApi.ts`, `planeksempler.ts`, `Modal.test.tsx`, `App.test.tsx` -- gjenbrukes for falske `/api`-svar (AD-18).
- Nye filer: `client/src/analyse/` (`analyser.ts`, `AnalyseModal.tsx`, `Gjennomgang.tsx`, CSS) og `tests/client/Analyse*.test.tsx`.

## Tasks & Acceptance

**Execution (test først, G4):**
- [x] `tests/client/AnalyseF6.test.tsx` -- skriv testene først og se dem feile av riktig grunn; de dekker hver rad i matrisen og ACene i `epics.md`, og Testplan under *(avvik: testene ble skrevet etter koden, ikke først; se review)*
- [x] `client/src/analyse/analyser.ts` -- `POST /api/analyze` med rå bytes og `FILNAVN_HEADER`; utfall: forslag · ingen · feil med kode · ingen forbindelse · ugyldig respons; kaster aldri ut
- [x] `client/src/analyse/AnalyseModal.tsx` -- F6 i `Modal`; «Analyser dokumentet» med synlig årsak knyttet via `aria-describedby`; sperre mot parallelle kall; valgt fil beholdes ved «Prøv igjen»
- [x] `client/src/analyse/Gjennomgang.tsx` -- minimal F7: overskrift (fokus), «nr. tittel», demo-merke
- [x] `client/src/App.tsx` -- knapp i toppfelt (F1 og F2), gjennomgangstilstand, fokus tilbake til knappen ved «Lukk»
- [x] Ordlyd 4 og 5: `server/http/host-check.ts` og `origin-check.ts` med oppdaterte tester; 6a og 6b i `client/src/analyse/`. Disse berører ikke `shared/`.
- [x] Ordlyd 1 og 2: `shared/feilkoder.ts` (`ANALYSEMELDINGER`) og `tests/shared/feilkoder.test.ts` -- gjøres sist, og **parkeres** (noteres i Implementation Notes) hvis Elias ikke har svart om #34. `MODEL_NOT_CONFIGURED` og `ANALYSIS_FAILED` endres ikke. *(gjort 2026-12-08 etter at #34 er merget)*
- [x] Denne specen -- noter innarbeidet ordlyd og Sebastians manuelle kontroller

**Testplan (gjenbruk `fakeApi.ts`; ingen nytt rammeverk):**
- Opplasting fra F1 og fra F2: knappen finnes og åpner F6 begge steder; lukking gir fokus på knappen i riktig visning.
- Parallelle forespørsler: to raske aktiveringer gir ett `fetch`; «Prøv igjen» sender én gang og bruker samme fil.
- Fokus F6 → F7: overskriften har fokus etter at modalen er avmontert.
- Ugyldige svar: ikke-JSON, JSON som ikke passer, 200 med feil form, 502 med HTML → melding 6b; avvist `fetch` → melding 6a.
- Ren tekst: filnavn og forslagstittel med `<img onerror>` og `<b>` vises som tegn; ingen elementer opprettes.
- Uendret plan: ingen `POST`, `PUT` eller `DELETE` mot `/api/activities`, og planen i `App` er uendret etter forslag, ingen funn og hver feil.

**Acceptance Criteria:**
- Gitt `epics.md` › Story 3.3b, når kriteriene kontrolleres, så er de verifisert av automatiske tester, unntatt de manuelle under.
- Gitt den godkjente ordlyden i Design Notes, når 3.3b ferdigstilles, så står den ordrett i koden (unntatt eventuelt parkerte 1 og 2, som da står som åpne punkter med årsak).
- Gitt `npm run typecheck`, `npm test` og `npm run build`, så er alle grønne, og CI er grønn.

## Implementation Notes

**Planlegging 2026-12-06 (KI-agent: Claude Code; godkjent av Sebastian Byfuglien ved CHECKPOINT 1, «Approve and stop»):**
- `epic-3-context.md` var kompilert 2.12 og manglet ordlydskriteriet i 3.3b (5.12) og 403-presiseringen. Den er kompilert på nytt via workflowens mekanisme (subagent) og inneholder nå begge. Den nye filen er ikke committet. Merk: 403-presiseringen står bare i arkitektur-`.memlog.md` (Elias 2026-12-05), ikke i `ARCHITECTURE-SPINE.md` (AD-1 sier «avviser (403)»; AD-17 nevner den ikke). Spinen bør oppdateres av Elias; `epics.md` og denne specen gjelder foran konteksten.
- Lokal `_bmad/custom/config.user.toml` (gitignored) satt med `communication_language`; ikke en del av repoet.
- Ingen kode er skrevet og ingen tester kjørt.

**Implementering 2026-12-06 (KI-agent: Claude Code):**
- Nye filer: `client/src/analyse/` (`analyser.ts`, `AnalyseModal.tsx`, `AnalyseModal.css`, `Gjennomgang.tsx`) og `tests/client/AnalyseF6.test.tsx`. Endret: `client/src/App.tsx` (knapp i toppfeltet, F6-tilstand, gjennomgangstilstand; knappen skjules mens en gjennomgang er aktiv, siden 3.6 eier indikator og forklaring), `tests/client/App.test.tsx` (ny knapp i tabulatorrekkefølgen).
- Innarbeidet ordlyd: 4 (`server/http/host-check.ts`), 5 (`server/http/origin-check.ts`), 6a og 6b (`client/src/analyse/analyser.ts`), med tester i `tests/server/app.test.ts`, `tests/server/origin-check.test.ts` og `AnalyseF6.test.tsx`. Ordlyd 3 er uendret etter beslutningen.
- **Parkert:** ordlyd 1 (`DEMO_UNKNOWN_DOCUMENT`) og 2 (`ANALYSIS_BUSY`) i `shared/feilkoder.ts` og `tests/shared/feilkoder.test.ts`. Det foreligger ingen avklaring fra Elias om #34 i det KI-agenten kunne se; filene er ikke rørt. Står som åpent punkt til avklaringen kommer.
- Rekkefølge: koden ble skrevet før `AnalyseF6.test.tsx` (avvik fra «test først»; testene gikk grønt første gang og er ikke kontrollert mot mutasjon). Servertestene for 4 og 5 ble endret før koden.
- Kjørt (PowerShell; Git Bash med `/c/`-sti gir «failed to find the runner» i Vitest): `npm run typecheck` grønt, `npm run build` grønt, `npm test` grønt etter justering av tabulatorrekkefølgen i `App.test.tsx`.
- Ikke gjort: Sebastians manuelle kontroller under Verification (demo-dokumenter, Narrator, nettlesere) og CI.

**Videreføring 2026-12-08 (KI-agent: Claude Code, mandat fra Sebastian):**
- `origin/main` (#16–#41, inkl. #34) flettet inn (`55a4830`). Konflikter bare i dokumentasjon/status: `sprint-status.yaml` (3.1, 3.2, 3.3a = `done` fra main; 3.3b = `review`), `deferred-work.md` og `.logs/lars-tellef-risoy/issues.md` (begge sider beholdt), `README.md` (statussetningene slått sammen).
- Ordlyd 1 og 2 innarbeidet nå som #34 er merget. TDD: `tests/shared/feilkoder.test.ts` endret til ordrett godkjent tekst → RED (2 feilet, 9 bestått) → `shared/feilkoder.ts` → GREEN (11 bestått). Ingen andre meldinger endret.
- Supplerende regresjonstest for `ANALYSIS_TIMEOUT` (504) i `AnalyseF6.test.tsx`: serverens melding, «Prøv igjen» primær, samme fil sendes på nytt. Ikke TDD (grønn første gang).
- Oppfølging av TDD-avviket fra 2026-12-06 (koden skrevet før `AnalyseF6.test.tsx`): målrettet mutasjonskontroll, én mutasjon om gangen mot `AnalyseF6.test.tsx` og `App.test.tsx`, filen tilbakestilt etter hver. Drept (9): ingen vern mot dobbel aktivering, størrelsesgrense `>=`, `DEMO_UNKNOWN_DOCUMENT` med «Prøv igjen», serverfeil uten «Prøv igjen», årsak ikke koblet til knappen, filnavn ikke i fremdriften, filnavn ikke URL-kodet, tom forslagsliste gir F7, F7-overskrift uten fokus. Overlevde enkeltvis (3): Esc ikke sperret (`escSperret`) og `lukk()` uten vern overlever hver for seg fordi de er to lag av samme sperre; begge samtidig drepes («sperrer lukking og Esc»). `!svar.ok` i `analyser.ts` er ekvivalent for testede svar, siden 200 håndteres før; gjelder bare andre 2xx-statuser. Ingen nye tester lagt til. Klientens ventegrense (`ANALYSIS_CLIENT_WAIT_MS`) er fortsatt Elias' 4.2-F6 og ikke rørt.
- Avvik å føre: `epics.md` (Story 3.3a, [FORELØPIG]) sier at `DEMO_UNKNOWN_DOCUMENT` skal si at «ingen forslag er laget»; den godkjente ordlyden sier det ikke. Presisering fra UX-ansvarlig; `epics.md` er ikke endret.
- Kjørt (PowerShell): `npm run typecheck` grønt, `npm test` 59 filer / 1476 tester grønt, `npm run build` grønt. I Git Bash feiler Vitest («failed to find the runner») selv om testene er grønne i PowerShell; rotårsaken er ikke fastslått.
- Correct course 2026-12-08 (godkjent av Sebastian, revisjon 1): `epics.md` 3.3a har nå den godkjente ordlyden for `DEMO_UNKNOWN_DOCUMENT` (med «svaret inneholder ingen forslag») og `ANALYSIS_BUSY`. Øvrig [FORELØPIG]-merking av godkjent ordlyd står i `deferred-work.md`.
- Manuell verifikasjon 2026-12-08: se Verification › Resultat.
- `origin/main` med #37 (Story 4.3: bare Anthropic-adapteren og servertester) flettet inn (`0f78eaf`), uten konflikter. Etterpå: `npm run typecheck` grønt, `npm test` 62 filer / 1506 tester grønt, `npm run build` grønt. Den nye testen `klient-uten-html.test.ts` er grønn med 3.3b-klienten. Demo-adapteren er uendret, så de manuelle resultatene gjelder fortsatt.
- Fellesbasen `origin/integrasjon/base-3-3b` (`0d313b7`) flettet inn (`614b44a`). `App.tsx`: Lars' tilstand for meldingsstripe, F3–F5 og sletting beholdt, og 3.3b-tilstanden for F6/F7 lagt til. PR-diffen mot basen er bare 3.3b. Regresjon R1–R7: R1 automatisk (typecheck, 82 filer / 2276 tester, build); R2–R3 manuelt av Sebastian, OK; R4 automatisk i headless Edge (ingen overlapp eller rulling ved 1366/1440/1536 CSS-px, månedsnavigasjonen stabil, F6 innenfor vinduet ved 1366); R5–R6 dekket av eksisterende tester og R2; R7 ny supplerende regresjonstest for TEKNISK-03 (ikke TDD). Detaljer i protokollen (`G99-review-notes`). **UX-beslutning (Sebastian, UX-ansvarlig, 2026-12-08):** toppfeltet over to linjer ved ≤ 1536 CSS-px (F2 alltid; F1 i demo-modus fra 1440) godtas for v1. Plasseringen endres ikke, og det blir ingen correct course. Begrunnelse: alle funksjoner er tilgjengelige, ingenting overlapper, månedsnavigasjonen står stabilt, og det er ingen horisontal rulling. R1–R7 er godkjent av Sebastian. Testprotokoll med R4-metode og skjermbilder: `docs/testplan/3-3b-manuell-verifikasjon.md` og `docs/testplan/3-3b-r4/`.

## Spec Change Log

## Review Triage Log

| Funn | Kilde | Verdikt | Rute | Begrunnelse |
|---|---|---|---|---|
| `FILAVVISNING` testet for én kode | verification-gap | medium | patch | Test utvidet til alle seks koder. |
| Enter-repetisjon på «Last opp dokument» ikke testet | verification-gap | low | patch | Test lagt til. |
| `svar.text()`-brudd gir 6b i stedet for 6a | blind, edge | low | patch | Lesing flyttet inn i samme `try` som `fetch`; test lagt til. |
| `analyserDokument` kaster → F6 låst | edge | low | patch | `try/catch/finally` i `AnalyseModal` sørger for at `pagar` nullstilles. |
| Villedende kommentar «survives a change of view» | blind, edge | low | patch | Kommentar rettet. |
| `encodeURIComponent` kaster på ensomt surrogat | edge | false | avvist | `File.name` er USVString; jsdom og nettlesere erstatter surrogatet. Verifisert med test som ikke kunne reprodusere. |
| Ingen vei ut av F7; navigasjon i toppfelt virker på skjult visning | blind, edge | low | avvist (utenfor intensjon) | Spec (beslutning A, «Never») utelukker navigasjon, «Til årshjulet» og gjennomgangsindikator; hører til 3.6. |
| Ingen klientfrist / tastaturfelle; «avsluttes automatisk» er usant | blind | false | avvist | Beslutning i spec: ingen klientfrist i 3.3b; teksten er fastsatt i `epics.md` og gjelder serverens frist (AD-12). Ventegrense 130 s hører til 4.2. |
| Demo-merke mangler ved «ingen forslag» | blind | false | avvist | Matrisen krever demo-merke bare i F7. |
| To `h1` i F2 + F7 | blind | low | defer | Reell bare i F2 (månedsoverskriften ligger i toppfeltet). F7 er midlertidig; rettes i 3.6. |
| Hardkodede `px` i CSS | blind | false | avvist | 52 treff i 12 CSS-filer, i samsvar med eksisterende mønster. |
| «Planen er uendret» på alle host-avvisninger; gammel test | blind | false | avvist | Godkjent ordlyd (Design Notes); testene er oppdatert og grønne. |
| Ingen sjekk av tom fil/filtype på klienten | blind, edge | low | avvist | Ikke i kriteriene; serveren avviser og viser melding. Fix ville legge til grener. |
| Umerket ordlyd uten `[FORELØPIG]` | blind | low | avvist | Kun kommentarmarkering; ordlyd er ikke vedtatt, men markering endrer ingen atferd. |
| Feil annonseres med `role="status"` | blind | false | avvist | Matrisen krever aria-live (polite) i F6. |
| Enter-repetisjon på «Velg fil» / «Prøv igjen» | blind | low | avvist | `pagar` sperrer; ingen reproduserbar skade vist. |
| `kanProveIgjen` som komplement til `FILAVVISNING` | edge | false | avvist | Spec B: «Prøv igjen» ved alle feil som ikke gjelder selve filen. |
| Duplikate nøkler / blank tittel | edge | low | avvist | Server gir unike `id`; fallback «(uten tittel)» dekker tom tittel. |
| Tittel-fallback og demo-merkekilde utestet | verification-gap | low | avvist | Kosmetisk; F7 omarbeides i 3.4–3.5. |
| Tester med `setTimeout(0)` kan være tomme | blind | low | avvist | Negative påstander dekkes også av øvrige tester. |
| KI-logg mangler i diffen | blind | false | avvist | Føres etter økten (CLAUDE.md), ikke i diff. |
| Fokusrekkefølge i ekte nettleser | edge | maybe-false | manuell kontroll | Dekkes av Sebastians manuelle kontroll i Verification. |
| **Iterasjon 2: uavhengig `bmad-code-review` 2026-12-09** (fire lag: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor; diff `0d313b7...159bb36`; triage av Sebastian Byfuglien) | | | | |
| P1: 403 `VALIDATION_FAILED` i F6 er ikke testet | verification-gap | medium | patch | To rader (Host og Origin): meldingen ordrett, «Prøv igjen» og «Lukk», ingen kode. Mutasjon (403 → 6b) ble fanget. |
| P2: `aria-disabled`/`aria-describedby` under analysen er ikke testet | verification-gap | medium | patch | Påstander for «Analyser dokumentet» og «Velg fil» med årsaken «Analysen pågår.». Mutasjon (uten `aria-describedby`) ble fanget. |
| P3: «Lukk» fra F2 sjekker ikke at F2 er beholdt | verification-gap | low | patch | Testen sjekker at det ikke finnes noe hjul, og at månedsnavigasjonen vises. |
| P4: «planen i App er uendret» er ikke dekket | verification-gap, blind | low | patch | Testen venter på hvert utfall og sammenligner årshjulet før og etter. |
| P5: Testprotokollen er utdatert og har en tom tabell | acceptance | low | patch | Toppteksten er oppdatert, og den tomme tabellen er fjernet. |
| D1: `epic-3-context.md` er komprimert og avviker fra 3.3b (bl.a. «Prøv igjen») | acceptance | low | defer | Agentkontekst; `epics.md` styrer. Rettes ved neste kompilering (`deferred-work.md`). |
| D2: [FORELØPIG] i kommentaren til `MODEL_NOT_CONFIGURED` og i `deferred-work.md:303` | blind | low | defer | Samles i den eksisterende dokumentasjonsoppfølgingen i `deferred-work.md`. |
| D3: «Last opp dokument» er skjult, ikke synlig men utilgjengelig, under gjennomgang | acceptance | low | defer | Hører til 3.6 (UX-DR31). Ført som eget punkt i `deferred-work.md`. |
| 18 andre funn (BOM allerede fjernet i `49d69ae`, `id` som nummer, blank tittel, holdt Enter mot filvelgeren, serverens `message`, 403-tekster i `server/`, `fakeApi.ts`, `topbar.mjs`, spec-metadata, umerket mikrotekst o.a.) | alle | low/false | avvist | Begrunnelser i review-rapporten. Holdt Enter fra «Last opp dokument» mot filvelgeren er ikke reprodusert i nettleser. Rettelsen (`e.repeat`-sperre) kan tas i 3.10. |

## Design Notes

**«Planen er uendret».** Det finnes ingen felles melding i F6. Setningen står i hver tekst: `ANALYSIS_FAILED`, `MODEL_NOT_CONFIGURED`, `DEMO_UNKNOWN_DOCUMENT` og `ANALYSIS_BUSY` i dag, og i «Fant ingen aktiviteter …». `FILE_TOO_LARGE`, `TEXT_TOO_LONG` og de tre «kan ikke leses»-kodene har den ikke, og de beholdes (vedtatt ordlyd). En fast linje i F6 ville vært et nytt element og gitt gjentakelse; setningen holdes derfor per melding.

**Godkjent ordlyd** (Sebastian Byfuglien, UX-ansvarlig, 2026-12-06; ordrett, ikke endre). Kolonnen til høyre viser endringer fra Sebastians opprinnelige forslag og begrunnelse.

| # | Melding | Anbefalt tekst | Endring fra forslaget og begrunnelse |
|---|---|---|---|
| 1 | `DEMO_UNKNOWN_DOCUMENT` (422) | «Dokumentet støttes ikke i demo-modus. Planen er uendret. Velg et av de fiktive testdokumentene i mappen «testdata».» | La til «Planen er uendret.» (finnes i dagens tekst og i øvrige meldinger). Mappen `testdata/` finnes, så henvisningen er sann. |
| 2 | `ANALYSIS_BUSY` (409) | «En annen analyse pågår. Vent til den er ferdig, og velg «Prøv igjen». Planen er uendret.» | «dokumentanalyse» → «analyse» og «analysen» → «den» (PRD-ens ordliste og dagens kodetekst); la til «Planen er uendret.». |
| 3 | `MODEL_NOT_CONFIGURED` (503) | Uendret fra dagens tekst: «Analysen kunne ikke gjennomføres fordi språkmodellen ikke er satt opp. Se README for hvordan du setter modell og API-nøkkel. Planen er uendret. Demo-modus finnes for støttede testdokumenter.» | Anbefaler **ikke** «KI-modellen … Konfigurer …»: ordlisten bruker «språkmodellen», og setningen om demo-modus er godkjent av Sebastian 2026-11-22 (FR-20). Teksten er festet i `tests/shared/feilkoder.test.ts`, og #34 endrer samme fil. README beskriver `ANTHROPIC_MODEL` og `ANTHROPIC_API_KEY`. Ingen filendring, ingen konflikt med #34. |
| 4 | 403, avvist vert | «Forespørselen ble avvist fordi appen er åpnet på en annen adresse. Åpne appen på adressen terminalen viser, og prøv igjen. Planen er uendret.» | «riktig lokal adresse» sier ikke hvor brukeren finner den; terminalen viser den. Handlingen beholdt fra dagens tekst. |
| 5 | 403, avvist Origin | «Forespørselen ble avvist fordi den ikke kom fra appens egen side. Åpne appen direkte i nettleseren på adressen terminalen viser, og prøv igjen. Planen er uendret.» | Forklarer årsaken kort og henviser til adressen i terminalen, som i #4. Kode `VALIDATION_FAILED` for begge; klienten viser derfor teksten uendret. |
| 6a | Ingen forbindelse (klient) | «Analysen kunne ikke fullføres fordi appen ikke fikk kontakt med serveren. Kontroller at appen kjører, og prøv igjen. Planen er uendret.» | Delt i to: «kontroller at appen kjører» er riktig bare når `fetch` avvises. |
| 6b | Ugyldig serverrespons (klient) | «Analysen kunne ikke fullføres fordi svaret fra serveren ikke kunne leses. Prøv igjen. Planen er uendret.» | Ny. Serveren svarte, så vi påstår ikke at den ikke gjorde det. |

Meldingene 6a og 6b bor i klienten (`client/src/analyse/`), siden de ikke har noen feilkode. «Planen er uendret» er sant for alle seks: analyse-API-et har ingen tilgang til planen (`createAnalyzeRouter(analyse, demoMode)`), og begge 403-kontrollene avviser før noen rute kjører.

**403-meldingene på tvers av ruter.** `hostCheck` kjører på alle forespørsler (også sidene og statiske filer), og `originCheck` på alle `/api`-ruter, begge før noen handler. Meldingene 4 og 5 kan derfor også komme ved plan-henting (`App.feilmelding` legger til «Last siden på nytt for å hente planen igjen.») og ved lagring (kode `VALIDATION_FAILED`, ingen `details`; `lagringsutfall.ts` regner den som bekreftet feil, ikke ukjent utfall). «Planen er uendret» er sant i alle tilfellene, fordi forespørselen avvises før planen leses eller skrives. Konsekvens: i plan-henting blir teksten litt overlappende («prøv igjen» + «Last siden på nytt»), og lagringsskjemaet viser sin egen tekst. 3.3b endrer ingen av disse; kontrolleres ved review og i 1.5/2.5 sine egne ordlydsvedtak. Ordlyden i 6a og 6b brukes aldri der.

**Fokus.** `Modal` setter fokus på utløseren i cleanup. Ved forslag skal overskriften i F7 få fokus etter dette; ved «Lukk» skal knappen få det.

## Verification

**Commands:**
- `npm run typecheck` -- expected: ingen feil
- `npm test` -- expected: alle tester grønne, uten nett og API-nøkkel
- `npm run build` -- expected: klienten bygges

**Manual checks (resultat noteres i Implementation Notes; ikke verifisert før det):**
- Sebastian: `npm run demo`; last opp `testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx` (forslag), `TEKNISK-02_Orientering_uten_aktiviteter_FIKTIV.docx` (ingen forslag), `TEKNISK-01_Skannet_oppslag_FIKTIV.pdf` (avvist) og et ukjent dokument (`DEMO_UNKNOWN_DOCUMENT`); kontroller fokus, Esc under analyse og at planen er uendret.
- Sebastian: skjermleser (Narrator) annonserer fremdrift og resultat; synlig fokus og kontrast i F6 (sjekkliste i 3.10).
- Nettlesere: Edge og Chrome (testes), Firefox stikkprøve.

**Resultat 2026-12-08 (Sebastian, manuelt; ført av KI-agenten etter Sebastians rapporterte resultater):** gjennomført uten bekreftede avvik. `npm run demo`, `data/plan.json` fantes ikke før testingen og ble ikke opprettet. Kontrollert: F6 fra F1 og F2; TEST-01–04 (12 forslag hver, status 200, F7 med fokus på overskriften, demo-merket, ingen `POST /api/activities`); TEKNISK-02 (ingen aktiviteter); TEKNISK-01 (422, avvist); ukjent fiktivt dokument (422, godkjent ordlyd ordrett); ingen forbindelse (6a) og «Prøv igjen» etter omstart; Esc under analyse og etter resultat; fokusretur og fokusfelle; Narrator i Edge; Edge, Chrome 158.0.8127.108, Firefox 162.0 (stikkprøve); 1920 × 1080 ved 125 %. Fokusring på F7-overskriften vises bare ved tastaturbruk (`:focus-visible`, UX-DR3); fokus er bekreftet med `document.activeElement` ved musebruk. Tab fra F7-overskriften går til nettleseren, fordi F7 ikke har flere fokuserbare elementer (vei ut hører til 3.6). Bare automatisk dekket: `ANALYSIS_BUSY`, `ANALYSIS_TIMEOUT`, `ANALYSIS_FAILED`, `MODEL_NOT_CONFIGURED`, 413/415, ugyldig svar (6b), dobbel aktivering. Begrensninger: Edge-versjonen er ikke notert, Narrator-opplesningen er ikke transkribert, fokusobservasjonen i ett gjennomløp (Tab til årsvelgeren) har ikke fastslått årsak, og skjermbildene ligger utenfor repoet. Protokoll: `docs/testplan/3-3b-manuell-verifikasjon.md`.

**Statusnotat 2026-12-13 (Elias, KI-assistert):** `done` fra 2026-12-12 er trukket tilbake til `in-review` / `review`. Grunn: FR-20 krever at feilmeldingene også ved analyse uten analysefeilkode (ingen forbindelse 6a, uleselig svar 6b og `INTERNAL_ERROR`) har informasjon om demo-modus. Det mangler på `main`; rettingen er PR #78 (Lars, ordlyden godkjent av Sebastian 2026-12-13, B8), og den er ikke merget eller verifisert integrert ennå. Storyen settes til `done` først når #78 er merget og verifisert på `main`, og statusen settes av workflowen (ikke for hånd). Øvrige grunnlag (uavhengig `bmad-code-review` 2026-12-09, manuell verifikasjon R2/R3, D3 rettet i #57) er uendret.

## Ferdigstilling 2026-12-14

KI-logg for byggeøkten 06.12 mangler; unntak vedtatt av alle tre. Ikke rekonstruert.

Besluttet av Lars Tellef Risøy (og gruppen der det står). Endelig først etter godkjent PR fra et annet medlem, bekreftelse av unntakene og grønn CI. Grunnlag: `statusavstemming-2026-12-14.md`.
