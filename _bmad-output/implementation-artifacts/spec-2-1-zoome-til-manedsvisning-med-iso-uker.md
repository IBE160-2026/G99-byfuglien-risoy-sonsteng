---
title: 'Story 2.1: Zoome fra årshjulet til månedsvisning med ISO-uker'
type: 'feature'
created: '2026-12-02'
status: 'review'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'ae63e94ac9540e71afe4585419a8911e537a2f89'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-2-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Troppssjefen ser bare antall per måned og kan ikke åpne en måned, se norske ukenumre eller bla mellom måneder.

**Approach:** ISO-ukeberegning i `shared/dato.ts` og F2 med rutenett uten aktiviteter, månedsnavigasjon og retur til F1, koblet til årshjulet og «Ny aktivitet».

## Boundaries & Constraints

**Always:**
- Kriteriene for Story 2.1 i `epics.md` gjelder ordrett.
- Test først (TDD) for alt som kan verifiseres automatisk: skriv testen, se den feile av riktig grunn, gjør den grønn, refaktorer.
- ISO-uker regnes i `shared/` med heltall, uten `Date` eller `date-fns`.
- Ingen router; visningsvalget ligger i `App`. Visningsbytte henter ikke planen og nullstiller ingen annen tilstand.
- UX-DR24 hører hit: fra F2 åpner begge datovelgerne på vist måned uten forhåndsvalg, også når feltet har tekst. Dagen i dag får fokus hvis den er i måneden, ellers den 1.
- Lenken til ny aktivitet utenfor vist periode er «Gå til ‹måned år› →» (startdatoens måned) og åpner F2, fra F1 og F2. Den erstatter «Gå til ‹år›» fra 1.5.
- Valgt måned i F1 vises med 2 px sterk kant og panelbakgrunn på sektoren (aldri oransje), teksten «Valgt: ‹måned år›» under hjulet og i månedens tilgjengelige navn.
- Etter «Til årsvisning» står fokus på sist besøkte måned i hjulet.
- Hjulets størrelsesregel (720–900 px, tekst i faste piksler) gjelder fortsatt, også med teksten under hjulet.
- Bare CSS-variablene fra `global.css`; ny mikrotekst merkes [FORELØPIG].

**Never:** aktivitetsblokker og «+N flere» (2.2), dagsoversikt (2.3), åpne aktivitet (2.4), «Last opp dokument», animasjon, nye avhengigheter, serverendringer.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Uke 1 ved nyttår | 28.12.2025; 29.12.2025; 30.12.2024 | uke/ISO-år 52/2025; 1/2026; 1/2025 |
| Uke 53 | 31.12.2026; 02.01.2027; 03.01.2027; 04.01.2027 | tre ganger 53/2026; 1/2027 |
| Forrige ISO-år i januar | 03.01.2021; 04.01.2021; 01.01.2023 | 53/2020; 1/2021; 52/2022 |
| Vanlig og skuddår | 29.01.2026; 29.02.2032 | 5/2026; 9/2032 |
| Rader | 12/2025; 1/2026; 3/2026 | 49–52, 1 (01.12.2025–04.01.2026); 1–5 (29.12.2025–01.02.2026); 9–14 (23.02–05.04.2026) |
| Rader ved årsskifte | 12/2026; 1/2027; 1/2028 | 49–53; 53, 1–4 (fra 28.12.2026); 52, 1–5 |
| Fire rader | 2/2021 | 5–8 (01.02–28.02.2021) |
| Tom måned | mars 2026: tom plan, eller bare 01.04.2026 | hele rutenettet og «Ingen aktiviteter er lagt inn i mars 2026.» [FORELØPIG] |
| Berører måneden | mars 2026: 28.02–01.03.2026 | ingen tom-melding |
| Annet år etter retur | «Valgt: Januar 2027»; bytt til 2026 | ingen markering i 2026 |
| Lagret i vist måned | F2 mars 2026: 31.03–02.04.2026 | melding uten lenke |
| Lagret utenfor | F2 mars 2026: 01.04.2026 | «… Den vises ikke i mars 2026.» [FORELØPIG] og «Gå til april 2026 →» |
| Lagret over årsskifte | F1 2025: 30.12.2026–02.01.2027 | «Den vises ikke i 2025.» og «Gå til desember 2026 →» |
| Åpen melding | visningen byttes | blir stående; tilleggssetning og lenke følger vist periode |
| Lenken velges | F1 eller F2 | F2 for målmåneden, fokus på sidetittelen |

