---
title: 'Story 3.6: Gjennomgangen holdes aktiv på tvers av visninger'
type: 'feature'
created: '2026-12-09'
status: 'done'
baseline_commit: '518d3594922df739944fa3fd6d5dd39802d5827b'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-3-5-redigere-godkjenne-og-avvise-forslag.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** F7 har ingen vei ut. Mens en gjennomgang er aktiv, virker årsvelgeren og månedsnavigasjonen på en skjult visning, F7 har to `h1` sammen med F2, og «Last opp dokument» er skjult i stedet for utilgjengelig med forklaring. Troppssjefen kan ikke sjekke planen midt i gjennomgangen.

**Approach:** `App` får én tilstand som sier om F7 vises. Gjennomgangstilstanden er uendret og delt med 3.7b og 3.8. F7 får «← Til årshjulet» i toppfeltet, og F1 og F2 får en gjennomgangsindikator med «Gå til gjennomgangen». «Last opp dokument» er synlig og utilgjengelig med synlig årsak knyttet til knappen. Alt følger EXPERIENCE.md og F7-mocken.

**CHECKPOINT 1 (Sebastian, 2026-12-09): «Godkjenn og fortsett».** Hele specen beholdes.

**Beslutninger (Sebastian Byfuglien, 2026-12-09, grunnlaget godkjent i tråd med UX-mocken; mindre presiseringer delegert):**
- F7 er den eneste visningen med sitt eget toppfelt, som i F7-mocken: tittelen, «← Til årshjulet», «Vis alle forslag (M)» og telleren. Årsvelger, månedsnavigasjon, «Ny aktivitet» og «Last opp dokument» vises ikke i F7. Dermed er det én `h1`, og årsbytte skjer i F1.
- «← Til årshjulet» gir F1 for kalenderåret som var valgt i F1 (`valgtAr` endres ikke), også når gjennomgangen ble åpnet fra F2. Fokus går til hjulet. «Gå til gjennomgangen» gir F7 med fokus på overskriften. Gjennomgangstilstanden og `oversiktSkjult` rører vi ikke.
- Teksten er «Gjennomgang pågår: N av M forslag gjenstår» [FORELØPIG]. N er antall ubehandlede, og M er alle forslag. Årsaken ved «Last opp dokument» er «Opplasting er sperret mens en gjennomgang pågår. Fullfør eller forkast gjennomgangen først.» (ordrett fra `epics.md`).
- Kalenderårsbytte under gjennomgang skjer bare i F1 med den vanlige årsvelgeren, og den påvirker aldri gjennomgangen.

## Boundaries & Constraints

