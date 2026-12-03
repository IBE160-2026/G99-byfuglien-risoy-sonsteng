---
title: 'Story 1.6: Feltvalidering, feiloppsummering og merknadsgrense i skjemaet'
type: 'feature'
created: '2026-12-02'
status: 'ready-for-dev'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** F4 viser feltfeil først ved «Lagre», har ingen oversikt over feilene eller tegnteller, og «Avbryt»/Esc kaster utfylte verdier uten spørsmål.

**Approach:** Utvide skjemaet fra 1.5 med validering ved forlatt felt, feiloppsummering med lenker, tegnteller og «Forkaste endringene?» i samme modal, med reglene i `shared/`.

## Boundaries & Constraints

**Always:**
- Akseptansekriteriene for Story 1.6 i `epics.md` gjelder.
- Test først for alt som kan verifiseres automatisk.
- `valider()`, `tellTegn()`, `rensTekst()` og `MAX_NOTE_CHARS` fra `shared/`; ingen egne regler i `client/`, ingen `maxlength`, teksten skrives aldri om eller forkortes.
- «Lagre» blir aldri utilgjengelig på grunn av feltfeil.
- 1.5-reglene om sperre, lagringsutfall, «Lagre likevel» og ett skrivekall gjelder. 1.6 erstatter at feltmeldinger står til neste «Lagre», og at «Avbryt»/Esc alltid lukker direkte.
- Gir serveren feltfeil etter et tidligere ukjent utfall, beholder advarselen øverst fokus; oppsummering og feltmeldinger vises under.
- «Avbryt»/Esc i et endret skjema etter ukjent utfall (også under henting og senere i samme skjema) spør, med teksten «Et tidligere lagringsforsøk kan likevel være lagret. Det som står i skjemaet, forsvinner. Kontroller planen etterpå.» [FORELØPIG] i stedet for «Endringene du har gjort, blir ikke lagret.»
- Komponentene kan gjenbrukes (2.5, 3.5). Bare CSS-variabler; ren tekst; bokmål; ny mikrotekst merkes [FORELØPIG].

**Never:** endringer i `App.tsx` og `App.css`, serverkode, nye avhengigheter eller feilkoder, stablet modal, redigering (2.5) eller gjennomgang (3.5).

## I/O & Edge-Case Matrix

| Scenario | Input / tilstand | Forventet | Feilhåndtering |
|---|---|---|---|
| Forlatt felt | tom «Tittel» forlates | «! Må rettes: Mangler – …» under feltet, 4 px ramme, `aria-invalid`, `aria-describedby` | Ubesøkte felt har ingen melding |
| Bare mellomrom | tittel eller ansvarsområde | «! Må rettes: Mangler – feltet kan ikke bare inneholde mellomrom» | N/A |
| Datofelt | fokus mellom tekst, datovelgerknapp og velger | Feltet er ikke forlatt | N/A |
| Ugyldig dato | `30.02.2026`, `2026-03-14` forlates | «Ugyldig – datoen må være en ekte dato skrevet som dd.mm.åååå» | N/A |
| Datorekkefølge | start 14.03, slutt 12.03; slutt forlates; start rettes til 12.03 og forlates | Feilen vises på sluttdato og forsvinner | Ubesøkt sluttdato får ingen melding før «Lagre» |
| «Lagre» med feil | sluttdato, kategori, ansvarsområde, merknader | Intet kall; «! 4 felt må rettes før lagring:» med lenker i skjemarekkefølge; alle feltmeldinger; fokus «Sluttdato» | Lenke gir fokus til feltet |
| Retting | felt rettes og forlates | Melding og lenke fjernes; uten feil fjernes oppsummeringen | Så lenge den vises, legges nye feil til; er den borte, kommer den først ved neste «Lagre» |
| Teller | tom; 5 000; 5 001; 5 120 tegn | «0 tegn · maks 5 000 tegn»; «5 000 tegn · …»; «1 tegn over grensen · …»; «120 tegn over grensen · …» | Over grensen: *ugyldig* ved forlatt felt og «Lagre» |
| For lang merknad | 6 000 tegn limes inn | Beholdt uendret; lagring blokkert | Aldri forkortet |
| Serverens feltfeil etter ukjent utfall | `VALIDATION_FAILED` med felttreff | Feltmeldinger og oppsummering; advarselen øverst har fokus | N/A |
| Forkaste etter ukjent utfall | «Avbryt»/Esc i endret skjema | Bekreftelsen med teksten om tidligere lagringsforsøk | Aldri «blir ikke lagret» |
| Serverens feltfeil | `VALIDATION_FAILED` med felttreff, uten tidligere ukjent utfall | Feltmeldinger og oppsummering fra `details`; fokus til første felt i skjemarekkefølge | Meldingen står til verdien (for sluttdato også startdato) endres; uten felttreff som i 1.5 |
| Uendret skjema | «Avbryt»/Esc | Lukkes direkte; fokus til «Ny aktivitet» | N/A |
| Endret skjema | «Avbryt»/Esc, uten tidligere ukjent utfall | Samme modal: «Forkaste endringene?», «Endringene du har gjort, blir ikke lagret.»; «Fortsett redigeringen» (primær, først, fokus), «Forkast endringene» (sekundær) | N/A |
| Fortsette | «Fortsett redigeringen» eller Esc | Skjemaet med verdier og meldinger; fokus tilbake til elementet fra før | Finnes det ikke lenger: «Tittel» |
| Forkaste | «Forkast endringene» | Lukkes uten kall; fokus til «Ny aktivitet» | N/A |
| Esc ellers | åpen datovelger; pågående lagring | Bare velgeren lukkes; ingenting skjer | N/A |

