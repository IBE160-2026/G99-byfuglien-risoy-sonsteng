---
title: 'Story 3.11: UX-polering av kjerneflyten'
type: 'feature'
created: '2026-12-12'
status: 'done'
baseline_commit: '5c7b1399e4390a55cb81543dfd873db7ad9bb202'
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
- [x] `client/src/`, `shared/valider.ts`, `tests/` -- kontroller hvert AC mot kode og faktisk test (fil og testnavn); ingen ny implementering -- funksjonen finnes
- [x] `spec-3-11-…md` -- før tabell AC → kode → test → resultat (dekket / delvis / ikke dekket / manuell) -- sporbarhet
- [x] Repo-rot -- kjør `npm run typecheck`, `npm test`, `npm run build` på gjeldende HEAD og noter commit -- eldre tall er historiske
- [x] Ved avvik: rett bare faktiske tekniske feil mot dette spec-et, med test først (Lars 13.12; funksjons- og designfrys gjelder ellers). Alt annet rapporteres til Lars

**Utenfor denne kjøringen (menneske eller fersk økt, ikke utført):** formell `bmad-code-review`; manuell verifikasjon (kontrast/fokus Edge og Chrome 1920 × 1080, skjermleser, tastaturflyt, ikoner), resultat noteres i `story-3-11-gjennomforing.md`.

**Rammer for kjøringen:** funksjonen er implementert; ikke bygg den på nytt og ikke beskriv verifikasjonen som test først. Ikke commit, push, merge eller endre `sprint-status.yaml`, frosset blokk eller historiske resultater. Merk verifikasjonstester som legges til etterpå som skrevet etter implementasjonen. «Les diffen» betyr også `git diff origin/main...HEAD`, fordi `baseline_commit` ligger etter implementasjonen.

**Acceptance Criteria:** UX-01…UX-09 som i `epics.md › Story 3.11` (ikke kopiert). Leddet «månedsnavigeringen er uendret» i UX-01 leses med avgrensningen i «Never» (P01–P03). P03–P05 og P08 har også rader i matrisen. For P01–P08:
- Given års- og månedsvelgeren, when de vises, then de har samme chevron-SVG, avstand og knappestruktur, med uendrede tilgjengelige navn (P01, P02)
- Given et bytte med månedsknapp, when måneden vises, then fokus blir på knappen; ved åpning eller annet bytte får tittelen fokus (P03)
- Given et godkjent forslag med usikkert felt, when oversikten og detaljen vises, then merket er skjult bare i oversikten (P04)
- Given redigerte felt i et ubehandlet forslag, when «Neste ›» velges, then redigeringene beholdes, ingenting lagres og F8 åpnes ikke (P05)
- Given F8, when den vises, then «N godkjent · M avvist» har ikoner og statustokens, og tellelinjen for lagring beholdes (P06)
- Given smal bredde, when F8 vises, then knappene brytes med konsistent avstand (P07)
- Given F7, when den vises, then overskrift, dokumentnavn, statusoversikt og 4 px fremdriftslinje (`aria-hidden`, samme tellinger) står kompakt øverst, telleren er ikke live-region, og demo-merke og «Gå til oppsummering» er uendret (P08)

**Manuelle kriterier** (ikke verifisert før resultat er notert; hvordan: `story-3-11-manuell-testprotokoll.md`; hvem: et gruppemedlem, UX-vurdering Sebastian): synlig fokus og Narrator (A1–A9), utseende og smal bredde (B1–B4, B8, B14), alle avvist (C1–C3), kontrast (D1–D5).

### Review Findings

`bmad-code-review` 13.12.2026 (branch-diff mot `origin/main` på `87ce12d`, 44 filer i `client/`, `server/`, `shared/`, `tests/`; etter implementasjonen). Lag: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor; ingen feilet.