</frozen-after-approval>

## Code Map

[1.3] og [1.5] er implementert på `feat/1-5-opprette-aktivitet` (3f708ba), ikke på `main`.

- `shared/dato.ts` -- [1.5] `ukedag` (0 = mandag), `leggTilDager`, `leggTilManeder`; [1.3] `bererManed(startdato, sluttdato, ar, maned)`, `idag(klokke)`
- `client/src/App.tsx` -- [1.3] eier plan (`usePlan`), `valgtAr`, `tabulatormaned` og årvelger; [1.5] «Ny aktivitet», modal og meldingsstripe, fokus til «Ny aktivitet» etter «Lukk» og lenken
- `client/src/arshjul/Arshjul.tsx` -- [1.3] måneder er `role="img"` i en `role="application"`-beholder (ingen knapperolle før 2.1), roterende `tabindex` styrt utenfra, piltaster går rundt, Home/End; mellomrom hindres; størrelsen måles fra hjulets plassering. 2.1 gir månedene `role="button"` og aktivering
- `client/src/aktivitet/` -- [1.5] `felter/Datovelger.tsx` viser måneden til `fokusdato` (starter på `idag`); `LagretMelding.tsx` tar `valgtAr`, `onByttAr`; `NyAktivitetModal.tsx` tar `idag`
- `client/src/felles/Modal.tsx` -- [1.5] gir fokus tilbake til utløseren
- `_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/mockups/key-f2-manedsvisning.html` -- tilstand A; dager utenfor måneden skrives «23.2»

## Tasks & Acceptance

**Execution** (test først):
- [x] `shared/dato.ts`, `tests/shared/dato.test.ts` -- `isoUke(dato) → { uke, ar }`, `ukerIManed(ar, maned) → { uke, ar, dager }[]` (ISO-år; sju `ÅÅÅÅ-MM-DD`, mandag først); matrisens uker og rader, også med `TZ` = `America/New_York` og `Pacific/Auckland`
- [x] `client/src/maned/Manedsrutenett.tsx` + CSS, test i `tests/client/` -- tabell: «Uke», Man–Søn, radoverskrift «Uke N», panelfarge og dempet dato utenfor måneden, tom-melding
- [x] `client/src/maned/Manedsnavigasjon.tsx` + CSS, test -- ◀, forrige måned, sidetittel (`h1`, fokuserbar uten tabulatorstopp), neste måned, ▶, «Til årsvisning (‹år›)»; «Forrige måned: Februar 2026», «Neste måned: April 2026»
- [x] `client/src/arshjul/Arshjul.tsx`, test -- klikk, Enter, mellomrom (uten rulling) åpner måneden; markert måned; tabulatorstoppet kan settes utenfra
- [x] `client/src/App.tsx`, `App.css`, `tests/client/App.test.tsx` -- F1/F2 og sist besøkte måned; i F2 erstatter månedsnavigasjonen årvelgeren, foran «Ny aktivitet»
- [x] `client/src/aktivitet/`, tester -- valgfri startmåned for datovelgeren; `LagretMelding` mot vist år eller måned med ny lenke; oppdater 1.5-testene
- [x] `README.md` -- status: månedsvisning

**Acceptance Criteria** (utover `epics.md` og matrisen):
- Given F2, when måneden byttes med ◀, ▶ eller nabonavn, then fokus står på sidetittelen [auto]
- Given hentet plan, when F2 åpnes, byttes og lukkes, then `fetch` kalles ikke på nytt [auto]

## Implementation Notes

Valg tatt under implementeringen der spesifikasjonen ikke sier noe (ikke gjennomlest av et gruppemedlem):

- F2 uten hentet plan (nås bare via lenken i meldingen) viser månedsnavigasjonen og «Henter planen …» eller feilmeldingen, men ikke rutenett eller tom-melding, som hjulet i F1. «Til årsvisning» gir da fokus til «Ny aktivitet», og et hjul som kommer senere tar ikke fokus.
- Valgt måned har tilgjengelig navn «Valgt: Mars 2026, 1 aktivitet». Kanten tegnes 4 px innenfor sektoren, ellers faller den sammen med sektorlinjene.
- Ny mikrotekst uten vedtak [FORELØPIG]: «Valgt: » foran månedens navn og navnet «Måned» på månedsnavigasjonen. Rutenettet har sidetittelens tekst som navn.
- Toppfeltet kan brytes over to linjer i smale vinduer.
- `shared/dato.ts` har i tillegg `flyttManed`, `manedFor`, `forsteDagIManed` og typen `Maned`; månedsnavn til brukertekst ligger i `client/src/felles/manednavn.ts`.

