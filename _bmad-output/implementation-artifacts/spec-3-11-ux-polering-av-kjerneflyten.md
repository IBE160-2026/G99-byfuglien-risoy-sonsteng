---
title: 'Story 3.11: UX-polering av kjerneflyten'
type: 'feature'
created: '2026-12-12'
status: 'ready-for-dev'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-11-ux-polering.md'
  - '{project-root}/_bmad-output/implementation-artifacts/story-3-11-gjennomforing.md'
---

> **Prosessavvik (må ikke skjules):** Denne specen er skrevet **etter** at implementasjonen var gjennomført (11.–12.12.2026, commits `6b9bd1c`…`735daa3`, se `story-3-11-gjennomforing.md`). `bmad-build` ble ikke kjørt som workflow før eller under implementasjonen; implementasjonen fulgte Lars' gjennomføringsmandat med test først. Specen er opprettet 12.12.2026 for å kunne kjøre `bmad-build` (kontroll og ferdigstilling) og `bmad-code-review` mot den eksisterende implementasjonen. Ingen historiske resultater er konstruert: tallene under «Verification» er målt 12.12.2026. **Checkpoint 1 (godkjenning av intensjonen) er ikke gjennomført og krever et gruppemedlem/Lars.** Statusen står som `draft` til det er gjort. *(Gjaldt 12.12; se tilleggene under.)*
>
> **Tillegg 13.12.2026:** Lars valgte alternativ A; intensjonen ble utvidet til P01–P08 etter implementering. `bmad-build` ble kjørt fra steg 1 den 13.12, altså etter implementasjonen; det dokumenterer ikke at workflowen ble fulgt under utviklingen. Lars godkjente Checkpoint 1 («Approve and continue») 13.12.2026, med presiseringene i Spec Change Log. Grensen på 1 600 tokens er en anbefaling (`workflow.md`: «Neither limit is a gate»), og specen beholdes hel.

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Gjennomgangen (F7/F8) og skjemaene har dupliserte tabulatorstopp i årsvelgeren, lange feltmeldinger, svak visuell behandlingsstatus, problemmerker på avviste forslag, nøytrale Godkjenn/Avvis-knapper, én manuell overgang for mye til oppsummeringen og doble statusmeldinger. Manuell utprøving 12.12 viste dessuten ulike piler og ulik fokusatferd i års- og månedsvelgeren, usikkerhetsmerke på godkjente forslag i oversikten, ingen direkte vei til neste ubehandlede forslag, og en høy F7-topp og lite oversiktlig F8.