- [x] [Review][Patch] To kunngjøringer etter hvert valg i F7 (medium) — **besluttet 13.12 av Lars og Sebastian: alternativ A.** Antallet ubehandlede forslag kunngjøres ikke; setningen om godkjente forslag som må rettes er fortsatt live-region, og leses på nytt når siste forslag behandles mens den står. Synlig tekst er uendret. [client/src/fullforing/GaTilOppsummering.tsx, regler.ts, tests/client/fullforing/gatil-kunngjoring.test.tsx]
- [x] [Review][Patch] «Usikker ansvarsområde» rettet til «Usikkert ansvarsområde» [shared/valider.ts, tests/shared/valider-semantikk.test.ts]
- [x] [Review][Patch] Ingen test fanget at chevronene kunne peke feil vei [tests/client/Arvelger.test.tsx]
- [x] [Review][Patch] Ingen test fanget at F8-regionen kunne settes inn ferdig utfylt [tests/client/AutomatiskOppsummering.test.tsx]
- [x] [Review][Patch] Kommentaren på `nesteForslag` sa det motsatte av koden [client/src/analyse/gjennomgangstilstand.ts]
- [x] [Review][Patch] Test-assert som bare leste tilbake hjelperens egen variabel, fjernet [tests/client/AutomatiskOppsummering.test.tsx]
- [x] [Review][Patch] Tilgjengelighetssjekklisten beskrev gammel ordlyd og bygg uten merknad [docs/tilgjengelighet/sjekkliste-kjerneflyt.md]
- [x] [Review][Defer] Meldingen når F8 åpnes automatisk leses kanskje ikke opp (medium, ikke verifisert) [client/src/fullforing/Oppsummering.tsx] — deferred: avgjøres med Narrator-kontroll
- [x] [Review][Defer] EXPERIENCE.md og DESIGN.md beskriver fortsatt deler av atferden før storyen (medium) — deferred: UX-spinene eies av Sebastian. **Rettet senere 13.12**, etter gruppevedtaket.

**Ny review 14.12** (commitene `31e4956..f38840b` i `client/` og `tests/`: alternativ A, F7-CSS, V2; fire ferske underagenter startet fra forfatterøkten; ingen feilet):

- [x] [Review][Patch] 300 px-minstebredden stablet også start- og sluttdato ved 1600 px og smalere, mot UX-beslutningen 13.12 (målt i Edge) [client/src/analyse/Gjennomgang.css, AktivtForslag.tsx] — bare kategoriraden har 300 px nå
- [x] [Review][Patch] V2-testen godtok én ramme og omtalte feil visning; utdatert kommentar i App.tsx [tests/client/FullforingIApp.test.tsx, client/src/App.tsx]
- [x] [Review][Defer] F7-oppsettet er bare testet på CSS-teksten (ingen nettlesertester i repoet), også ved zoom og under 800 px — deferred: manuell/nettlesermåling er verifikasjonen
- Avvist: datovelgeren dekker kildeutdrag og nabofelt mens den er åpen (besluttet av Sebastian 13.12); «lagret»-meldingen utsettes også ved suksess (samme mekanisme, teksten er dekket av eksisterende tester); ingen melding når sperren oppheves (ikke et krav).

**Avvist:**

- false: automatisk F8 etter tilbakestilt verdi med KI-status «manglende» — serveren gir alltid tom verdi ved «manglende» (`server/core/forslag.ts:42`), så `valider()` fanger det.
- false: «Manglende tittel» under utfylt felt — samme garanti; tilstanden finnes bare i testdata.
- false: «Manglende merknad – fyll inn.» — merknader får bare «ok» eller «ugyldig» (`forslag.ts:94`).
- false: ingen beskjed når F8 ikke åpnes — sperreårsaken er en live-region.
- low: datovelgeren har fortsatt ◀/▶ — utenfor UX-01/03/P01, allerede notert (B4).
- low: årsbytte meldes ikke i egen region — samme som før storyen; knappen i fokus skifter navn.
- low: fremdriftslinjens to farger uten skille — linjen er `aria-hidden`, tallene står i tekst.
- low: valg i listen beholder forrige melding — meldingen navngir forslagsnummeret.
- low: ordlyden er merket [FORESLÅTT] — godkjenning er en kjent menneskelig port, ikke en kodefeil.
- low: to kilder for ugyldig-dato-meldingen (ISO-grenen) — ingen avvikende atferd.
- low: egen skjult-tekst-klasse i månedsnavigasjonen — ingen brukerkonsekvens.
- low: `Oppsummering.tsx` importerer `Gjennomgang.css` — ingen brukerkonsekvens.
- low: smale negative assert i `NyAktivitetModal.test.tsx` — foreslått `/^! /` ble prøvd og ga tre feilende tester.