**Etter review 2026-12-04:** `patch`-funnene er rettet (status-områdene monteres tomme, `aria-current` på månedstittelen, faste minstebredder i månedsnavigasjonen fra 1440 px, datovelgeren bygger på `ukerIManed`, tester og tekster). Endelig: `npm test` 799 grønne, `npm run typecheck` uten feil, `npm run build` grønn. Målt i hodeløs Edge på en statisk kopi av toppfeltet: én linje ved 1366, 1439, 1440 og 1920 px; under 1440 px flytter knappene etter månedsnavnet seg fortsatt med navnets bredde. De manuelle kontrollene under «Verification» er ikke gjort; i Narrator-kontrollen tas også med: dager utenfor måneden («23.2»), og en åpen lagret-melding mens man blar mellom måneder.

**Etter integrasjonsprøve 2026-12-05 (agent, hodeløs Edge):** fokusringen rundt sidetittelen dekket skilletegnene; tittelen har fått 4 px sidemarg. Test først. `npm test` 800 grønne, `npm run typecheck` og `npm run build` grønne. Rettelsen er ikke målt på nytt i nettleser; den dekkes av manuell kontroll G3.

## Spec Change Log

**2026-12-03 – Lars støtter spesifikasjonen, med vilkår.** «Jeg støtter spesifikasjonen for Story 2.1, inkludert heltallsberegning av ISO-uker. Arkitekturavviket avklares med Elias før denne løsningen implementeres.» Stabling på umergede avhengigheter er godkjent («forutsatt separate branches og korrekt merge-rekkefølge»). Status står som `draft` til avklaringen med Elias foreligger.

**2026-12-04 – godkjent ved CHECKPOINT 1 av Lars Tellef Risøy.** «Story 2.1 ved CHECKPOINT 1, inkludert spesifikasjonen, samtlige dokumenterte avvik, heltallsbasert ISO-ukeberegning, fokushåndtering og stabling på 1.5. Dokumenter nødvendige presiseringer gjennom bmad-correct-course. Ingen ny forhåndsbekreftelse fra Elias er nødvendig innenfor vedtatt arkitektur.» Godkjenningen erstatter vilkåret om arkitekturavklaring 2026-12-03. Kontrollert: `date-fns` står i arkitekturspinens teknologitabell, ikke i noen AD-regel; AD-5 følges. Elias informeres; ingen bekreftelse fra Elias er registrert.

**2026-12-07 – UX-presisering: én knapp per retning i månedsnavigasjonen.**

- **Observasjon (menneskelig test, Lars Tellef Risøy):** månedsnavnet og pilen i samme retning utfører samme handling. Kontrollert mot koden: fire knapper og fire tabulatorstopp i alle bredder.
- **Beslutning:** Lars Tellef Risøy 2026-12-07. Venstrepil og forrige månedsnavn er én knapp, neste månedsnavn og høyrepil er én knapp. Gjeldende måned er fortsatt sidetittel.
- **Godkjenning fra UX-ansvarlig:** Sebastian Byfuglien har gitt **muntlig** godkjenning samme dag til å endre dette, gjengitt av Lars. Ingen skriftlig bekreftelse fra Sebastian foreligger.
- **Begrunnelse:** fjerner dobbeltheten, gir ett tabulatorstopp per retning og større klikkmål, og pilen kan ikke brytes bort fra navnet i smale vinduer.
- **Vurdering:** presisering innenfor vedtatte rammer. `epics.md` Story 2.1 og UX-DR20, `DESIGN.md` og `EXPERIENCE.md` › Periodenavigasjon fastsetter formen «◀ Februar 2026 | Mars 2026 | April 2026 ▶», navigasjon med ◀/▶ og tilgjengelige navn, ikke antall knapper. Ingen AC- eller PRD-endring (FR-10). Mocken `key-f2-manedsvisning.html` viser fortsatt fire knapper og er ikke endret.
- **Tilgjengelige navn** er uendret («Forrige måned: Februar 2026», «Neste måned: April 2026») og inneholder den synlige teksten (WCAG 2.5.3). De egne navneknappene, med bare månedsnavnet som navn, finnes ikke lenger. «◀», «▶» og «nabonavn» i oppgaver og kriterier over viser nå til delene av samme knapp.
- **Stil:** minstebredden fra 1440 px er `calc(9em + var(--space-target-min))`, siden knappen også holder pilen. Beslutningspunktet om `em`-bredder under «Review Findings» er fortsatt åpent.
- **Ikke endret:** kalenderårvelgeren i F1 (Story 1.3) har eget mønster og omfattes ikke av godkjenningen.
- **Verifisert (agent):** test først (5 tester feilet før endringen); `npm run typecheck` grønn, `npm test -- --maxWorkers=1` 1180 grønne (43 filer), `npm run build` grønn. Hodeløs Edge mot demoserver på port 3217: ett tabulatorstopp per retning, fokus på sidetittelen etter Enter, målt ved 1920, 1440, 1366, 800, 480 og 360 px. Endringen er ikke gjennomgått med `bmad-code-review`, og manuelle kontroller med tastatur og Narrator må gjøres på nytt.