**Approach:** Ni avgrensede UX-endringer (UX-01…UX-09) etter Sprint Change Proposal 2026-12-11 (godkjent av Lars Tellef Risøy som grunnlag for gjennomføring på separat branch, ikke formelt vedtatt av gruppen) og AC i `epics.md › Story 3.11`. UX-08 ligger i egne commits (`448dc54`, `05f8717`) som kan reverseres, men reversering etter P01–P08 kan kreve manuell konfliktløsning. Sluttjusteringene P01–P08 (Lars' manuelle utprøving 12.12.2026) harmoniserer års- og månedsvelgeren, beholder fokus på månedsknappen, skjuler «? Usikker» i oversikten for godkjente forslag, legger til «Neste ›», og gjør F7-toppen og F8 mer kompakte og lesbare. P01–P08 ble tatt inn i intensjonen etter at de var implementert.

## Boundaries & Constraints

**Always:** Ingen endring av `gyldig`/`feltstatus.status` fra `valider()` (bare `arsak`-tekst); `shared/` eier regler og meldinger; farger bare via tokens i `global.css`; oransje bare til tastaturfokus; farge aldri eneste informasjonsbærer; ren tekst (aldri `dangerouslySetInnerHTML`); ingen lagring før «Fullfør og lagre»; test først for automatisk testbare AC. Alle tidligere krav om individuell godkjenning, validering, kildeverifisering og eksplisitt fullføring og lagring gjelder uendret.

**Never:** Nye avhengigheter; endring av PRD/MVP, valideringsregler, vilkår for godkjenning eller lagring; ny kontroll for direkte årsvalg; endring av månedsnavigeringen utover (a) samme piltegn og knappestruktur som i årsvelgeren (P01–P02) og (b) at fokus blir stående på knappen etter månedsbytte, med ny måned meldt i en usynlig live-region (P03) – månedsrekkefølge, årsskifte, hvor man kan navigere og «Til årsvisning (ÅÅÅÅ)» er uendret, og tastaturbetjeningen i månedsvelgeren er uendret utover fokusendringen i (b) (P03); automatisk lagring; formell gruppegodkjenning registrert på vegne av andre.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|----------|--------------|---------------------------|
| Siste forslag behandlet | ett ubehandlet igjen, ingen godkjente med blokkerende feil | F8 åpnes, fokus på «Oppsummering», én live-melding om siste handling, «N godkjent · M avvist» |
| Alle avvist | alle forslag avvist | F8: «0 aktiviteter lagres», «Fullfør» lagrer ingenting |
| Godkjent med blokkerende feil | godkjent forslag får tomt obligatorisk felt | F8 åpnes ikke; «Gå til oppsummering» sperret med årsak |
| Retur og omgjøring | «Tilbake til gjennomgangen», så endring | Blir i F7; ingen ny automatisk overgang |
| Avvist forslag | forslag med problemfelt avvises | Ingen problemmerker i oversikten; detaljvisning og Godkjenn-sperre uendret |
| For lang merknad | > 5 000 tegn | Melding om at den må kortes ned eller fjernes; aldri automatisk forkortet |
| Bytte måned med knapp | Enter/klikk på forrige/neste måned, også over årsskifte | Fokus blir på samme knapp; ny måned meldes én gang i en usynlig live-region |
| Godkjent usikkert forslag | forslag med usikkert felt godkjennes | Oversikten viser ikke «? Usikker»; detaljvisningens feltmerknad står |
| «Neste ›» | andre ubehandlede finnes | Neste ubehandlede blir aktivt (ellers fra begynnelsen); behandlingsstatus er uendret og redigeringer beholdes; ingenting lagres, og F8 åpnes ikke |
| «Neste ›» uten andre ubehandlede | bare det aktive er ubehandlet, eller ingen | Knappen er utilgjengelig med synlig årsak |
| Behandlingsvalg | godkjenn eller avvis | Statusoversikt og fremdriftslinje oppdateres; meldingen etter valget er den ene kunngjøringen (telleren er ikke live-region) |

</frozen-after-approval>

## Code Map

- `client/src/arshjul/Arvelger.tsx`, `client/src/aktivitet/felter/Datofelt.tsx` -- UX-01, UX-03
- `shared/valider.ts`, `client/src/aktivitet/felter/Feltmelding.tsx`, `Feltramme.tsx`, `client/src/analyse/gjennomgangsberegning.ts` -- UX-02
- `client/src/analyse/{Behandlingsikon,Forslagsoversikt,AktivtForslag,Gjennomgang}.tsx`, `Gjennomgang.css`, `client/src/styles/global.css` -- UX-04, 05, 06, 09
- `client/src/analyse/automatiskOppsummering.ts`, `client/src/App.tsx`, `client/src/fullforing/Oppsummering.tsx` -- UX-08
- `client/src/felles/{Chevron.tsx,Periodeknapp.css}`, `client/src/maned/Manedsnavigasjon.{tsx,css}` -- P01–P03
- `client/src/analyse/Forslagsoversikt.tsx` (`visteMerker`) -- P04
- `client/src/analyse/{gjennomgangsberegning,gjennomgangstilstand}.ts` (`nesteAndreUbehandlede`, `nesteForslag`), `AktivtForslag.tsx` -- P05
- `client/src/fullforing/Oppsummering.{tsx,css}` -- P06, P07
- `client/src/analyse/{Gjennomgang,Gjennomgangsteller}.tsx` -- P08
- DESIGN.md, EXPERIENCE.md, epics.md -- forslag merket «Story 3.11»
- Ikke endre: `shared/` utover `arsak`-tekst; lagrings- og valideringsvilkår; `client/src/analyse/analyser.ts` (kom fra `main`, #66, ikke en del av 3.11)

**Diffgrunnlag (kontrollert 13.12.2026):** Story 3.11 starter etter `daad55e` (ingen 3.11-commits før den). `daad55e..HEAD` inneholder også #62, #31, #69 og #66 fra `main`. Bare storyens egne endringer: `git diff origin/main...HEAD` (merge-base `c73ddd1`; 44 filer under `client/`, `server/`, `shared/`, `tests/`).

## Tasks & Acceptance

**Execution:**
- [x] UX-01…UX-09 -- implementert og testet (se Implementation Notes); ikke implementert på nytt av denne workflowen
- [x] P01…P08 -- implementert og testet 12.12.2026 (`66caa25`…`1bdb4d1`, rettelser `886d3b8`) som sluttjusteringer etter Lars' manuelle utprøving; lå 12.12 utenfor den frosne blokken, som 13.12 er utvidet etter Lars' alternativ A. AC står i `epics.md › Story 3.11` (blokken «Sluttjusteringer P01–P08»)
- [ ] `client/src/`, `shared/valider.ts`, `tests/` -- kontroller hvert AC mot kode og faktisk test (fil og testnavn); ingen ny implementering -- funksjonen finnes
- [ ] `spec-3-11-…md` -- før tabell AC → kode → test → resultat (dekket / delvis / ikke dekket / manuell) -- sporbarhet
- [ ] Repo-rot -- kjør `npm run typecheck`, `npm test`, `npm run build` på gjeldende HEAD og noter commit -- eldre tall er historiske
- [ ] Ved avvik: rett bare faktiske tekniske feil mot dette spec-et, med test først (Lars 13.12; funksjons- og designfrys gjelder ellers). Alt annet rapporteres til Lars
- [ ] Formell `bmad-code-review` i fersk økt -- gjenstår
- [ ] Manuell verifikasjon (kontrast/fokus Edge og Chrome 1920 × 1080, skjermleser, tastaturflyt, ikoner) -- gjenstår, resultat noteres i `story-3-11-gjennomforing.md`

**Acceptance Criteria:** UX-01…UX-09 som i `epics.md › Story 3.11` (ikke kopiert). Leddet «månedsnavigeringen er uendret» i UX-01 leses med avgrensningen i «Never» (P01–P03). P03–P05 og P08 har også rader i matrisen. For P01–P08:
- Given års- og månedsvelgeren, when de vises, then de har samme chevron-SVG, avstand og knappestruktur, med uendrede tilgjengelige navn (P01, P02)
- Given et bytte med månedsknapp, when måneden vises, then fokus blir på knappen; ved åpning eller annet bytte får tittelen fokus (P03)
- Given et godkjent forslag med usikkert felt, when oversikten og detaljen vises, then merket er skjult bare i oversikten (P04)
- Given redigerte felt i et ubehandlet forslag, when «Neste ›» velges, then redigeringene beholdes, ingenting lagres og F8 åpnes ikke (P05)
- Given F8, when den vises, then «N godkjent · M avvist» har ikoner og statustokens, og tellelinjen for lagring beholdes (P06)
- Given smal bredde, when F8 vises, then knappene brytes med konsistent avstand (P07)
- Given F7, when den vises, then overskrift, dokumentnavn, statusoversikt og 4 px fremdriftslinje (`aria-hidden`, samme tellinger) står kompakt øverst, telleren er ikke live-region, og demo-merke og «Gå til oppsummering» er uendret (P08)

**Manuelle kriterier** (ikke verifisert før resultat er notert; hvordan: `story-3-11-manuell-testprotokoll.md`; hvem: et gruppemedlem, UX-vurdering Sebastian): synlig fokus og Narrator (A1–A9), utseende og smal bredde (B1–B4, B8, B14), alle avvist (C1–C3), kontrast (D1–D5).

## Implementation Notes

Skrevet etterskuddsvis 12.12.2026. AC → automatisk dekning (testfiler): UX-01 `Arvelger.test.tsx`, `App.test.tsx`; UX-02 `valider-semantikk.test.ts` (20 tilfeller, `gyldig`/status uendret), `valider.test.ts`, `aktivitetsfelter.test.tsx`, `NyAktivitetModal`/`RedigerAktivitet`-tester, server-tester; UX-03 `aktivitetsfelter.test.tsx` (SVG, `aria-hidden`, navn, 44 px); UX-04/05/06 `Gjennomgang.test.tsx` (blokk «Story 3.11 …»), `design-tokens.test.ts`; UX-07 `Gjennomgang.test.tsx` (kun tester, ingen kodeendring); UX-08 `AutomatiskOppsummering.test.tsx` (8), justerte `FullforingIApp`/`ForkastIApp`; UX-09 `Gjennomgang.test.tsx`. Presiseringer R1–R6 og beslutninger B1–B5 står i `story-3-11-gjennomforing.md`. Nettleserkontroll i Edge headless 12.12.2026 (årsvelger, fokusring, farger, feltmelding, UX-08-flyt) er notert der; skjermleser og Chrome er ikke verifisert.

## Spec Change Log

2026-12-12 (Claude Code, utenfor frosset blokk): lagt til oppgave-linje for P01–P08, review-notat og verifikasjon på `517f6b5`. Frosset intent er ikke endret.

2026-12-13 (menneskelig reforhandling, Lars: alternativ A): frosset blokk endret etter `story-3-11-checkpoint1-grunnlag.md` avsnitt 3.1–3.4 (Problem, Approach, Always, Never, fem nye matriserader), etter at P01–P08 var implementert. Utenfor blokken: Code Map, diffgrunnlag, oppgaver og G/W/T for P01–P08.

2026-12-13 (Lars, ved godkjenning av Checkpoint 1): knappenavnet i «Never» rettet til «Til årsvisning (ÅÅÅÅ)»; tastaturleddet avgrenset til månedsvelgeren; merket at reversering av UX-08 kan kreve manuell konfliktløsning; matrisen sier uttrykkelig at «Neste ›» verken endrer behandlingsstatus eller forkaster redigeringer. UX-01 i `epics.md` harmonisert med P01–P03.

## Review Triage Log

Uavhengig kodegjennomgang (separat agent, fersk kontekst, **ikke** `bmad-code-review`-workflowen) før 12.12.: ingen kritiske funn; ett viktig (foreldet F8-melding, rettet i `05f8717`); flere mindre (B1, B4 m.fl.). Formell workflow gjenstår.

## Verification

**Ny verifikasjon på gjeldende HEAD:** ikke kjørt; gjøres etter Checkpoint 1. Tallene under er historiske.

**Etter P01–P08 (12.12.2026, `517f6b5`):** `npm run typecheck` grønn, `npm run build` grønn, `npx vitest run` 98 filer / 2596 tester grønne; ren klone fra GitHub (Node 24.19.0, `npm ci`, uten `.env`) samme resultater; CI Node 24 og 26 grønn. Se `story-3-11-gjennomforing.md` kap. 9–10.

**Historisk – Commands (målt 12.12.2026 på `735daa3`):**
- `npm run typecheck` -- grønn
- `npx vitest run` -- 97 filer / 2565 tester grønne
- `npm run build` -- grønn
- Revert av `05f8717` + `448dc54` i isolert klone: typecheck, build og 96 filer / 2557 tester grønne

**Manual checks:** `story-3-11-gjennomforing.md` kap. 6 (16 tester i fire grupper). Ikke markert verifisert før resultat er notert.