## Implementation Notes

Skrevet etterskuddsvis 12.12.2026. AC → automatisk dekning (testfiler): UX-01 `Arvelger.test.tsx`, `App.test.tsx`; UX-02 `valider-semantikk.test.ts` (20 tilfeller, `gyldig`/status uendret), `valider.test.ts`, `aktivitetsfelter.test.tsx`, `NyAktivitetModal`/`RedigerAktivitet`-tester, server-tester; UX-03 `aktivitetsfelter.test.tsx` (SVG, `aria-hidden`, navn, 44 px); UX-04/05/06 `Gjennomgang.test.tsx` (blokk «Story 3.11 …»), `design-tokens.test.ts`; UX-07 `Gjennomgang.test.tsx` (kun tester, ingen kodeendring); UX-08 `AutomatiskOppsummering.test.tsx` (8), justerte `FullforingIApp`/`ForkastIApp`; UX-09 `Gjennomgang.test.tsx`. Presiseringer R1–R6 og beslutninger B1–B5 står i `story-3-11-gjennomforing.md`. Nettleserkontroll i Edge headless 12.12.2026 (årsvelger, fokusring, farger, feltmelding, UX-08-flyt) er notert der; skjermleser og Chrome er ikke verifisert.

13.12.2026 (bmad-build steg 3): `baseline_commit` er HEAD ved start, etter implementasjonen. Diffen fra baseline viser derfor ikke storyens kode; den står i `git diff origin/main...HEAD`. Workflowen har ingen egen rute for allerede implementert funksjonalitet.

### Sporbarhet AC → kode → test → resultat (13.12.2026)

Kontrollert mot koden i `git diff origin/main...HEAD` og testene i arbeidskopien (HEAD `5c7b139` + uforpliktede endringer). Testfiler uten sti ligger i `tests/client/`. «Dekket» gjelder det automatisk testbare; «manuell» er ikke verifisert.