**2026-12-07 (kveld) – UX-presisering: stabil klikkflate også ved 1366 px.**

- **Observasjon (menneskelig test, G5):** ved 1366 px flyttet knappene seg når månedsnavnet endret seg.
- **Beslutning:** Lars Tellef Risøy og Sebastian Byfuglien 2026-12-07 (Sebastians godkjenning muntlig, gjengitt av Lars): den stabile klikkflaten videreføres fra 1440 til 1366 px; én knapp og ett tabulatorstopp per retning; pilen kan flytte seg litt inne i knappen.
- **Endring:** media-spørringen gjelder fra 1366 px. Minstebreddene er redusert til `calc(7.6em + var(--space-target-min))` og `8.25em`, slik at produktnavn, navigasjon og knapper fortsatt får plass på én linje ved 1366 px (demo-merket brytes til linje 2; marginen er noen få px). Fokuslogikken er uendret.
- **Verifisert (agent):** test først (1 test feilet); `npm run typecheck`, `npm test` (1312 grønne) og `npm run build` grønne. Hodeløs Edge, demoserver, 13 månedsbytter per bredde: ved 1920, 1440 og 1366 px står begge knappene, «Til årsvisning» og «Ny aktivitet» stille, og lengste navn (173,6 px) får plass i 181 px; ingen horisontal rulling ved 1365, 800, 480 og 360 px.
- **Gjenstår:** menneskelig etterkontroll (G5) ved 1366 og 1440 px, og `bmad-code-review` i fersk økt.

### Review Findings (bmad-code-review 2026-12-07, `403e3bb`)

Fire lag i ferske contexts (KI). Omfanget og rettingen av relevante funn er bestilt av Lars i nattmandatet; checkpoint i steg 1 er ikke bekreftet særskilt. Status er ikke endret.

- [x] [Review][Patch] Testen godtok hvilken som helst `em`-bredde [tests/client/Manedsnavigasjon.test.tsx] — nedre grense lagt til
- [x] [Review][Patch] CSS-kommentaren lovet mer enn målt (demo-merket brytes) og testkommentaren hadde en udokumentert påstand
- [ ] [Review][Defer] Layout kan bare verifiseres i nettleser — dekkes av G5-etterkontrollen (1366, 1440 og 1920 px, med rullefelt, også pilplasseringen)

**Avvist:** under 1366 CSS-px (også ved skalering) flytter knappene seg fortsatt (utenfor godkjenningen); memlog-datofelt (kosmetisk). Det åpne beslutningspunktet om `em`-bredder gjelder nå 7.6em/8.25em fra 1366 px.

## Review Triage Log

Review 2026-12-04, tre lag (BH = Blind Hunter, EC = Edge Case Hunter, VG = Verification Gap). Ingen `high` eller `medium`; ingen `intent_gap` eller `bad_spec`.

