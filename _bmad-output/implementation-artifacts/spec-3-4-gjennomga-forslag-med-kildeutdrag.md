---
title: 'Story 3.4: Gjennomgå forslag med kildeutdrag'
type: 'feature'
created: '2026-12-08'
status: 'done'
baseline_commit: 'a7a0f11fc94a76698349574cd7af3c84a1747d1c'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-3-3b-laste-opp-dokument-og-se-analysen-i-f6.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** F7 fra 3.3b viser bare «nr. tittel». Troppssjefen ser verken feltene, feltstatusen eller kildeutdragene, og kan ikke kontrollere et forslag mot dokumentet.

**Approach:** F7 får tre soner: forslagsoversikt, aktivt forslag og kildeutdrag. Telleren står i toppfeltet. Alt er skrivebeskyttet. Aktivt forslag, skjul/vis og behandlingsstatus (alle «Ubehandlet» i denne storyen) ligger i `GjennomgangTilstand` i `App` (AD-2). Merker og teller beregnes fra den tilstanden.

**Beslutninger (Sebastian Byfuglien, UX-ansvarlig, 2026-12-08, før CHECKPOINT 1; ordlyd [FORELØPIG]):**
- h1 er «Gjennomgang – ‹filnavn›» som i mocken. Linjen «M forslag fra …» fra 3.3b fjernes.
- Når tittelen mangler, vises «(tittel mangler)» i stedet for tittelen. I oversikten står det «N. (tittel mangler)».
- Når oversikten er skjult, står «Vis alle forslag (M)» i toppfeltet med `aria-expanded="false"`. Oversiktskolonnen forsvinner, og det blir to soner. «Skjul» har `aria-expanded="true"`.
- Når et forslag aktiveres fra listen, blir fokus på listeknappen.
- Hele specen beholdes, selv om den er over 1 600 tokens. Storyen har ett mål.
- CHECKPOINT 1 (Sebastian, 2026-12-08): «Godkjenn og stopp». Specen er godkjent etter én målrettet spec-review, med alle åtte presiseringene innarbeidet. Implementeringen skjer i en fersk økt med TDD.

## Boundaries & Constraints