| AC | Kode | Test (fil › navn) | Resultat |
|---|---|---|---|
| UX-01 | `arshjul/Arvelger.tsx` | `Arvelger.test.tsx` › «har to knapper, altså ett tabulatorstopp per retning», «markerer valgt år med aria-current», «beholder fokus på samme knapp etter bytte med %s», «har ingen grense bakover eller framover»; `App.test.tsx` › «bytter hjul og velger med årsknappene» | Dekket |
| UX-02 | `shared/valider.ts`, `felter/Feltmelding.tsx`, `Feltramme.tsx`, `gjennomgangsberegning.ts` | `tests/shared/valider-semantikk.test.ts` › «valider(): samme semantikk etter ny ordlyd», «meldingene i EXPERIENCE.md»; `Gjennomgang.test.tsx` › «3.5: KI-merknad på 5 001 tegn …» | Dekket. Eldre formuleringer står igjen i EXPERIENCE.md (se under tabellen) |
| UX-03 | `felter/Datofelt.tsx`, `felter.css` | `aktivitetsfelter.test.tsx` › «viser et SVG-kalenderikon …», «har en datovelgerknapp på minst 44 px i stilen» (lagt til 13.12), øvrige tastaturtester for datovelgeren | Dekket; utseende manuell |
| UX-04 | `Behandlingsikon.tsx`, `global.css`, `Gjennomgang.css` | `Gjennomgang.test.tsx` › «UX-04: status vises med ikon …», «UX-04: statuslinjen …»; `tests/shared/design-tokens.test.ts`; kontrasttabell i DESIGN.md | Dekket; målt kontrast manuell (D1–D5) |
| UX-05 | `Forslagsoversikt.tsx` (`visteMerker`) | `Gjennomgang.test.tsx` › de tre «UX-05 …» | Dekket |
| UX-06 | `AktivtForslag.tsx`, `global.css` | `Gjennomgang.test.tsx` › de to «UX-06 …»; `design-tokens.test.ts` | Dekket; synlig fokus manuell |
| UX-07 | `gjennomgangsberegning.ts` (`nesteUbehandlede`, uendret) | `Gjennomgang.test.tsx` › de tre «UX-07 …» | Dekket |
| UX-08 | `automatiskOppsummering.ts`, `App.tsx`, `Oppsummering.tsx` | `AutomatiskOppsummering.test.tsx` (alle) | Dekket |
| UX-09 | `Gjennomgang.tsx`, `Oppsummering.tsx` | `Gjennomgang.test.tsx` › «UX-09: hver handling …»; `AutomatiskOppsummering.test.tsx` › «siste handling meldes ikke på nytt etter en mislykket lagring» | Dekket etter rettelse 13.12; skjermleser manuell |
| P01/P02 | `felles/Chevron.tsx`, `Periodeknapp.css`, begge velgerne | `Arvelger.test.tsx` › «viser «‹ 2025» …», «har samme chevron … som månedsnavigasjonen», «har svart pil … og avstand»; `Manedsnavigasjon.test.tsx` › «har én knapp …», «har et tilgjengelig navn …» | Dekket; utseende manuell |
| P03 | `maned/Manedsnavigasjon.tsx` | `Manedsnavigasjon.test.tsx` › «… fokus blir på den samme knappen», «gir sidetittelen fokus når …», «melder den nye måneden …», «melder måneden igjen når samme måned nås …» | Dekket etter rettelse 13.12; skjermleser manuell |
| P04 | `Forslagsoversikt.tsx` | `Gjennomgang.test.tsx` › blokken «P04» (fire tester) | Dekket |
| P05 | `AktivtForslag.tsx`, `gjennomgangstilstand.ts` (`nesteForslag`), `gjennomgangsberegning.ts` | `Gjennomgang.test.tsx` › blokken «P05», «P05: «Neste» lagrer ingenting og åpner ikke F8» (lagt til 13.12) | Dekket |
| P06 | `fullforing/Oppsummering.tsx` | `fullforing/oppsummeringsutforming.test.tsx` › blokken «P06» | Dekket; kontrast manuell |
| P07 | `fullforing/Oppsummering.css` | `fullforing/oppsummeringsutforming.test.tsx` › blokken «P07» (leser CSS) | Delvis: jsdom legger ikke ut siden; smal bredde er manuell |
| P08 | `Gjennomgang.tsx`, `Gjennomgangsteller.tsx`, `Gjennomgang.css` | `Gjennomgang.test.tsx` › blokken «P08», «demo-merket står i toppfeltet i F7»; `GjennomgangPaTvers.test.tsx` (knappene i toppfeltet) | Dekket; utseende manuell |

Matriseradene er dekket av testene over: de fire F8-scenarioene av `AutomatiskOppsummering.test.tsx`, «For lang merknad» av 5 001-testen, «Avvist forslag» av UX-05, «Bytte måned» av P03, «Godkjent usikkert forslag» av P04, begge «Neste ›»-radene av P05 og «Behandlingsvalg» av P08 og UX-09.

**Rettet 13.12 (test først):** (1) F8 viste og meldte «siste handling» på nytt etter et mislykket lagringsforsøk (UX-09). (2) Månedsregionen beholdt gammel tekst etter et eksternt månedsbytte, slik at samme måned nådd med knapp etterpå ikke ble meldt (P03). De to testene og de to verifikasjonstestene er skrevet etter implementasjonen.

**Rapportert, ikke endret:** EXPERIENCE.md bruker fortsatt «? Kontroller:» (F7-kategorifeltet og E1a) og «! Må rettes: Ugyldig – …» (E2), og to beskrivelser av oversikten nevner ikke P04-unntaket. Datovelgeren bruker fortsatt ◀/▶ (B4).

13.12.2026 (etter review): presisering til tabellen: for UX-03 er det bare stilregelen for 44 px som er automatisk kontrollert; rendret størrelse er manuell, på samme måte som P07.

## Spec Change Log

2026-12-12 (Claude Code, utenfor frosset blokk): lagt til oppgave-linje for P01–P08, review-notat og verifikasjon på `517f6b5`. Frosset intent er ikke endret.