**Always:** Akseptansekriteriene i `epics.md` › Story 3.6 er bindende. Visningsbytte skjer via tilstand i `App` (AD-2), uten router. `GjennomgangTilstand` og `Gjennomgang`-grensesnittet utvides ikke (3.7b og 3.8 bygger på dem; `onForkast` fra #48 er uendret). Indikatoren er i full bredde under toppfeltet, kan ikke lukkes, og tabulatorrekkefølgen er toppfelt → indikator → hovedinnhold. Teksten er i et aria-live-område som finnes før teksten settes (`Statusomrade`). «Last opp dokument» bruker `utilgjengelig()` (`aria-disabled` + `aria-describedby`), kan fortsatt få fokus og gjør ingenting ved klikk. Hjulet og månedsvisningen viser bare lagret plan. Ingenting fra gjennomgangen lagres på serveren eller i nettleserlagring. Farger og avstander bare via CSS-variabler, og oransje bare til tastaturfokus.

**Never:** Ingen ny tilstandsmodell, ingen router, ingen duplisering av `Gjennomgangsteller` eller `Gjennomgang`. Ingen endring i `server/`, `shared/` eller `GjennomgangTilstand`. Ingen oppsummering (3.7b) og ingen forkastingsdialog (3.8). Ingen nye feilkoder.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| F7 → F1 | Aktiv gjennomgang, «← Til årshjulet» | F1 for `valgtAr`, indikatoren «Gjennomgang pågår: 8 av 15 forslag gjenstår», fokus på hjulet | N/A |
| F7 fra F2 | Gjennomgangen åpnet mens F2 (mars 2027) var vist | «← Til årshjulet» gir F1 (ikke F2) | N/A |
| Tilbake | «Gå til gjennomgangen» i F1 eller F2 | F7 med samme aktive forslag, redigerte felt, behandling og skjult/synlig oversikt, fokus på overskriften | N/A |
| Indikator i F2 | Aktiv gjennomgang, F2 vises | Samme indikator, uten lukkeknapp | N/A |
| Teller | Et forslag godkjennes i F7, og F1 åpnes | N minker. Teksten annonseres i aria-live | N/A |
| Ingen forslag igjen | Alle behandlet | «Gjennomgang pågår: 0 av M forslag gjenstår», indikatoren står | N/A |
| Hjulet | Godkjente forslag finnes | Antallene i hjulet og F2 er uendret (bare lagrede aktiviteter) | N/A |
| Opplasting | Aktiv gjennomgang i F1/F2 | «Last opp dokument» synlig, `aria-disabled`, årsaken synlig og knyttet til knappen. Klikk og Enter åpner ikke F6 | Ingen analyse kan startes |
| Årsbytte | Årsvelgeren i F1 endres under gjennomgangen | F1 viser det nye året. Gjennomgangen er uendret ved retur | N/A |
| Omlasting | Aktiv gjennomgang, `App` monteres på nytt | Ingen gjennomgang, ingen indikator, «Last opp dokument» tilgjengelig | N/A |
| Lagring | Gjennomgang aktiv | Ingenting skrives til `localStorage`, `sessionStorage`, IndexedDB eller serveren | N/A |

</frozen-after-approval>

## Code Map

- `client/src/App.tsx` -- nytt `visGjennomgang` (boolean, startes ved `startGjennomgang`, og settes til false ved «Til årshjulet»). Hovedinnholdet velges nå av `gjennomgang !== null && visGjennomgang`. Toppfeltet i F7 bruker bare `app-header__product`, «← Til årshjulet», «Vis alle forslag» og telleren; årsvelger, månedsnavigasjon, «Ny aktivitet» og «Last opp dokument» vises ellers som i dag. Indikatoren rendres rett etter `<header>` når `gjennomgang !== null && !visGjennomgang`. `forkastGjennomgangen` (fra #48) må fortsatt sette begge til null/false ved konflikt.
- `client/src/analyse/Gjennomgangsindikator.tsx` (ny) -- «Gjennomgang pågår: N av M forslag gjenstår» i `Statusomrade`, pluss «Gå til gjennomgangen» (`button--secondary`). Tar `behandling` og `onGaTil`.
- `client/src/analyse/Gjennomgang.css` eller ny `Gjennomgangsindikator.css` -- full bredde, bare tokens fra `global.css`.
- `client/src/analyse/gjennomgangsberegning.ts` -- `telling()` finnes; N = `ubehandlet`, M = summen.
- `client/src/felles/utilgjengelig.ts` -- mønsteret for «Last opp dokument».
- `client/src/arshjul/Arshjul.tsx` -- måler det som står over hjulet (toppfelt og meldingsstripe). Indikatoren må med i målingen, ellers overlapper hjulet. Kontrolleres ved 1366 og 1920 px.
- `tests/client/` -- ny `GjennomgangPaTvers.test.tsx` (App-nivå, falske `/api`-svar, mønster fra `AnalyseF6.test.tsx`). Eksisterende 3.3b–3.5-tester som forutsetter at «Last opp dokument» mangler under gjennomgang, oppdateres, og hvert endret testnavn føres i Implementation Notes.
- Ikke endre: `GjennomgangTilstand`, `gjennomgangstilstand.ts`, `AktivtForslag.tsx`, `server/`, `shared/`.

## Tasks & Acceptance

**Execution (test først; RED noteres i Implementation Notes):**
- [x] `tests/client/GjennomgangPaTvers.test.tsx` -- skriv testene for hele matrisen først og se dem feile av riktig grunn: F7 → F1 → F7 bevarer aktivt forslag, felt, behandling og skjult oversikt; indikatortekst og N/M; hjulet uten forslag; opplasting sperret med årsak; F2-indikator; én `h1`; årsbytte; ny montering av `App`; ingen skriving til nettleserlagring (spion på `Storage`) eller `/api`.
- [x] `client/src/App.tsx`, `client/src/analyse/Gjennomgangsindikator.tsx`, CSS -- implementer til grønt.
- [x] Oppdater berørte eksisterende tester. Alle F4/F1/F2-tester er grønne.

**Acceptance Criteria:**
- Gitt en aktiv gjennomgang, når nettverkskallene kontrolleres etter navigasjon mellom F7, F1 og F2, da er ingen kall sendt til `/api/activities`, `/api/review/commit` eller `/api/analyze`.
- Gitt endringen, når `npm run typecheck`, `npm test` og `npm run build` kjøres, da er alle grønne.

## Implementation Notes

- RED: `tests/client/GjennomgangPaTvers.test.tsx` skrevet først; 11 av 12 feilet (manglet «← Til årshjulet», indikator, årsvelger vistes i F7).
- Endret eksisterende test: `AnalyseF6.test.tsx` › «forslag: F6 lukkes, F7 viser overskrift …» (kommentaren: ingen opplastingsknapp i F7; assertion uendret).
- `Arshjul.tsx` er uendret: den måler `getBoundingClientRect().top` etter hver rendering, så indikatoren regnes med automatisk. Manuell kontroll ved 1366/1920 px gjenstår.

## Spec Change Log

## Review Triage Log

| Funn | Kilde | Verdikt | Rute | Begrunnelse |
|---|---|---|---|---|
| «Til årshjulet» fra F2 er bare testet med standardåret | verification-gap | medium | patch | Testen bytter først til 2025 og forventer «Årshjul 2025» etter returen. |
| Fokus faller til body når planen ikke er hentet (F7 → F1 uten hjul) | edge | low | defer | Tab fra toppen når indikatoren og knappen. Rettelsen krever en ny fokusvei, siden «Ny aktivitet» ikke finnes i F7. Ført i `deferred-work.md`. |
| Indikatoren annonserer ikke endret N (montert først i F1/F2) | blind, edge, verification-gap | false | avvist | `Statusomrade` monteres tom og får teksten etterpå, så teksten annonseres ved hver visning. N endres bare i F7, der indikatoren ikke vises. Kommentaren i komponenten er i samsvar med dette. |
| Årsaken «Fullfør eller forkast …» peker på handlinger som ikke finnes ennå | blind | false | avvist | Ordlyden er ordrett fra `epics.md` (3.6). Fullføring og forkasting leveres av 3.7b og 3.8. |
| `OPPLASTING_SPERRET` uten [FORELØPIG] | blind | false | avvist | Teksten er ordrett fra et vedtatt AC, ikke foreløpig. |
| `visGjennomgang` nullstilles ikke når gjennomgangen avsluttes | blind, edge | low | avvist | Er avklart i Design Notes: den settes ved start, og 3.8 nullstiller den i `forkastGjennomgangen`. Ingen vei til en stale verdi i denne storyen. |
| «0 av 0 forslag» | blind, edge | false | avvist | `startGjennomgang` krever minst ett forslag. |
| `sistBesokt`/`tabulatormaned` er uendret etter «Til årshjulet» | edge | low | avvist | Hjulet markerer sist besøkte måned, som er ønsket etter F2. |
| Andre veier til `setAnalyseApen` | edge | false | avvist | Det finnes én vei (knappen), og den er sperret under gjennomgang. |
| Indikator uten landemerke eller navn | blind | low | avvist | Teksten er selve navnet, og `role="status"` gir riktig opplesning. |
| Toppfeltet kan bli trangt ved smale bredder | blind | maybe-false | avvist | Toppfeltet har `flex-wrap`. Settes av manuell kontroll ved 1366 og 1920 px (Verification). |
| Posisjonsbaserte spørringer i testene, uparentesert filter, utydelig test | blind | low | avvist | Samme mønster som eksisterende tester. Ingen feil. |

## Design Notes

`visGjennomgang` er en visningsvelger, ikke en del av gjennomgangen. Den ligger i `App` ved siden av `vistManed`, så Lars og Elias beholder `GjennomgangTilstand` uendret. Når #48 (3.8) merges, nullstiller `forkastGjennomgangen` også `visGjennomgang`. Når 3.7b kobles inn, går F8 og «Til årshjulet» fra F8 gjennom samme to tilstander.

## Verification

**Commands:**
- `npm run typecheck`, `npm test`, `npm run build` -- grønne

**Manual checks (Sebastian, føres med resultat før `done`):**
- Edge/Chrome ved 1366 og 1920 px: hjulet overlapper ikke indikatoren, og tabulatorrekkefølgen er toppfelt → indikator → innhold.
- Narrator: indikatorteksten annonseres når N endres, og årsaken ved «Last opp dokument» leses opp.

**Resultat 2026-12-10 (Sebastian, manuelt på #58-bygget `e2ae060`; ført inn av KI-agenten fra `docs/testplan/manuell-kontrollrunde-2026-12-10.md`):** M1 (Edge og Chrome ved 1366 og 1920 CSS-px: hjulet overlapper ikke indikatoren, tabulatorrekkefølgen er riktig), M2 (D3: «Last opp dokument» synlig, utilgjengelig, årsak knyttet med `aria-describedby`) og M3 (Narrator annonserer ny N og leser opp årsaken) er **OK**. PR #57 er merget med Approve fra Lars (10.12.2026) og grønn CI. Story 3.6 står som `review` i `sprint-status.yaml`: de manuelle kontrollene er gjort, men en uavhengig `bmad-code-review` er ikke gjennomført. Storyen settes til `done` først når den og øvrige kvalitetsporter er oppfylt (BMAD-workflow, ikke for hånd). Det er ikke kjørt noen ny manuell kontroll siden 2026-12-10.