**Always:** Akseptansekriteriene i `epics.md` › Story 3.4 er bindende. All tekst fra dokument og modell rendres som ren tekst (AD-13, NFR-9). Årsakene for *manglende*/*ugyldig* kommer fra `valider(felter)` i ISO-format, og vises med `Feltmelding` («! Må rettes: Mangler|Ugyldig – årsak»). Datoer vises med `visDato`, kategorier som «Ø – Øvelser og oppdrag». Farger, rammer og avstander tas bare fra variablene i `global.css`. Aktiv-markeringen er 2 px `--color-line-strong` på `--color-panel` med ordet «Aktiv», aldri oransje. Blokkerende status har heltrukket ramme, usikker status har stiplet ramme. Ny ordlyd uten vedtak merkes `[FORELØPIG]`.

**Never:** Ingen redigering, «Godkjenn»/«Avvis», handlingsrad eller feiloppsummering (3.5). Ingen «Til årshjulet», gjennomgangsindikator eller navigasjon ut av F7 (3.6). Ingen sortering eller filtrering. Ingen endring i `server/` eller `shared/`. Ingen nye avhengigheter.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Start | Gjennomgang med M forslag | Forslag 1 er aktivt; telleren viser «Godkjent 0 · Avvist 0 · Ubehandlet M» | N/A |
| Blokkerende felt | `sluttdato` ugyldig (før start) | Heltrukket ramme og «! Må rettes: Ugyldig – sluttdato er før startdato»; merket «! 1 må rettes» | Statusen tas fra forslaget. Årsaken tas fra `valider()` bare når den gir samme status for feltet; ellers vises «! Må rettes: Mangler» eller «! Må rettes: Ugyldig» uten «–» |
| Lang merknad | Merknad på 5 000 + N tegn, status ugyldig | Hele merknaden og «! Må rettes: Ugyldig – N tegn for mye. …» | N/A |
| Usikkert felt | status `usikker` | Stiplet ramme og «? Kontroller: Usikker – sammenlign med kildeutdraget»; merket «? Usikker» | N/A |
| Ugyldig dato | `startdato` = «2026-02-30» | Verdien vises uendret sammen med feltstatusen | N/A |
| Kildeutdrag | K utdrag, blandet status | «Kildeutdrag (K)», ett kort per utdrag med verifiseringstekst; ett ikke verifisert gir merket «Kilde ikke verifisert» | N/A |
| Ingen utdrag | `kildeutdrag = []` | Sonen viser «Mangler»; merket «Ingen kilde» | N/A |
| HTML i tekst | `<b>`, `<script>alert(1)</script>`, lenke | Vises bokstavelig; ingen elementer opprettes | N/A |
| Tittel mangler | `tittel.verdi = ''` | «N. (tittel mangler)» i oversikten; «(tittel mangler)» som verdi, med feltstatusen | N/A |
| Skjul | «Skjul» → aktiver et annet forslag | «Vis alle forslag (M)» i toppfeltet; skjult forblir skjult; «Vis alle forslag» gir oversikten tilbake | N/A |
| Piltaster | Fokus i listen, pil ned/opp | Fokus flyttes uten å gå rundt; Enter/Space/klikk gjør forslaget aktivt; listen er ett tabulatorstopp | N/A |

</frozen-after-approval>

## Code Map

- `client/src/analyse/Gjennomgang.tsx` -- dagens minimale F7 med `GjennomgangTilstand { forslag, demoMode, filnavn }` og fokus på h1 i `useLayoutEffect`. Bygges ut til en container for de tre sonene. Fokus på h1 ved start går via `fokusmal: 'overskrift'` (se Design Notes).
- `client/src/App.tsx:87,152-189` -- `gjennomgang`-tilstanden, toppfeltet (demo-merket er der allerede) og `<Gjennomgang {...gjennomgang} />`. Telleren skal stå i toppfeltet når `gjennomgang !== null`, og App må sende en oppdateringsfunksjon for aktivt forslag og skjul/vis.
- `client/src/aktivitet/Aktivitetsdetaljer.tsx:15-18` -- `visDato` og den private `kategori()`. Flyttes til `client/src/felles/feltverdi.ts` og importeres i både F3 og F7.
- `client/src/aktivitet/felter/Feltmelding.tsx` -- gjenbrukes for «! Må rettes:». Klassene `.felt-gruppe__ramme--feil` og `__melding` i `felter.css` følger mønsteret for blokkerende ramme.
- `shared/api.ts` -- `Aktivitetsforslag`, `Forslagsfelt`, `Kildeutdrag` (status «verifisert» | «ikke verifisert»; serveren forkaster tomme utdrag, så en tom liste betyr ingen). `shared/valider.ts` -- `valider`, `FELTNAVN`. Ingen av dem endres.
- `client/src/analyse/AnalyseModal.css` -- har `.gjennomgang__liste`. F7-stilene flyttes til en ny `Gjennomgang.css`.
- `tests/client/AnalyseF6.test.tsx:199-367` -- seks tester bruker overskriften «Gjennomgang av forslag» og `listitem` = «1. Kurs». De tilpasses den nye F7 og skal fortsatt dekke fokus, demo-merke, ren tekst (TEKNISK-03) og uendret plan.
- `tests/server/klient-uten-html.test.ts` -- finnes og dekker kravet om å ikke bruke `dangerouslySetInnerHTML`. Ingen ny test trengs for det.
- Mønster for skjult/synlig og roving tabindex: ingen eksisterende liste med det. `Arshjul.tsx` har ett tabulatorstopp med piltaster (`tabulatormaned`) og er nærmeste forbilde.

## Tasks & Acceptance

**Execution (test først, G4: skriv testen, se den feile av riktig grunn, implementer, refaktorer):**
- [x] `tests/client/gjennomgangsberegning.test.ts` + `client/src/analyse/gjennomgangsberegning.ts` -- rene funksjoner: `problemmerker(forslag)` (N må rettes, usikker, ikke verifisert, ingen kilde), `telling(behandling)`, `feltarsak(forslag, felt)` via `valider()`.
- [x] `client/src/felles/feltverdi.ts` -- `visDato` og `visKategori` flyttes hit, uendret. `Aktivitetsdetaljer.tsx` og `Slettebekreftelse.tsx:14` importerer dem herfra. Eksisterende F3- og slettetester skal være grønne uten endring.
- [x] `tests/client/Gjennomgang.test.tsx` -- tester for hver rad i matrisen og hvert AC i `epics.md` › 3.4, med falske forslag. De skrives før komponentene, og RED-resultatet noteres i Implementation Notes. Telleren, skjul/vis og fokus testes gjennom `<App>` med falsk `/api/analyze`, fordi de ligger i toppfeltet. Gråtonekriteriet automatiseres så langt det går: tekst («Aktiv», statusord, merker) og rammeklasse (heltrukket eller stiplet) per status.
- [x] TEKNISK-03 -- råsvaret fra `testdata/demo/teknisk-03-ubetrodd-innhold.json` kjøres gjennom kjernens behandling (`server/core/forslag.ts`), og alle felt, merknader og utdrag i F7 sjekkes som tekst uten `script`, `img`, `b`, `i` og `iframe`. Testen erstatter dagens tittelvariant i `AnalyseF6.test.tsx:355-367`.
- [x] `client/src/analyse/Forslagsoversikt.tsx`, `AktivtForslag.tsx`, `Kildeutdragskort.tsx`, `Gjennomgangsteller.tsx`, `Gjennomgang.tsx`, `Gjennomgang.css` -- de tre sonene, ett tabulatorstopp med roving tabindex (`<ol>` med knapper, `aria-current` på det aktive), «Skjul»/«Vis alle forslag (M)», `<dl>`-felter, avsnitt i merknader bevart med `white-space: pre-wrap` (som F3).
- [x] `client/src/App.tsx` + `client/src/analyse/gjennomgangstilstand.ts` -- `GjennomgangTilstand`:
  - Felter: `{ forslag, demoMode, filnavn, aktivId: number, oversiktSkjult: boolean, behandling: Record<number, 'ubehandlet' | 'godkjent' | 'avvist'>, fokusmal: 'overskrift' | 'liste' | 'vis-alle' | null }`. `behandling` har forslags-id som nøkkel.
  - Starttilstanden lages bare av `startGjennomgang(svar, filnavn)`: `aktivId = forslag[0].id` (invariant: `forslag.length ≥ 1`), alle `ubehandlet`, `fokusmal: 'overskrift'`. F6-callbacken bruker den.
  - `forslag` er eneste kilde for feltverdiene; 3.5 redigerer der, ikke i en kopi.
  - Toppfeltet viser telleren og, når oversikten er skjult, «Vis alle forslag (M)».
- [x] `tests/client/AnalyseF6.test.tsx` -- tilpasses den nye F7, med samme intensjon:
  - fokus på h1 «Gjennomgang – ‹filnavn›» etter F6
  - rekkefølgen, sjekket på listeknappenes tilgjengelige navn
  - demo-merket
  - F2 → F7
  - ren tekst
  - ingen skriving
  - ingen gjennomgang ved null forslag eller feil

**Acceptance Criteria:**
- Gitt `epics.md` › Story 3.4, når kriteriene kontrolleres, så er alle verifisert av automatiske tester, unntatt de manuelle under.
- Gitt `npm run typecheck`, `npm test` og `npm run build`, så er alle grønne.

## Design Notes

Valgt uten å spørre (synlig bare i koden):
- `aktivId` lagres og ikke en indeks, slik at 3.5 kan bygge videre.
- Ingen Home/End, fordi de ikke er spesifisert for F7.
- Pil ned på siste element og pil opp på første gjør ingenting.
- Problemmerkene og «N» telles fra feltstatusene i forslaget (serverens `valider()`). I 3.5 beregnes de på nytt etter redigering.
- Tom merknad med status ok vises som «Ingen merknader», som i F3.
- Overskriftsnivåer: h1 for siden, h2 for hver sone og h3 for hvert «Utdrag k».
- Fokus styres med én mekanisme, engangsfeltet `fokusmal` i tilstanden. Den som har målet, fokuserer det i en layout-effekt og nullstiller feltet.
  - Ved start: `'overskrift'`, slik at h1 tar fokus etter F6.
  - «Skjul»: `'vis-alle'`, fordi knappen forsvinner.
  - «Vis alle forslag»: `'liste'`, som gir fokus til det aktive forslagets knapp.
  - Aktivering fra listen: `null`, slik at fokus blir der det er.
  - Ellers tar ingen komponent fokus ved montering.
- Nummerering: «N.» og «Aktivt forslag N av M» bruker N = posisjon + 1 og M = `forslag.length`. Id brukes bare som nøkkel.
- Skjermleser: den aktive listeknappen har `aria-current="true"`, og navnet inneholder «Aktiv».
- Tom verdi: serveren tømmer *manglende* verdier (`server/core/forslag.ts:42`). Feltet vises da tomt med `Feltmelding` under. Unntaket er tittel, som viser «(tittel mangler)».
- Lange tekster: F7 har `overflow-wrap: anywhere`, og sonene har `min-width: 0`. Det gjelder filnavn i h1, titler, verdier og utdrag uten mellomrom.
- Kolonnene følger mockens forhold `minmax(260px,340fr) minmax(0,760fr) minmax(0,756fr)`. Når oversikten er skjult, blir det to soner. Ingen egne brytpunkter.

## Verification

**Commands:**
- `npm run typecheck` -- expected: ingen feil
- `npm test` -- expected: alle grønne, uten nett og API-nøkkel
- `npm run build` -- expected: klienten bygges

**Manual checks (resultat noteres i Implementation Notes; ikke verifisert før det):**
- Sebastian, visuelt: `npm run demo` med TEST-01 og TEKNISK-03. Kontroller sonene ved 1366 og 1920 CSS-px, også med et langt filnavn uten mellomrom. Kontroller at «Aktiv» ikke er oransje, og at rammene kan skilles i gråtoner (Edge › Rendering › Achromatopsia).
- Sebastian, Narrator i Edge: kontroller at «Aktivt forslag N av M», «Aktiv» på listeknappen og telleren blir lest opp.

## Implementation Notes

**Planlegging 2026-12-08 (KI-agent: Claude Code; godkjent av Sebastian Byfuglien ved CHECKPOINT 1, «Godkjenn og stopp»):**
- `epic-3-context.md` er kompilert på nytt av en subagent, fordi `epics.md` var endret etter forrige versjon.
- UX-spinene og mocken `key-f7-gjennomgang.html` er gjennomgått. Spinene avgjorde ikke fire spørsmål (h1, manglende tittel, plassering av «Vis alle», fokus). Sebastian har besvart dem, og svarene står under Beslutninger.
- Én målrettet spec-review (subagent) ga åtte presiseringer, som alle er innarbeidet: tilstandsform og fabrikk, nummerering, reservetekst for årsak, fokusmål, lange tekster, TEKNISK-03 gjennom kjernen, importen i `Slettebekreftelse.tsx`, og intensjonen bak 3.3b-testene.
- Ingen kode er skrevet, og ingen tester er kjørt.

**Implementering 2026-12-08 (KI-agent: Claude Code, fersk økt):**
- Refaktorering først: `visDato`, `visKategori` og `INGEN_MERKNADER` flyttet uendret til `client/src/felles/feltverdi.ts`; `Aktivitetsdetaljer.tsx` og `Slettebekreftelse.tsx` importerer derfra. F3- og slettetestene er uendret og grønne.
- TDD, RED: `gjennomgangsberegning.test.ts` (14) og `Gjennomgang.test.tsx` (36) skrevet før koden. Første kjøring feilet på manglende moduler. Andre kjøring, med tom stub for `gjennomgangsberegning.ts`, `gjennomgangstilstand.ts` på plass og gamle `Gjennomgang.tsx`, ga 12 av 14 og 36 av 36 feilede tester. De to som besto mot stuben, er de negative tilfellene «ingen merker» og «ingen årsak for ok/usikker». GREEN: 50 av 50 etter implementeringen.
- Nye filer: `client/src/analyse/` `gjennomgangstilstand.ts` (tilstand, `startGjennomgang`, endringene `aktiver`, `skjulOversikt`, `visOversikt`, `fokusHandtert`), `gjennomgangsberegning.ts`, `Forslagsoversikt.tsx`, `AktivtForslag.tsx`, `Kildeutdragskort.tsx`, `Gjennomgangsteller.tsx`, `Gjennomgang.css`. Endret: `Gjennomgang.tsx` (omskrevet), `App.tsx` (tilstand via `startGjennomgang`, `endreGjennomgang`, teller og «Vis alle forslag (M)» i toppfeltet, fokusmål `'vis-alle'`), `AnalyseModal.css` (F7-stilen fjernet).
- `Feltmelding.tsx` endret: tom `arsak` gir «! Må rettes: Mangler|Ugyldig» uten «–». Det er reserveteksten i matrisen; F4 sender alltid en årsak, så F4 er uendret.
- Valgt uten å spørre (synlig bare i koden): tom kildeutdragssone har overskriften «Kildeutdrag» uten tall og teksten «Mangler» i en stiplet boks. Behandlingsstatus vises som «Aktiv · Ubehandlet» på det aktive forslaget, som i mocken. Listeknappene har mellomrom mellom delene, slik at det tilgjengelige navnet blir «1. Tittel Aktiv · Ubehandlet ! 1 må rettes». Utdragsteksten vises uten «» rundt. Ny ordlyd er merket `[FORELØPIG]` i koden.
- Enter og Space: listeknappene er native `<button>`, så nettleseren gjør Enter/Space om til klikk. jsdom gjør ikke det; testen sjekker derfor at elementet er en native knapp og at klikk aktiverer. Den reelle tastaturatferden er en del av Sebastians manuelle kontroll.
- `AnalyseF6.test.tsx`: overskriften er nå `/^Gjennomgang – /`, rekkefølgen sjekkes på listeknappenes tekst og tilgjengelige navn, HTML-testen sjekker h1, og TEKNISK-03-testen kjører råsvaret gjennom `behandleSvar` (`server/core/forslag.ts`) og kontrollerer tittel, ansvarsområde, merknader og utdrag for hvert forslag. Dokumentteksten i testen er utdragene satt sammen, så alle utdrag blir verifisert. Testen gjelder visning som ren tekst, ikke verifisering.
- Kjørt (PowerShell): `npm run typecheck` grønt, `npm test` 84 filer / 2326 tester grønt, `npm run build` grønt.
- Ikke gjort: Sebastians manuelle kontroller under Verification (visuelt ved 1366/1920, langt filnavn, gråtoner, Narrator), CI, code review og KI-logg.

**Review i bmad-build 2026-12-08 (iterasjon 1):** Tre lag (Blind Hunter, Edge Case Hunter, Verification Gap) ga 20 funn. Tre ble rettet som patcher (se Review Triage Log): ny `tests/client/gjennomgangstilstand.test.ts`, TEKNISK-03-testen sjekker også dato og kategori, og `TITTEL_MANGLER` er flyttet til `felles/feltverdi.ts` og merket `[FORELØPIG]`. Etter patchene er dette kjørt i PowerShell: `npm run typecheck` grønt, `npm test` 85 filer / 2333 tester grønt, `npm run build` grønt. Ingenting er utsatt til deferred-work. De manuelle kontrollene er fortsatt **ikke verifisert**. Reviewen i byggeøkten erstatter ikke en uavhengig `bmad-code-review` i fersk økt.

**Automatisert nettleserverifikasjon 2026-12-08 (KI-agent, headless Edge via CDP, samme tilnærming som 3.3b R4):** Skriptet ligger i `docs/testplan/3-4/f7.mjs`. Resultatene ligger i `docs/testplan/3-4/resultat.json`, og skjermbildene ligger i samme mappe. Kjørt mot `npm run demo` (demo-serveren som allerede kjørte på port 3000, med nybygd klient).
- Layout ved 1366×768 og 1920×1080 med TEST-01, TEKNISK-03, et filnavn på 199 tegn uten mellomrom, kunstige lange titler, verdier og utdrag uten mellomrom, og skjult oversikt: ingen horisontal rulling, ingen elementer utenfor vinduet og ingen soner med overflyt. Det blir tre soner, eller to når oversikten er skjult.
- «Aktiv» uten fokus: 2px solid rgb(11, 11, 11) på rgb(243, 245, 248), med teksten «Aktiv · Ubehandlet». Fokusfargen (#C75000) brukes ikke.
- Tastatur i ekte nettleser:
  - Pil opp på første og pil ned på siste gjør ingenting.
  - Pil ned flytter fokus og tabindex uten å aktivere.
  - Enter og Space aktiverer forslaget («Aktivt forslag 2/3 av 12»), og fokus blir på knappen med `aria-current`.
  - Tab og Shift+Tab forlater listen, så listen er ett tabulatorstopp.
  - «Skjul» med Enter: fokus går til «Vis alle forslag (12)» med `aria-expanded="false"`, og det aktive forslaget beholdes.
  - Space på «Vis alle forslag»: oversikten kommer tilbake, og fokus går til det aktive forslagets knapp.
  - Fokus står på h1 etter F6 ved alle kjøringene.
- Planen er uendret: `GET /api/activities` gir samme svar før og etter alle analysene og handlingene.
- Gråtoner: skjermbilder med Achromatopsia ved 1366 og 1920 (`F7-*-graatoner.png`). Blokkerende felt har heltrukket ramme og usikre felt stiplet ramme.
- TEKNISK-03 (Vitest): alle nøklene i testdataene (seks felt, der merknader er ett av dem, og kildeutdrag) kontrolleres for hvert forslag, og hele siden kontrolleres for `script`, `img`, `b`, `i` og `iframe`. Filnavnet med HTML dekkes av en egen test (h1 og listen).
- Gjenstår for Sebastian (ikke verifisert): visuell vurdering av skjermbildene, inkludert at rammene kan skilles i gråtoner, samt Narrator.
- Sebastian har akseptert nettleserverifikasjonen 2026-12-08, inkludert at kjøringen brukte den eksisterende demo-serveren på port 3000.
- **Visuell UX-verifikasjon: godkjent** av Sebastian Byfuglien (UX-ansvarlig) 2026-12-08, med bistand fra ChatGPT, etter gjennomgang av alle tolv skjermbildene i `docs/testplan/3-4/`. Godkjent er layout, lesbarhet, gråtoner, statusmarkeringer, lange tekster og skjult forslagsoversikt. Ingen visuelle endringer kreves.
- **Narrator: godkjent** av Sebastian Byfuglien 2026-12-08. Sebastian rapporterer at alle seks manuelle kontrollpunktene for Narrator i Edge er kontrollert og godkjent. De dekker blant annet opplesningen av «Aktivt forslag N av M», «Aktiv» på listeknappen og telleren. Ordrette skjermleserutsagn er ikke gjengitt, og kontrollpunktene er ikke listet enkeltvis her.
- Alle de manuelle kontrollene under Verification er dermed utført og godkjent. Det gjenstår uavhengig `bmad-code-review` i fersk økt, PR, CI og kontroll av KI-loggen.

**Uavhengig code review 2026-12-08 (KI-agent: Claude Code, fersk økt; triage av Sebastian Byfuglien):** Fire lag (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor) mot `159bb36..8c41670`. Se Review Triage Log, iterasjon 2, og Review Findings.
- D1 rettet etter TDD: forventningene i `gjennomgangsberegning.test.ts` og `Gjennomgang.test.tsx` ble endret til F4-teksten og feilet av riktig grunn (fikk «startdato er ikke en gyldig dato») før `feltarsak` ble endret. En ny test fastholder at forslaget ikke endres, og en annen at «sluttdato er før startdato» er uendret med visningsformatet.
- P1: ny test i `Gjennomgang.test.tsx` for alle tre behandlingsstatusene, med id-er i en annen rekkefølge enn posisjonene, og for telleren «Godkjent 1 · Avvist 1 · Ubehandlet 1» og «Godkjent 1 · Avvist 2 · Ubehandlet 3». Mutasjonskontroll: å bytte om «Godkjent»/«Avvist» i `BEHANDLINGSORD`, og å bytte om plassene i teller-malen, fikk hver for seg testen til å feile. Begge endringene ble tilbakestilt.
- P2: `docs/testplan/3-3b-manuell-verifikasjon.md` har fått en merknad om F7 etter 3.4 ved steg 2.3. Den opprinnelige teksten og resultatene for 3.3b er bevart.
- Manuell verifikasjon er ikke gjentatt. D1 endrer bare årsaksteksten for ugyldig dato, og demo-svarene har ingen ugyldige datoer (bare *manglende* og *usikker*, jf. `testdata/demo/forventet-feltstatus.json`). Årsaken «… er ikke fylt ut» er lik i begge formater, så de godkjente skjermbildene viser samme tekst som før. P1 og P2 endrer bare tester og dokumentasjon.
- Kjørt i PowerShell etter rettelsene: berørte tester (`gjennomgangsberegning`, `Gjennomgang`, `AnalyseF6`) 87 grønne; `npm run typecheck` grønt; `npm test` 85 filer / 2335 tester grønt; `npm run build` grønt.
- Status: `status: 'done'` i specens frontmatter er workflowens implementeringsstatus (satt av `bmad-build`). Storyen står `review` i `sprint-status.yaml` til definisjonen av ferdig i AGENTS.md er oppfylt (PR godkjent av et annet gruppemedlem, grønn CI og kontrollert KI-logg).

**UX-beslutning 2026-12-08 (Sebastian Byfuglien, UX-ansvarlig):** De fire valgene under Beslutninger, som var merket «ordlyd [FORELØPIG]», er fastsatt som endelige (h1, «(tittel mangler)», «Vis alle forslag (M)» i toppfeltet, fokus i listen ved aktivering). Beslutningen er ført i UX-`.memlog.md` (`_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/.memlog.md`). Teksten i den frosne seksjonen er bevart som historikk. [FORELØPIG]-markørene for h1, «Vis alle forslag» og `TITTEL_MANGLER` er fjernet i koden. Funksjonaliteten er uendret, og endringen gjelder bare kommentarer, så testene er ikke kjørt på nytt.

## Spec Change Log

- 2026-12-08, code review (triage D1, besluttet av Sebastian Byfuglien): kriteriet i `epics.md` › 3.4 («samme årsakstekster som `valider()` gir i F4») styrer foran formuleringen «i ISO-format» i den frosne seksjonen *Boundaries & Constraints*, som er bevart som historikk. `feltarsak` viser nå datoene som med `visDato` og validerer med visningsformatet, slik F4 gjør. Ugyldig dato gir derfor «! Må rettes: Ugyldig – datoen må være en ekte dato skrevet som dd.mm.åååå». Feltverdiene og feltstatusene i forslaget er uendret.

## Review Triage Log

Iterasjon 1 (2026-12-08; lag: Blind Hunter, Edge Case Hunter, Verification Gap).

| # | Lag | Funn | Verdikt | Rute | Begrunnelse |
|---|-----|------|---------|------|-------------|
| 1 | VG, BH | `aktiver` bevarer `oversiktSkjult`, men ingen test fastholder det; App-testen «skjult forblir skjult» skjuler på nytt etter aktivering. `gjennomgangstilstand.ts` har ingen enhetstester | medium | patch | Forhåndsverifisert av VG. En egen tilstandstest er triviell og legger ikke til noe offentlig grensesnitt |
| 2 | ECH, BH | TEKNISK-03-testen sjekker bare tittel, ansvarsområde og merknader, ikke startdato, sluttdato og kategori. Oppgaven sier «alle felt» | low | patch | Bekreftet i `AnalyseF6.test.tsx`. Avvik fra oppgaven; rettes ved å utvide løkka |
| 3 | BH | `TITTEL_MANGLER` er ikke merket `[FORELØPIG]`, selv om Beslutninger sier at ordlyden er foreløpig. Den importeres i tillegg fra søskenkomponenten | low | patch | Bekreftet. Rettes ved å flytte den til `felles/feltverdi.ts` med markør |
| 4 | ECH | Dupliserte forslags-id-er gir sammenslått `behandling` | false | avvist | Serveren tildeler id-ene i `behandleSvar` → `behandleForslag(raatt, id, …)`, så de kan ikke dupliseres uten serverfeil |
| 5 | ECH, BH | `aktivId` uten treff gir stille tilbakefall til indeks 0 | false | avvist | Kan ikke nås i 3.4: `aktiver` kalles bare med id-er fra listen, og `forslag` endres ikke |
| 6 | ECH | `tabulatorId` peker på en fjernet id når listen endres | false | avvist | `forslag` er uforanderlig i 3.4 |
| 7 | ECH | Fokusmålene «liste» og «vis-alle» nullstilles uten at noe får fokus, fordi elementet mangler | false | avvist | Knappen rendres i samme commit som målet settes, og layout-effekten kjører etter at ref-en er satt. Testene bekrefter fokus |
| 8 | ECH | En tittel med bare mellomrom vises tom | false | avvist | `valider()` trimmer, og serveren tømmer verdien når statusen er *manglende* (`server/core/forslag.ts:13`). *Korrigert i code review 2026-12-08: riktig sted er `server/core/forslag.ts:42` (`lagFelt`), og `valider()` trimmer ikke verdien, men behandler en verdi med bare mellomrom som tom (`erTom`). Konklusjonen står.* |
| 9 | ECH | Piltast med Alt/Ctrl/Shift/Meta svelges | low | avvist | Lite sannsynlig i daglig bruk, og rettingen legger til en ekstra sjekk |
| 10 | ECH | Tomt filnavn gir en hengende «–» | false | avvist | En valgt fil har alltid et navn, og F6 krever at fil er valgt |
| 11 | BH | Sprint-status sier `in-progress`, mens specen sier `in-review` | false | avvist | Workflowen setter `review` i sprint-status i et senere steg |
| 12 | BH | TEKNISK-03 når ikke «ikke verifisert»-kortet | low | avvist | Kortet rendrer `utdrag.tekst` likt for begge statuser, og ren tekst er testet med fiendtlig innhold i `Gjennomgang.test.tsx` |
| 13 | BH | `erBlokkerende` er typet som `string` og gjentas i `feltarsak` | false | avvist | Ingen konkret skade er påvist; statusene er fortsatt typet via `Forslagsfelt` |
| 14 | BH | `valider()` kjøres én gang per felt | false | avvist | Ytelsen er neglisjerbar med seks felt, og atferden er riktig |
| 15 | BH | Ingen layout for smale vinduer (Reflow) | low | avvist | Design Notes: «Ingen egne brytpunkter», og målbredden er fra 1366 px (DESIGN.md). Kolonnene bruker `minmax(0, …)`. *Korrigert i code review 2026-12-08: DESIGN.md:327 sier «vurdert i 1920 × 1080 … Ingen mobilbrytpunkter»; 1366 px står i DESIGN.md bare for periodenavigasjonen (linje 388). Konklusjonen står, med «Ingen mobilbrytpunkter» som grunnlag.* |
| 16 | BH | «Skjul» og «Vis alle» mangler `aria-controls` | low | avvist | `aria-controls` har svak støtte i skjermlesere, og rettingen krever nye id-er. Narrator-kontrollen dekker opplesningen |
| 17 | BH | Telleren er en live region som monteres samtidig som fokus flyttes | low | avvist | Uklart om den leses opp dobbelt, og det ville uansett vært lav alvorlighet. Dekkes av Sebastians Narrator-kontroll |
| 18 | BH | `key={i}` på kildeutdragskort | false | avvist | Kortene har ingen tilstand, så det har ingen effekt |
| 19 | BH | Mangler Home/End | false | avvist | Utelatt med vilje (Design Notes) |
| 20 | BH | F4 med tom årsak er ikke testet | false | avvist | F4-testene (`aktivitetsfelter.test.tsx`, `NyAktivitetModal.test.tsx`) sjekker hele teksten «! Må rettes: … – årsak» og ville fanget at årsaken forsvant |

Iterasjon 2 (2026-12-08; uavhengig `bmad-code-review` i fersk økt; lag: Blind Hunter (BH), Edge Case Hunter (ECH), Verification Gap (VG), Acceptance Auditor (AA); diff `159bb36..8c41670` uten `.logs/`). Rutene for D1, D2, P1 og P2 er besluttet av Sebastian Byfuglien.

| # | Lag | Funn | Verdikt | Rute | Begrunnelse |
|---|-----|------|---------|------|-------------|
| 21 | AA | Årsaken for ugyldig dato er ISO-teksten («startdato er ikke en gyldig dato»), ikke F4-teksten; kriteriet krever samme årsakstekster som i F4 (`epics.md:1540`) | low | patch (D1, alt. B) | Rettet i `gjennomgangsberegning.ts` med `visDato` og visningsformatet; regresjonstest feilet før rettelsen. Se Spec Change Log |
| 22 | AA | Verdiformatet i `forslag` (ISO) passer ikke til F4s `Datofelt` i 3.5; mangler «endret av bruker» og fokusmål for overskriften | medium | defer (D2) | Ingen feil i 3.4. «Åpne punkter» nr. 14 i `epics.md` og `deferred-work.md`; avklares med Elias før CHECKPOINT 1 for 3.5 |
| 23 | VG | «Godkjent»/«Avvist» på linje 2 og en teller som ikke står på null vises aldri i en test | low | patch (P1) | Ny test; mutasjonskontroll bekrefter at ombytting fanges |
| 24 | ECH | `docs/testplan/3-3b-manuell-verifikasjon.md:28` beskriver F7 slik den var før 3.4 | low | patch (P2) | Merknad for regresjonstesting lagt til; historikken er bevart |
| 25 | AA | Begrunnelsen for #8 og #15 har faktiske feil | low | patch | Korrigert i radene, med opprinnelig tekst bevart |
| 26 | AA | En tittel med bare mellomrom får «tittel er ikke fylt ut», ikke F4s «feltet kan ikke bare inneholde mellomrom» | low | avvist | Serveren tømmer verdien (`forslag.ts:42`), så teksten beskriver det som vises. Sjeldent tilfelle |
| 27 | BH, AA | Specen sier `done`, sprint-status `review` | false | avvist | `done` er workflowens implementeringsstatus; `review` beholdes til definisjonen av ferdig er oppfylt (se Implementation Notes) |
| 28 | BH | Testene er ikke kjørt etter kommentarendringen | false | avvist | Kjørt på `8c41670` i reviewen: typecheck, 85 filer / 2333 tester og build grønne |
| 29 | BH | Ingen KI-loggoppføring for 3.4 | prosess | avvist | Ikke en kodefeil, men et krav i definisjonen av ferdig; KI-loggen er et utkast utenfor repoet til et gruppemedlem har kontrollert den (definisjonen av ferdig) |
| 30 | BH | `testplan.md` lenker ikke til `docs/testplan/3-4/` | false | avvist | Den lenker heller ikke til 3.3b-mappen; ingen etablert praksis |
| 31 | BH | Narrator: «seks kontrollpunkter», men Verification lister tre | low | avvist | Rettingen er å endre specens historikk; godkjenningen er Sebastians egen rapport |
| 32 | BH | Memlog-oppføringen sier at den frosne specen viser til den | low | avvist | Memlog er bare til å legge til; henvisningen finnes i Implementation Notes |
| 33 | BH | `epic-3-context.md` mistet krav-id-er og merknaden om `forventet-feltstatus` | false | avvist | Kompilert på nytt fra `epics.md`, der merknaden heller ikke står; konteksten er et hjelpedokument |
| 34 | BH | Ny brukertekst (kildeutdragsstatus, «? Kontroller», teller) uten kilde | false | avvist | Ordlyden står i UX-DR33/UX-DR34 og i specens matrise |
| 35 | BH | Forholdet mellom kolonnene ved to soner er ikke dokumentert | false | avvist | Ingen skade; «to soner» står i Design Notes |
| 36 | BH | Merkene har 2 px ramme, feltene 4 px | low | avvist | UX-DR7 gjelder feltmeldinger, ikke merker; visuelt godkjent av UX-ansvarlig |
| 37 | BH | Telleren teller nøklene i `behandling`, oversikten bruker `?? 'ubehandlet'` | low | avvist | Kan ikke skje: `startGjennomgang` fyller ut alle id-er; rettingen krever ny parameter. Vurderes i 3.5 (nr. 22) |
| 38 | BH, ECH | `f7.mjs`: ingen try/finally, ingen tidsavbrudd, ignorert `tilF7`, ingen sjekk av argument, ingen feil ved unntak på siden | low | avvist | Skriptet samler bevis; resultatene og skjermbildene er gjennomgått og godkjent |
| 39 | BH | `resultat.json` mangler SHA og bestått-vurdering; `start.fokus` er BODY | low | avvist | Fokus på h1 er dokumentert separat og dekket av Vitest; kjøringen er akseptert av Sebastian |
| 40 | BH | `<ol>` og `<section>` har samme `aria-labelledby` | low | avvist | Gyldig ARIA; gir høyst gjentatt opplesning. Bryter ingen kriterier (NFR-7, UX-DR32, UX-DR39) eller WCAG-krav |
| 41 | BH | `Feltmelding`-id-en i F7 refereres ikke | false | avvist | Meldingen står i samme `<dd>` som verdien og er knyttet til `<dt>` via `<dl>`-strukturen (WCAG 1.3.1); det finnes ikke noe inndatafelt å beskrive |
| 42 | ECH | Landemerket `<section aria-labelledby>` rundt hele F7 er fjernet | low | avvist | F7 ligger i `<main>` (`App.tsx:221`) med h1 og tre navngitte regioner (h2). Bryter ikke WCAG 1.3.1/2.4.1 eller noe kriterium |
| 43 | ECH | F7 krasjer med `forslag = []` | false | avvist | Stoppet i `analyser.ts:53`; invarianten `forslag.length ≥ 1` er dokumentert |
| 44 | ECH | Eksakt `getByText` i AnalyseF6 er skjør | false | avvist | Testdataene er faste, og testen er grønn |

### Review Findings

- [x] [Review][Decision→Patch] Årsakstekst for ugyldig dato som i F4 [client/src/analyse/gjennomgangsberegning.ts:57] — rettet (D1, alt. B)
- [x] [Review][Defer] Verdiformat og autoritativ kilde for redigerbare verdier i 3.5 [client/src/analyse/gjennomgangstilstand.ts:18] — deferred: avklares med Elias før CHECKPOINT 1 for 3.5 («Åpne punkter» nr. 14)
- [x] [Review][Patch] Test for «Godkjent»/«Avvist» og teller som ikke står på null [tests/client/Gjennomgang.test.tsx] — rettet (P1)
- [x] [Review][Patch] Manuell prosedyre for 3.3b beskriver gammel F7 [docs/testplan/3-3b-manuell-verifikasjon.md:28] — rettet (P2)
- [x] [Review][Patch] Faktiske feil i begrunnelsene for #8 og #15 — korrigert
- Avvist: nr. 26–44 i tabellen over, med begrunnelse.