</frozen-after-approval>

## Code Map

- `client/src/aktivitet/NyAktivitetModal.tsx` -- eier `felter`, `feltfeil`, faser, `maBekreftes` («Lagre likevel») og får `startHenting` fra `App`; `TOMME_FELTER` er startverdien; endres i `lagre`, `visBekreftetFeil` (felttreff flytter ikke fokus) og `lukk`; gjenbruk mønsteret `meldingsfokus`.
- `client/src/aktivitet/felter/` -- kontrollerte felt; `Feltramme` samler `aria-describedby` og rommer hele feltet, også datovelgeren; bare `Tekstfelt` tar `ref`; `Feltmelding` og feilrammen i `felter.css` gjenbrukes. Datovelgeren ligger i dokumentflyten.
- `client/src/felles/Modal.tsx` -- `tabulatorstopp` utelater ikke elementer under `[hidden]`; Esc kaller `onLukk`, men ikke ved gjentatt tast eller tekstkomponering.
- `client/src/App.tsx` -- kobler modalen og meldingsstripen (1.5 del B); uendret i 1.6.
- `shared/valider.ts` -- samme årsak for tomt felt og bare mellomrom; `formaterAntall` er privat; `FELTNAVN` er **ikke** skjemarekkefølgen (ansvarsområde står som nummer to).
- `shared/tekst.ts` -- `tellTegn` teller etter `rensTekst` (epics åpent punkt 12 er løst).
- `client/src/lagring/lagringsutfall.ts` -- uendret.
- `tests/client/NyAktivitetModal.test.tsx`, `fakeApi.ts` -- gjenbruk; «feltmeldingene står til neste «Lagre»» og testene som lukker et utfylt skjema må endres.

## Tasks & Acceptance

**Execution:**
- [ ] `shared/valider.ts`, `tests/shared/valider.test.ts` -- egen årsak for bare mellomrom i tittel og ansvarsområde; eksporter `formaterAntall`
- [ ] `client/src/aktivitet/feltvisning.ts`, `tests/client/feltvisning.test.ts` -- rene funksjoner: skjemarekkefølge og navn, synlige meldinger, oppsummering og første feil, tellertekst (CRLF, emoji), «endret»
- [ ] `client/src/aktivitet/felter/`, `tests/client/aktivitetsfelter.test.tsx` -- melding om forlatt felt, `ref` til kontrollen, teller i `Merknadsfelt`
- [ ] `client/src/aktivitet/Feiloppsummering.tsx` + CSS, `tests/client/Feiloppsummering.test.tsx` -- tittel og lenker
- [ ] `client/src/felles/Modal.tsx`, `tests/client/Modal.test.tsx` -- skjulte elementer er ikke tabulatorstopp
- [ ] `client/src/aktivitet/NyAktivitetModal.tsx` + CSS, `tests/client/NyAktivitetModal.test.tsx` -- koble sammen, bekreftelsen og alle matriserader
- [ ] `tests/client/App.test.tsx` -- fokus går til «Ny aktivitet» i toppfeltet etter direkte lukking og forkasting
- [ ] `README.md` -- status

**Acceptance Criteria:**
- Given kriteriene i Story 1.6, when matriseradene testes, then utfallet er som angitt [automatisk]
- Given merknadsfeltet, then `aria-describedby` peker på teller, eventuell feltmelding og sperreårsak, og telleren har ikke `aria-live`
- Given et museklikk på en knapp, lenke eller et annet felt, when feltet som forlates får eller mister melding, eller datovelgeren lukkes, then klikket virker første gang [manuelt]
- Given en lenke eller oppsummering med fokus som fjernes, then fokus blir i modalen, på feltet som ble forlatt
- Given sperrede felt, when de forlates, then meldingene endres ikke

## Implementation Notes

## Spec Change Log