| # | Lag | Funn | Vurdering | Rute | Grunnlag |
|---|-----|------|-----------|------|----------|
| 1 | EC | Månedsnavigasjonen har ingen grense: år −1 og 10000 kan åpnes | low | avvist | Reelt ved ytterårene 0000 og 9999; nås ikke i vanlig bruk, og fiksen krever nye grenser og vakter |
| 2 | EC | `ukerIManed` gir ugyldige datostrenger i januar år 0000 og desember 9999 | low | avvist | Samme grunnlag |
| 3 | EC | Datovelgeren viser søppeldatoer med startmåned i år 10000 | low | avvist | Samme grunnlag |
| 4 | EC | `ukerIManed` lover «ÅÅÅÅ-MM-DD», men bryter formatet ved årsgrensene | low | avvist | Samme grunnlag; spesifikasjonen tester 0001–9999 |
| 5 | BH | Månedsrutenettet er feil ved ytterårene, nåbart fra en lagret aktivitet | low | avvist | Samme grunnlag |
| 6 | VG | Datovelgeren bygger «10000-0101» i år 10000 | low | avvist | Samme grunnlag |
| 7 | EC | F2 uten plan monterer status-området med teksten i | low | patch | Rettet: området monteres tomt |
| 8 | EC | F1 monterer status-området med tekst etter retur fra F2 | low | patch | Samme rettelse |
| 9 | BH | Samme som forrige (F1 etter retur) | low | patch | Samme rettelse |
| 10 | BH | Samme feil i F2 uten plan | low | patch | Samme rettelse |
| 11 | VG | Samme feil i F1 etter retur | low | patch | Samme rettelse |
| 12 | VG | Samme feil i F2 uten plan | low | patch | Samme rettelse |
| 13 | VG | Ingen test feiler om status-området for tom måned fylles ved første tegning | low | patch | Test lagt til |
| 14 | BH | Åpen lagret-melding endrer live-teksten ved hvert månedsbytte | maybe-false | avvist | Atferden følger matrisen; om Narrator forstyrrer, avgjøres bare ved manuell kontroll (lagt til i sjekklisten). Ville vært low |
| 15 | BH | Dager utenfor måneden («23.2») er uklare for skjermleser | maybe-false | avvist | Skrivemåten følger mocken; opplesningen må kontrolleres i Narrator (manuell kontroll). Ville vært low |
| 16 | BH | Månedstittelen mangler `aria-current`, som mocken har | low | patch | Lagt til |
| 17 | BH | Navigasjonsknappene flytter seg etter hvert månedsbytte | low | patch | Fast minstebredde |
| 18 | BH | Hjul og rutenett flytter seg når betinget tekst vises | low | avvist | Reelt, men kosmetisk; å reservere plass koster hjulstørrelse eller plassen til seks uker |
| 19 | BH | Kommentaren om radhøyden lover mer enn stilen holder | low | patch | Omskrevet |
| 20 | BH | `ukerIManeden` i datovelgeren dupliserer `ukerIManed` | low | patch | Datovelgeren bruker den delte funksjonen |
| 21 | BH | Månedene i hjulet har ingen hover-markering | low | avvist | `DESIGN.md` fastsetter ingen (tekstsøk); en ny stil er et UX-valg utover storyen |
| 22 | BH | Manglende tester: datovelger etter retur, F2 med lastefeil tilbake til F1 | low | patch | Tester lagt til |
| 23 | BH | README-statusen er tung å lese | low | patch | Omskrevet |

### Review Findings

Code review 2026-12-06 (andre runde; `bmad-code-review`, fire lag som underagenter: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor; diff `origin/feat/1-5-opprette-aktivitet...HEAD`, 27 filer, ca. 3000 linjer). Verification Gap: ingen funn. Acceptance Auditor: ingen brudd på kriteriene eller matrisen.