2026-12-13 (menneskelig reforhandling, Lars: alternativ A): frosset blokk endret etter `story-3-11-checkpoint1-grunnlag.md` avsnitt 3.1–3.4 (Problem, Approach, Always, Never, fem nye matriserader), etter at P01–P08 var implementert. Utenfor blokken: Code Map, diffgrunnlag, oppgaver og G/W/T for P01–P08.

2026-12-13 (Lars, ved godkjenning av Checkpoint 1): knappenavnet i «Never» rettet til «Til årsvisning (ÅÅÅÅ)»; tastaturleddet avgrenset til månedsvelgeren; merket at reversering av UX-08 kan kreve manuell konfliktløsning; matrisen sier uttrykkelig at «Neste ›» verken endrer behandlingsstatus eller forkaster redigeringer. UX-01 i `epics.md` harmonisert med P01–P03.

2026-12-13 (Lars, etter fullført bmad-build): «Keep full spec» bekreftet og risikoen akseptert. Avvik ved Checkpoint 1, akseptert av Lars uten ny kjøring: «Split» ble ikke tilbudt, risikoen ved lang spec ble ikke forklart, og tokenantallet var et anslag. Workflowen ble altså ikke fulgt fullt ut.

2026-12-13 (gruppevedtak, etter code review): Lars, Sebastian og Elias har enstemmig godkjent at Story 3.11 med UX-01–UX-09 og P01–P08 inngår i v1, at UX-08 beholdes, og at eksplisitt fullføring før lagring gjelder uendret. Eldre utsagn over om manglende gruppegodkjenning er historiske. Sluttverifikasjon og åpent beslutningsfunn gjenstår.