**2026-12-03 – utgangspunkt oppdatert.** `feat/1-5-opprette-aktivitet` (6645425, etter `bmad-code-review` av 1.3 og 1.5) er merget inn før implementering. Det erstatter 3f708ba som utgangspunkt; 620 tester, typecheck og build var grønne.

**2026-12-03 – spesifikasjonen godkjent av Lars (CHECKPOINT 1).** «Jeg godkjenner spesifikasjonen for Story 1.6, inkludert de dokumenterte avvikene.» «Jeg godkjenner at 1.6 og 2.1 kan implementeres oppå umergede avhengigheter, forutsatt separate branches og korrekt merge-rekkefølge.» Godkjenningen avløser merknadene «ikke gjennomlest» og «ikke dekkes av Lars' godkjenning» under Design Notes.

## Review Triage Log

## Design Notes

**Tekniske valg:**
- Meldinger oppdateres bare ved forlatt felt og «Lagre», da for alle besøkte felt; telleren oppdateres løpende.
- Forlatt = fokus går ut av feltgruppen. Vindusbytte, og Esc fra et felt til bekreftelsen, teller ikke.
- Layoutskift må ikke stjele klikk, for eksempel ved å utsette oppdateringen til museknappen er sluppet. Løsningen må ikke forutsette `mouseup` fra kategorilisten.
- «Endret» = `rensTekst(verdi)` avviker fra `rensTekst(startverdi)`.
- Under bekreftelsen er modaltittelen «Forkaste endringene?» (wireframe F2). Skjemaet forblir montert i en skjult omslags-`div` (ikke `.ny-aktivitet`, der `display: grid` overstyrer `hidden`). Forklaringen knyttes til «Fortsett redigeringen». Avklares utfallet som *lagret* imens, lukkes modalen som i 1.5.
- Oppsummeringen står over skjemaet, under en eventuell toppmelding: `role="group"` navngitt av tittelen, understrekede lenker uten pil, ingen `aria-live`.
- Ved klientfeil etter ukjent utfall får første felt fokus, og toppmeldingen blir stående.

**Avgjort av agenten innenfor Lars' utvidede forhåndsgodkjenning 2026-12-02 (ikke gjennomlest):** fokus ved serverens feltfeil etter ukjent utfall (advarselen beholder fokus, så duplikatvarselet blir sett); egen bekreftelsestekst etter ukjent utfall; spesifikasjonen beholdes samlet selv om den trolig overstiger 1600 token (ikke talt).

**Avvik fra `epics.md`, arkitektur og UX** (presiseres ved neste `bmad-correct-course` om spesifikasjonen godkjennes):

| # | Spesifikasjonen | Avviker fra |
|---|---|---|
| 1 | Serverens feltfeil etter ukjent utfall: advarselen øverst beholder fokus | `epics.md` Story 1.6 (vises som klientfeil, med fokus på første feilfelt); `EXPERIENCE.md` Feiloppsummering og F4 «Lagring stoppet» (fokus til første relevante feil) |
| 2 | Egen tekst i forkastingsspørsmålet etter ukjent utfall [FORELØPIG] | `epics.md` Story 1.6 og `EXPERIENCE.md` mikrotekst («Endringene du har gjort, blir ikke lagret.») |
| 3 | Beholder kodens «velg en kategori fra listen» | F4-mocken («velg en kategori») |
| 4 | Merknadsmelding og teller følger spinene | Skissens kortere tekster |

Arkitektur: ingen avvik identifisert (ikke analysert på nytt).

**Rekkefølge:** bygger på `feat/1-5-opprette-aktivitet`, som bygger på Story 1.3. `epics.md` sier «Avhenger av: Story 1.5», og verken 1.3 eller 1.5 er merget. Implementering før merge er en ny stabling som ikke dekkes av Lars' godkjenning av avviket for 1.5 del B. 1.6 merges etter 1.3 og 1.5.

**[FORELØPIG] (Sebastian):** «Forkast endringene»; «feltet kan ikke bare inneholde mellomrom»; datoårsaken; «N tegn · maks 5 000 tegn» for 1–5 000 tegn; teksten i spørsmål 2.

## Verification

**Commands:**
- `npm ci` -- om worktreet mangler `node_modules`
- `npm test`, `npm run typecheck`, `npm run build` -- expected: grønne

**Manual checks (av Lars; ikke verifisert før resultatet er notert):**
- Edge og Chrome: hele flyten med bare tastatur; synlig fokus på lenker og bekreftelse; Tab når ikke det skjulte skjemaet
- Edge og Chrome med mus: klikkriteriet over, også med åpen datovelger og med kategorilisten
- Gråtoner: feilrammer og oppsummering forstås
- Windows Narrator: feltmelding og teller leses ved feltet, ikke per tastetrykk; bekreftelsen leses opp