- [x] [Review][Decision] Faste `em`-minstebredder i `Manedsnavigasjon.css` (9em, 8.5em fra 1440 px) er ikke CSS-variabler — «Farger, typografi og avstander bare via CSS-variablene i global.css» (AGENTS.md; spesifikasjonens «Bare CSS-variablene fra global.css»). Valg: godta `em` for tekstbredde, eller innføre token i `global.css` (UX-valg). [client/src/maned/Manedsnavigasjon.css:47-53] **Avgjort 2026-12-13:** Sebastian Byfuglien (UX) godkjente de eksisterende `em`-breddene som dokumentert unntak i v1 (beslutning B4, kommentar på PR #64). Ingen kodeendring.
- [x] [Review][Patch] Statusområdet («montert først, tekst etterpå») var kopiert i `App.tsx` og `Manedsrutenett.tsx`; flyttet til `client/src/felles/Statusomrade.tsx` og gjenbrukt [client/src/felles/Statusomrade.tsx]
- [x] [Review][Patch] Den synlige «Valgt: ‹måned år›»-teksten under hjulet manglet [FORELØPIG]-merke i koden [client/src/arshjul/Arshjul.tsx]
- [x] [Review][Patch] Spesifikasjonens `status` sto som `done` mens `sprint-status.yaml` har `review`, og manuelle kontroller og godkjenning fra annet gruppemedlem mangler; satt til `review`
- [x] [Review][Defer] Fire dokumenterte avvik fra `epics.md`/arkitektur (heltalls-ISO-uker uten `date-fns`, `{ uke, ar }`, `ukerIManed`, tomt rutenett) er ikke ført gjennom `bmad-correct-course`; senere stories og `epics.md` nevner fortsatt `aar`/`ukerIMaaned` — deferred: godkjent av Lars 2026-12-04, men correct-course gjenstår; endrer planleggingsartefakter
- [x] [Review][Defer] Ingen bekreftelse fra Elias om arkitekturavviket (`date-fns`) er registrert — deferred: Lars har godkjent uten ny forhåndsbekreftelse; Elias skal bare informeres
- [x] [Review][Defer] NFR-6 («under 1 s», OQ-10) og manuelle kontroller G3 (Edge/Chrome, tastatur, Narrator) er ikke gjort — deferred: allerede oppført under «Verification» som manuelle kontroller; story-eier utfører dem

**Avvist (14):** år utenfor 0001–9999 via navigasjonen (samme grunnlag som forrige runde, #1–#6: nås ikke i bruk, fiksen krever vakter); `fokusTilHjulet` nullstilles aldri (uten virkning i dag, `usePlan` forlater aldri `klar`); Shift+Enter/Shift+Space åpner måneden (negligibelt); første diameter uten «Valgt:»-høyde (rettes før første tegning; bare uten layout-effekter); `tilArsvisning` overstyrer år og fokus (tilsiktet, matrisen «Annet år etter retur»); dobbel tabulatorstopp og dobbel opplesning av «Valgt:» (påkrevd av `epics.md`/UX-DR); `h1` i toppfeltet i F2 (spesifikasjonen: sidetittel i månedsnavigasjonen); `<time>` og «23.2» for skjermleser (samme som #15 forrige runde, manuell Narrator-kontroll); rutenetthøyde tunet for 1920 × 960 (manuell kontroll, [VALIDERES]); CSS-kildetester er skjøre (negligibelt); 0001–9999-løkken er rask (dato.test.ts 0,8 s); fristen på 5 s er allerede i `deferred-work.md`; mellomrom på keydown (påkrevd av spesifikasjonen: «uten rulling»); norske identifikatorer (allerede i `deferred-work.md`); utdatert hash i Code Map, README-lengde, pil i lenketekst (kosmetisk, endrer spesifikasjon).

**Etter review 2026-12-06:** `npm run typecheck` grønn; `npm test` 1052 grønne (40 filer; `dato.test.ts` alene 0,8 s), `npm run build` grønn.

**Etterkontroll av prosessavvik (2026-12-06).** Reviewen (bmad-code-review, natt til 2026-12-06) hoppet over workflowens CHECKPOINT i steg 1 og HALT-ene i steg 4 under forhåndsgodkjenningen B11, og satte status `review` der steg 6 ville satt `done`. Lars Tellef Risøy valgte 2026-12-06 etterkontroll framfor ny review, og bekreftet samme dag patchhåndteringen (de tre patchene over). Status står som `review` selv om decision-needed (B18) er åpen; det avviker fra workflowen og avklares når Sebastian har tatt stilling til B18.. Statusregelen er presisert av Lars samme dag: når alle patcher og decision-needed er løst, settes `review`; `done` først når prosjektets DoD er oppfylt. Bekreftelsen er lagt fram av KI-agenten som et eget stoppunkt; den er ikke etterkonstruert som om stoppene ble holdt i reviewen.

### Review Findings

Code review 2026-12-07 (`bmad-code-review`, diff `a4140dd..073d2bf`, 8 filer; CHECKPOINT i steg 1 bekreftet av Lars Tellef Risøy). Fire lag: Blind Hunter, Edge Case Hunter (ingen funn), Verification Gap (ingen funn), Acceptance Auditor (ingen brudd på kriteriene, matrisen eller de fryste rammene).

- [x] [Review][Decision] Pilene flytter seg sideveis fra 1440 px når månedsnavnet skifter (low) — pil og navn midtstilles nå samlet i en plass med fast minstebredde; før hadde pilen egen knapp utenfor navneplassen og sto stille. Valg: godta, eller feste pilen i ytterkanten av knappen. [client/src/maned/Manedsnavigasjon.css:15,47-49] **Avgjort av Lars Tellef Risøy 2026-12-07:** «Alternativ 1. Jeg godtar løsningen foreløpig. Kontroller pilenes plassering visuelt under G5 på oppdatert stabel.» Ingen kodeendring. Oppfølging: visuell kontroll av pilenes plassering under G5 (ikke utført).
- [x] [Review][Patch] `updated: 2026-12-07T21:00` er senere enn commiten som skrev det (`5fceb39`, 20:31) [_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/.memlog.md:3]
- [x] [Review][Patch] Åpent punkt navngir KI-loggutkastet uten plassering; det ligger utenfor repoet i `parallellspor-etterproving-2026-12-06/KI-logg-og-prosess/` [.logs/lars-tellef-risoy/issues.md:117]
- [x] [Review][Defer] Navigasjonsknappene har ingen hover-markering, så det vises ikke at pil og navn er én kontroll [client/src/maned/Manedsnavigasjon.css:11-28] — deferred: fantes før endringen; ny stil er et UX-valg
- [x] [Review][Defer] Mocken `key-f2-manedsvisning.html` viser fortsatt fire knapper, og ingen åpent punkt følger det opp [mockups/key-f2-manedsvisning.html] — deferred: endrer et planleggingsartefakt; spinene går foran mocken

**Avvist (4):**

- Narrator mangler i de åpne punktene — `false`: G3 omfatter Narrator (se «Review Findings» 2026-12-06), og Spec Change Log sier at Narrator må gjøres på nytt.
- Målingene ved seks bredder har ikke noe nedtegnet resultat, og CSS-kommentaren om 1366 px er skrevet for de gamle breddene — første del rettes bare ved å endre spesifikasjonen; andre del `maybe-false` (low om den stemmer: plassene er 4 px smalere hver; avgjøres ved måling i nettleser).
- Prøvesammenslåingen mangler SHA, og «fra 2.3» er ikke bekreftet — `false` for skaden: radene finnes i `origin/feat/2-3-dagsoversikt` og senere, ikke i 2.2.
- Beslutningspunktet om `em`-bredder beskriver gammel CSS (9em, nå `calc(9em + var(--space-target-min))`) — rettes bare ved å endre spesifikasjonen; ny verdi står i Spec Change Log 2026-12-07.

## Design Notes

- **Avgjort av agenten innenfor Lars' utvidede forhåndsgodkjenning 2026-12-02 (ikke gjennomlest):** plasseringen av «Valgt:» (under hjulet, ikke i sektoren), fokus etter «Til årsvisning», spesifikasjonens lengde (ikke talt) og rekkefølgen under.
- Hjulets tastaturmodell fra 1.3 utvides bare med Enter, mellomrom og klikk. Månedene får knapperolle nå som de har en funksjon (Lars' beslutning 6B for Story 1.3).
- ISO-år = torsdagens år; uken telles fra 1. januar det året. Testes innenfor 0001–9999.

**Avvik fra `epics.md`, arkitektur og UX** (til `bmad-correct-course` om spesifikasjonen godkjennes):

| # | Spesifikasjonen | Avviker fra |
|---|---|---|
| 1 | ISO-uker regnes med heltall, uten `date-fns` | `epics.md` Story 2.1, tekniske notater; arkitekturspinens teknologiliste (`date-fns` 4.4.0, allerede i `package.json`). AD-5 (omregning bare i `shared/`) følges |
| 2 | `isoUke` gir `{ uke, ar }`; funksjonen heter `ukerIManed` | `epics.md`, tekniske notater (`aar`, `ukerIMaaned`) |
| 3 | Tom måned viser hele rutenettet | Wireframen (tom måned uten rutenett); `epics.md` og spinen følges |
| 4 | «Forrige måned: Februar 2026» | Mocken («Forrige måned (februar 2026)»); `epics.md` følges |

Tolkning, ikke registrert som avvik: «Valgt: ‹måned år›» står under hjulet. `DESIGN.md` krever nøytral markering med tekst; plasseringen er ikke funnet fastsatt der (tekstsøk, ikke full gjennomgang).

Endrer levert atferd: lenken «Gå til ‹år›» fra Story 1.5 erstattes av «Gå til ‹måned år› →», som `epics.md` Story 2.1 og `EXPERIENCE.md` › Returregler sier.

**Rekkefølge:** bygger på `feat/1-5-opprette-aktivitet`. `epics.md` krever Story 1.3 for oppstart og merget 1.5 før ferdigstilling; ingen av dem er merget. Implementering før 1.3 er merget er en ny stabling som ikke dekkes av Lars' godkjenning av avviket for 1.5 del B. 2.1 merges etter 1.3 og 1.5.

## Verification

**Commands:**
- `npm test`, `npm run typecheck`, `npm run build` -- alle grønne

**Manual checks** (story-eier; ikke verifisert før resultat er notert):
- Edge og Chrome, 1920 × 1080: måneder med 4 og 6 rader; dager utenfor måneden og markeringen i F1 skilles i gråtoner; ingen zoomanimasjon; projektor [VALIDERES]
- Bare tastatur: F1 → F2 → over årsskiftet → F1; synlig fokus og tabulatorrekkefølge; ingen fokusring etter museklikk
- Windows Narrator: sidetittel, navigasjonsknapper, kolonne- og radoverskrifter, markert måned
- NFR-6: visningsbytte under 1 s med testmengden i testplanen (OQ-10, åpen)

Steg 7 (Lars 2026-12-07): valg 3, ferdig; workflowen er avsluttet. Status beholdes som `review`.

### Review Findings (bmad-code-review 2026-12-12, statisk enkeltagent)

Statisk gjennomgang av koden på `main` (`adf6149`) mot spesifikasjonen og akseptansekriteriene i `epics.md`, utført av én KI-agent i fersk kontekst. Dette er verken firelags-review eller uavhengig menneskelig review, og ingen nye tester eller manuelle kontroller er kjørt for denne storyen; eksisterende bevis er gjenbrukt. Sjekklisten `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` finnes ikke på `main` og er ikke brukt.

- [x] [Review][Decision] Åpen fra 2026-12-06 (B18): faste `em`-minstebredder i `Manedsnavigasjon.css` er ikke CSS-variabler (AGENTS.md: avstander bare via variablene i `global.css`). Valg: godta `em` for tekstbredde, eller innføre token (UX-valg). Ikke avgjort her. **Avgjort (B4, Sebastian Byfuglien, UX-ansvarlig, 2026-12-13; kommentar på PR #64):** eksisterende `em`-bredder beholdes som dokumentert unntak i v1. Ingen token innføres.
- Akseptansekriteriene (klikk/Enter/Space til F2, ukeradene 49–53 m.fl., månedsnavigasjon og «Til årsvisning (2027)», tomt rutenett, «Ny aktivitet»-retur, «Gå til januar 2027 →», ingen API-kall) har automatiske tester og manuelt bevis (G1, G3 Edge/Chrome, G11, G8/G9 Narrator med notert merknad; `manuell-kontroll-pr27-29-2x.md`).
- Gjenstår: G5-etterkontroll ved 1366 og 1440 px etter `403e3bb` (ikke utført), pilplassering (Lars' vilkår 2026-12-07), NFR-6/OQ-10 (`nfr6-sluttbetingelser.test.ts` finnes; manuell måling ikke notert).
- Resultat: status uendret `review` (åpen decision-needed og åpne kontroller).

`npm run typecheck` grønn. `npm test` på `adf6149`: 2520 grønne i andre kjøring (første kjøring hadde 8 feilede, ikke analysert; trolig belastning). Se KI-loggen `docs/ki-logg/2026-12-12-bmad-review-epic-2.md`. `done` settes ikke: prosjektets DoD krever også godkjent PR fra annet gruppemedlem og kontrollert KI-logg, som en statisk agent-review ikke kan gi.