2026-12-13 (etter code review): B9 (Sebastian, PR #64): årsaksteksten for ugyldig KI-dato gjenbrukes i #64 uten parallell implementering; koden bruker `arsakUtenGrunn(felt, 'ugyldig')` i `gjennomgangsberegning.ts`, ingen endring. B10: Sebastian gjennomfører de praktiske UX-testene. Prosessavvikene i code review (HALT i steg 1 og 4 uten menneskelig bekreftelse, patcher før beslutningen, asynkrone lag) kan ikke gjøres om; de står her og i KI-loggen til PR-reviewen. Steg 4 står åpent for beslutningsfunnet.

2026-12-13 (Lars og Sebastian, beslutning etter code review): alternativ A for skjermleserkunngjøringer. Presiserer matriseraden «Behandlingsvalg»: meldingen etter valget er den ene kunngjøringen, med ett unntak – behandles det siste forslaget mens et godkjent forslag må rettes, kunngjøres også den setningen, ellers ville ingenting si hvorfor F8 ikke åpnes. Frosset blokk er ikke endret.

2026-12-13 (natt, feilretting etter intern pilot, to CSS-avvik meldt av Elias): i F7 lå pilen for neste måned i datovelgeren bak kildeutdragssonen (1440 og 1600 px), og kategorinavnet ble kuttet (1440 og 1600 px). Kolonneoppsettet er eldre enn Story 3.11. Rettet i `Gjennomgang.css`; målt i Edge headless (Chromium) ved 800–1920 px, ikke i Safari. Ved 800 px kuttes fortsatt det lukkede kategorivalget (sonen er 223 px). Sebastian vurderer avvikene mot kravene.

## Review Triage Log

Uavhengig kodegjennomgang (separat agent, fersk kontekst, **ikke** `bmad-code-review`-workflowen) før 12.12.: ingen kritiske funn; ett viktig (foreldet F8-melding, rettet i `05f8717`); flere mindre (B1, B4 m.fl.). Formell workflow gjenstår.

**bmad-build steg 4, 13.12.2026** (diff fra `baseline_commit`, altså bare endringene fra 13.12; storyen som helhet er ikke reviewet her). Lagene kjørte som bakgrunnsagenter. BH = Blind Hunter, VG = Verification Gap. Edge Case Hunter: ingen funn. VG: ingen hull.

| Funn | Vurdering | Utfall og begrunnelse |
|---|---|---|
| BH1 spec `in-review`, sprint-status `in-progress` | low | Avvist: forbigående under review; retting krever endring av spec eller `sprint-status.yaml` |
| BH2 `npm test` ikke grønn med standard tidsgrense, oppgaver likevel krysset av | medium | Utsatt: feilen fantes på `daad55e`; siste kjøring 2604/2604. Se `deferred-work.md` |
| BH3 sju av åtte feil før endringene ikke kontrollert | low | Avvist: bare spec kan endres; alle tidligere tester består i siste kjøring |
| BH4 «test først» uten dokumentasjon | false | Kontrollert: med de to rettelsene tatt ut feiler nøyaktig de to tilhørende testene (2 av 30) |
| BH5 P05-testen består om «Neste» ikke gjør noe | low | Rettet: testen kontrollerer nå at aktivt forslag flyttes |
| BH6 og VG1: 44 px (UX-03) bare lest i CSS; gammel testtittel lover størrelse | low | Tittelen rettet. Tabellraden avvist som funn (spec); se Implementation Notes |
| BH7 UX-02-raden nevner ikke F4- og servertestene | low | Avvist: testene finnes (Implementation Notes) og har kjørt |
| BH8 EXPERIENCE.md har gammel ordlyd og mangler P04-unntaket | medium | Utsatt: UX-ordlyd eies av Sebastian. Se `deferred-work.md` |
| BH9 gjennomføringsdokumentet mangler kjøringen 13.12 | low | Rettet: kap. 15 |
| BH10 F8-rettelsen testet på én feilvei | false | `setVisSiste(false)` kjøres før kallet, uavhengig av utfallet |

## Verification

**Ny verifikasjon 13.12.2026 (HEAD `5c7b139` + uforpliktede endringer, Node 24.19.0, Windows 11):**
- `npm run typecheck` -- grønn
- `npm run build` -- grønn
- `npx vitest run` -- **ikke grønn med standard tidsgrense**: 2603 av 2604 (to fulle kjøringer); `App.test.tsx › F1: kalenderår › når og viser 1999 og 2100` gikk ut på tid (5 000 ms). `App.test.tsx` alene: 143/143. Kjent belastningsavhengig test (`story-3-11-gjennomforing.md` kap. 7 og 11); ikke endret.
- `npx vitest run --testTimeout=30000` -- 99 filer / 2604 tester grønne
- Før endringene (rent `5c7b139`): typecheck og build grønne, 2592 av 2600 tester; 8 feil. Utskriften var avkortet; den viste feilen var et tidsavbrudd, de øvrige sju er ikke kontrollert.
- CI er ikke kjørt på disse endringene.

**Etter review-rettelsene (13.12.2026):** `npm run typecheck` og `npm run build` grønne; `npx vitest run` med standard tidsgrense: 99 filer / 2604 tester grønne.

Full `npx vitest run` etter merge av `main` (`52d1078`): **2603/2604, ikke grønn** (ett tidsavbrudd på 5 s). `App.test.tsx` og `GjennomgangPaTvers.test.tsx` alene: 155/155, som ikke er en ny grønn full kjøring. CI (Node 24 og 26) grønn på `52d1078` og `9683856`.

Tallene under er historiske.

**Etter P01–P08 (12.12.2026, `517f6b5`):** `npm run typecheck` grønn, `npm run build` grønn, `npx vitest run` 98 filer / 2596 tester grønne; ren klone fra GitHub (Node 24.19.0, `npm ci`, uten `.env`) samme resultater; CI Node 24 og 26 grønn. Se `story-3-11-gjennomforing.md` kap. 9–10.

**Historisk – Commands (målt 12.12.2026 på `735daa3`):**
- `npm run typecheck` -- grønn
- `npx vitest run` -- 97 filer / 2565 tester grønne
- `npm run build` -- grønn
- Revert av `05f8717` + `448dc54` i isolert klone: typecheck, build og 96 filer / 2557 tester grønne

**Manual checks:** `story-3-11-gjennomforing.md` kap. 6 (16 tester i fire grupper). Ikke markert verifisert før resultat er notert.

## Ferdigstilling 2026-12-14

R1 delvis, POST-antall ikke målt, kategorifeltet ved ca. 800 px: akseptert av Sebastian.

Besluttet av Lars Tellef Risøy (og gruppen der det står). Endelig først etter godkjent PR fra et annet medlem, bekreftelse av unntakene og grønn CI. Grunnlag: `statusavstemming-2026-12-14.md`.
