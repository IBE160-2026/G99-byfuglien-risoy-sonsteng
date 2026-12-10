---
title: 'Story 1.6: Feltvalidering, feiloppsummering og merknadsgrense i skjemaet'
type: 'feature'
created: '2026-12-02'
status: 'done'
route: 'dispatch'
baseline_commit: '24d8ba3dcaa541a487ad7c89589e2c2b87a67517'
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
- Gir serveren feltfeil etter et tidligere ukjent utfall, går fokus til første feilfelt og oppsummeringen og feltmeldingene vises; advarselen om det tidligere forsøket blir stående øverst og inngår i feltets beskrivelse for skjermleser. Ny feil nullstiller ikke usikkerheten.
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
| Serverens feltfeil etter ukjent utfall | `VALIDATION_FAILED` med felttreff | Fokus til første feilfelt; feltmeldinger og oppsummering; advarselen står øverst og beskriver fokusert felt | N/A |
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
- [x] `shared/valider.ts`, `tests/shared/valider.test.ts` -- egen årsak for bare mellomrom i tittel og ansvarsområde; eksporter `formaterAntall`
- [x] `client/src/aktivitet/feltvisning.ts`, `tests/client/feltvisning.test.ts` -- rene funksjoner: skjemarekkefølge og navn, synlige meldinger, oppsummering og første feil, tellertekst (CRLF, emoji), «endret»
- [x] `client/src/aktivitet/felter/`, `tests/client/aktivitetsfelter.test.tsx` -- melding om forlatt felt, `ref` til kontrollen, teller i `Merknadsfelt`
- [x] `client/src/aktivitet/Feiloppsummering.tsx` + CSS, `tests/client/Feiloppsummering.test.tsx` -- tittel og lenker
- [x] `client/src/felles/Modal.tsx`, `tests/client/Modal.test.tsx` -- skjulte elementer er ikke tabulatorstopp
- [x] `client/src/aktivitet/NyAktivitetModal.tsx` + CSS, `tests/client/NyAktivitetModal.test.tsx` -- koble sammen, bekreftelsen og alle matriserader
- [x] `tests/client/App.test.tsx` -- fokus går til «Ny aktivitet» i toppfeltet etter direkte lukking og forkasting
- [x] `README.md` -- status

**Acceptance Criteria:**
- Given kriteriene i Story 1.6, when matriseradene testes, then utfallet er som angitt [automatisk]
- Given merknadsfeltet, then `aria-describedby` peker på teller, eventuell feltmelding og sperreårsak, og telleren har ikke `aria-live`
- Given et museklikk på en knapp, lenke eller et annet felt, when feltet som forlates får eller mister melding, eller datovelgeren lukkes, then klikket virker første gang [manuelt]
- Given en lenke eller oppsummering med fokus som fjernes, then fokus blir i modalen, på feltet som ble forlatt
- Given sperrede felt, when de forlates, then meldingene endres ikke

## Implementation Notes

**2026-12-03:** implementert av underagent, test først. `npm test` 728 grønne før review og 742 etter (utgangspunkt 620), `npm run typecheck` og `npm run build` uten feil.

- Ny fil utenfor oppgavelisten: `client/src/felles/useEtterMuseslipp.ts`. Meldinger ved forlatt felt og lukking av datovelgeren venter til museknappen er sluppet; slippet leses av `mouseup`, bevegelse uten knapp nede, valg i nedtrekksliste, tastetrykk, `pointercancel`, `contextmenu` eller `dragend`. Tre eksisterende datovelgertester slipper derfor museknappen før de venter lukking.
- En holdt Enter sender ikke fra et tekstfelt og bruker ikke «Avbryt», «Fortsett redigeringen» eller «Forkast endringene».
- Står en feil fra serveren fortsatt (uendret verdi) ved «Lagre», vises den og oppsummeringen også mens kallet pågår; kallet sendes når `valider()` godtar skjemaet.
- Etter review: en holdt Enter bruker heller ikke «Lagre»/«Lagre likevel». Et museklikk på etikett, melding, teller eller ramme flytter ikke fokus ut av feltet; følgen er at meldings- og tellertekst ikke kan markeres med mus.
- Agentprøve i hodeløs Edge (bygd app, demo-modus, midlertidig planfil, fiktive data, museklikk og tastatur over CDP): klikk på «Lagre», «Avbryt», lenke og annet felt virket første gang, også med åpen datovelger; fokus til feltet da eneste lenke forsvant; Tab i bekreftelsen nådde bare de to knappene. Nedtrekkslistens egen liste med mus, Chrome, skjermleser og gråtoner er ikke prøvd. Erstatter ikke de manuelle kontrollene under «Verification».

## Spec Change Log

**2026-12-04 – fokus ved serverens feltfeil etter ukjent utfall (Lars; Sebastians kommentar på PR #17).** «Følg eksisterende EXPERIENCE.md og epics.md ved serverens feltfeil etter tidligere ukjent lagringsutfall: Flytt fokus til første relevante feilfelt. Vis feiloppsummeringen. Behold advarselen om tidligere ukjent lagringsutfall og gjør den tilgjengelig for skjermleser. Ikke nullstill tidligere usikkerhet som følge av en ny valideringsfeil.» Beslutningen opphever avvik 1 og valget i «Design Notes» om at advarselen beholder fokus; den fryste regelen og matriseraden er endret tilsvarende. Reviewfunn BH6 (avvist) er dermed imøtekommet. Kjent feiltilstand: fokus ble stående på advarselen. KEEP: advarselen, «Lagre likevel»-kravet og teksten i forkastingsspørsmålet (Sebastian fastsetter endelig ordlyd; den antyder ikke at en tidligere lagring reverseres). Lagringsmeldingene fra 1.5 er endret samme dag (se 1.5-spesifikasjonen).

**2026-12-03 – utgangspunkt oppdatert.** `feat/1-5-opprette-aktivitet` (6645425, etter `bmad-code-review` av 1.3 og 1.5) er merget inn før implementering. Det erstatter 3f708ba som utgangspunkt; 620 tester, typecheck og build var grønne.

**2026-12-03 – spesifikasjonen godkjent av Lars (CHECKPOINT 1).** «Jeg godkjenner spesifikasjonen for Story 1.6, inkludert de dokumenterte avvikene.» «Jeg godkjenner at 1.6 og 2.1 kan implementeres oppå umergede avhengigheter, forutsatt separate branches og korrekt merge-rekkefølge.» Godkjenningen avløser merknadene «ikke gjennomlest» og «ikke dekkes av Lars' godkjenning» under Design Notes.

**2026-12-03 – implementeringen godkjent av Lars.** «Jeg godkjenner den rapporterte implementeringen og de gjennomførte rettelsene for Story 1.6.» «Jeg aksepterer de dokumenterte tekniske valgene og de mindre avviste reviewfunnene.» Den observerte ustabiliteten i testene holdes som åpent punkt. Godkjenningen erstatter ikke `bmad-code-review`, review av PR fra et annet gruppemedlem eller de manuelle kontrollene.

## Review Triage Log

**2026-12-03, runde 1.** Tre uavhengige reviewlag (Blind Hunter BH, Edge Case Hunter EC, Verification Gap VG) mot diffen fra `24d8ba3`; `_bmad-output` var holdt utenfor diffen, så bare kanttilfellelaget fikk spesifikasjonen, som egen fil. Triage i samme kontekst som styrte implementeringen. Ingen `intent_gap` eller `bad_spec`.

| # | Funn | Dom | Rute | Grunnlag |
|---|---|---|---|---|
| VG1 | Ingen test låser at utsatte oppdateringer venter forbi `mouseup` til klikket er behandlet | medium | patch | Testene sjekket bare før slipp og etter tidsavbrudd; klikk-virker-første-gang kunne regrere ubemerket |
| VG2 | `change` fra nedtrekksliste, `pointercancel`, `contextmenu`, `dragend` og «`change` i tekstfelt slipper ikke» er utestet | low | patch | Bekreftet ved søk i testene; direkte testtillegg (gruppert med BH3) |
| BH3 | Samme slippveier, og avmontering med ventende oppgave, er utestet | low | patch | Gruppert med VG2 |
| EC1 | Esc på «Lagre», så holdt Enter på «Fortsett redigeringen»: fokus går til «Lagre» og tastegjentakelsen lagrer | medium | patch | Gjenskapt i hodeløs Edge: én aktivitet lagret uten bevisst trykk |
| EC2 | Holdt Enter som flytter fokus til «Merknader» setter inn linjeskift | low | forkastet | Gjenskapt (3 linjeskift sist i teksten), men krever at Enter holdes inne, linjeskiftene er synlige, og rettelsen krever ny tilstand som skiller det fra tillatt holdt Enter i feltet (gruppert med BH1) |
| BH1 | Samme som EC2 | low | forkastet | Se EC2 |
| EC3 | Modifikatortast mens museknappen er nede slipper køen | low | forkastet | Stemmer med koden (`keydown` slipper alltid), men krever tastetrykk midt i et klikk; rettelsen er en ny vakt (gruppert med BH2) |
| BH2 | Modifikatortast eller sekundærknapp slipper køen mens primærknappen er nede | low | forkastet | Se EC3; sekundærknapp samtidig med primær er enda sjeldnere |
| EC4 | Trykk på feltets egen etikett teller som at feltet forlates | medium | patch | Gjenskapt i Edge: «Må rettes» vises og datovelgeren lukkes mens brukeren er i feltet (gruppert med BH4) |
| BH4 | Samme for etikett, melding og teller | medium | patch | Se EC4 |
| BH5 | Utfall som avklares mens bekreftelsen står, blir kanskje ikke lest opp | maybe-false (medium, ikke verifisert) | utsatt | Meldingsfokus virker ikke på skjult innhold; om skjermleser leser statusregionen når den vises igjen, må prøves i Narrator. Matrisen sier at fokus går tilbake til elementet fra før |
| BH6 | Serverens feltfeil etter ukjent utfall formidles ikke aktivt til skjermleser | low | forkastet | Følger godkjent avvik 1 og «ingen `aria-live`»; krever serverfeil etter ukjent utfall, som delt `valider()` i praksis ikke gir |
| BH7 | Oppsummeringen kan si «må rettes» mens kallet pågår | low | forkastet | Bare når serveren avviser det `valider()` godtar; samsvarer med matriseraden «meldingen står til verdien endres» |
| BH8 | Lenkene i oppsummeringen har `href` uten mål | low | forkastet | Vanlig klikk og tastatur virker; bare midtklikk merker det, og rettelsen utvider komponentens grensesnitt. Kan vurderes ved gjenbruk i 2.5/3.5 |
| BH9 | Spørsmålet «Forkaste endringene?» leses kanskje ikke opp | maybe-false (low) | forkastet | Forklaringen og knappenavnene knyttes til fokus; avgjøres av den manuelle Narrator-kontrollen «bekreftelsen leses opp» |
| BH10 | Omlasting, lukket fane og tilbakeknapp forkaster skjemaet uten spørsmål | low | utsatt | Fantes i 1.5; storyen gjelder «Avbryt» og Esc |
| BH11 | Datovelgertest har en reserveklikk som kan skjule feil | low | patch | Bekreftet i testfilen |

Etter rettelsene: `npm test` 742 grønne (26 filer), `npm run typecheck` og `npm run build` uten feil. EC1 og EC4/BH4 er prøvd på nytt i hodeløs Edge og gjenskapes ikke. Underagenten så under rød fase én gang to tester med to GET-kall der ett var ventet; ikke gjenskapt i 10 kjøringer av filen eller i full kjøring. Årsaken er ikke fastslått; ført i `deferred-work.md`.

## Design Notes

**Tekniske valg:**
- Meldinger oppdateres bare ved forlatt felt og «Lagre», da for alle besøkte felt; telleren oppdateres løpende.
- Forlatt = fokus går ut av feltgruppen. Vindusbytte, og Esc fra et felt til bekreftelsen, teller ikke.
- Layoutskift må ikke stjele klikk, for eksempel ved å utsette oppdateringen til museknappen er sluppet. Løsningen må ikke forutsette `mouseup` fra kategorilisten.
- «Endret» = `rensTekst(verdi)` avviker fra `rensTekst(startverdi)`.
- Under bekreftelsen er modaltittelen «Forkaste endringene?» (wireframe F2). Skjemaet forblir montert i en skjult omslags-`div` (ikke `.ny-aktivitet`, der `display: grid` overstyrer `hidden`). Forklaringen knyttes til «Fortsett redigeringen». Avklares utfallet som *lagret* imens, lukkes modalen som i 1.5.
- Oppsummeringen står over skjemaet, under en eventuell toppmelding: `role="group"` navngitt av tittelen, understrekede lenker uten pil, ingen `aria-live`.
- Ved klientfeil etter ukjent utfall får første felt fokus, og toppmeldingen blir stående. Feltet tar advarselen med i `aria-describedby`, som ved serverfeil (besluttet av Lars 2026-12-08, D1 fra Elias' review; test først, ikke uavhengig gjennomgått).

**Avgjort av agenten innenfor Lars' utvidede forhåndsgodkjenning 2026-12-02 (ikke gjennomlest):** fokus ved serverens feltfeil etter ukjent utfall (advarselen beholdt fokus; opphevet av Lars 2026-12-04, se «Spec Change Log»); egen bekreftelsestekst etter ukjent utfall; spesifikasjonen beholdes samlet selv om den trolig overstiger 1600 token (ikke talt).

**Avvik fra `epics.md`, arkitektur og UX** (presiseres ved neste `bmad-correct-course` om spesifikasjonen godkjennes):

| # | Spesifikasjonen | Avviker fra |
|---|---|---|
| 1 | ~~Serverens feltfeil etter ukjent utfall: advarselen øverst beholder fokus~~ Opphevet 2026-12-04: `epics.md` og `EXPERIENCE.md` følges | – |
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

### Review Findings

`bmad-code-review` 2026-12-03 i en fersk økt som ikke implementerte storyen, av diffen `24d8ba3..19c8a95` uten `_bmad-output` og `.logs`, med fire lag: blind-hunter (BH), edge-case-hunter (EC), verification-gap (VG) og acceptance auditor (AA). Samme gruppemedlem (Lars) står for økten. Ingen `decision-needed`. AA fant ingen klare brudd på akseptansekriteriene, matrisen eller «Never»-listen. Omfangsbekreftelsen i steg 1 og valget «rett alle» i steg 4 er tatt av agenten innenfor Lars' utvidede tekniske selvstendighet; Lars har ikke godkjent triagen ennå.

- [x] [Review][Patch] Ingen test krevde at et gyldig «Lagre» fjerner gamle meldinger og oppsummeringen (medium, VG) [tests/client/NyAktivitetModal.test.tsx]
- [x] [Review][Patch] Ingen test krevde at oppdateringen som venter på museslippet, bygger på resultatet av «Lagre» (medium, VG) [tests/client/NyAktivitetModal.test.tsx]
- [x] [Review][Patch] Testen av at serverens sluttdatofeil forsvinner når sluttdato endres, kunne ikke feile (low, BH) [tests/client/feltvisning.test.ts]
- [x] [Review][Patch] Holdt Enter kunne bruke «Hent planen på nytt» når fokus gikk tilbake dit (low, BH+EC+VG) [client/src/aktivitet/NyAktivitetModal.tsx]
- [x] [Review][Patch] Holdt Enter kunne åpne kategorilisten etter at fokus var flyttet dit (low, BH+EC+AA) [client/src/aktivitet/NyAktivitetModal.tsx] — lagene antok at skjemaet kunne bli sendt; i hodeløs Edge 158 lagres ingenting, ett Enter-trykk åpner bare listen.
- [x] [Review][Patch] Testhjelperen `sperrearsak` oppdaget ikke en `aria-describedby` uten mål foran sperreårsaken (low, BH) [tests/client/NyAktivitetModal.test.tsx]
- [x] [Review][Patch] README sa ikke at spørsmålet før forkasting bare gjelder «Avbryt» og Esc (low, BH) [README.md]
- [x] [Review][Defer] Enter i et første felt som selv har feil, flytter ikke fokus, så skjermleser får kanskje ikke vite noe [client/src/aktivitet/NyAktivitetModal.tsx] — deferred: maybe-false (medium hvis det stemmer); avgjøres i Windows Narrator.
- [x] [Review][Defer] Utfall avklart bak «Forkaste endringene?»: fokus går tilbake til elementet fra før, også når det nå er «Lagre likevel» (BH+EC) [client/src/aktivitet/NyAktivitetModal.tsx] — deferred: maybe-false (medium); allerede ført fra bmad-build. En annen fokusregel endrer matriseraden «Fortsette».
- [x] [Review][Defer] I Safari kan datovelgeren bli lukket straks etter museklikk på velgerknappen, fordi Safari ikke gir knappen fokus (EC) [client/src/aktivitet/felter/Datofelt.tsx] — deferred: maybe-false (medium hvis det stemmer); avgjøres i stikkprøven i Safari (AD-12).

Alle sju rettelsene er gjort. De tre testrettelsene for atferd som allerede virket, feilet mot midlertidige mutasjoner; de to atferdsrettelsene hadde feilende test først og er prøvd i hodeløs Edge 158 (kategorilisten) eller bare automatisk («Hent planen på nytt»).

**Ustabiliteten fra bmad-build er forklart og rettet** (ikke et reviewfunn): et skrivekall en test aldri besvarte, nådde klientfristen på 30 s mens en senere test kjørte, og hentingen etterpå ble talt der. Gjenskapt med en midlertidig to-tests prøve før og etter rettelsen i `tests/client/fakeApi.ts` (`avbrytUbesvarteKall`). Produktkoden er ikke årsaken: modalen kan ikke lukkes mens et skrivekall pågår.

Etter rettelsene: `npm test` 745 grønne (26 filer), `npm run typecheck` og `npm run build` uten feil. Sprintstatus står i `review`: manuelle kontroller og PR-review fra et annet gruppemedlem gjenstår (samme praksis som for 1.3 og 1.5; avviker fra steg 6 i workflowen).

**Rejected**

- low: tømmes alle felt etter ukjent utfall, lukker «Avbryt» uten spørsmål (EC) — samsvarer med matriseraden «Uendret skjema»; advarselen har stått i skjemaet.
- maybe-false (low): spørsmålet «Forkaste endringene?» leses kanskje ikke opp (BH) — avvist i forrige triage; avgjøres av den manuelle Narrator-kontrollen.
- low: lenkene i oppsummeringen har `href` uten mål, og midtklikk åpner en ny fane (BH, EC) — avvist i forrige triage; tas med i 2.5/3.5.
- low: modifikatortast eller annen museknapp slipper køen (BH, EC); holdt Enter gir linjeskift i merknader (EC) — avvist i forrige triage.
- low: museklikk på etikett og melding kan ikke markere tekst, og klikk på tom ramme i et annet felt flytter ikke fokus (BH) — dokumentert og akseptert følge.
- low: bekreftelsen og skjemalogikken ligger i `NyAktivitetModal` (BH) — ingen virkning nå; trekkes ut når 2.5 trenger det.
- low: datofelt med bare mellomrom sier «ikke fylt ut» (BH) — spesifikasjonen krever egen årsak bare for tittel og ansvarsområde.
- low: testen «sperrede felt som forlates» kan ikke feile (AA, VG) — ingen nåbar sperret tilstand der vernet endrer visningen.

**Tillegg 2026-12-03 – godkjenning av triagen:** Teksten over beskriver stillingen da reviewen ble avsluttet. Senere samme dag godkjente Lars triagen (ordrett):

> Jeg godkjenner reviewtriagen for Story 1.6, inkludert rettelsene, de avviste funnene og den begrunnede utsettelsen av de tre funnene som krever manuell verifikasjon. De utsatte funnene skal vurderes på nytt dersom de bekreftes.

Sprintstatus er fortsatt `review`. De manuelle kontrollene og PR-review fra et annet gruppemedlem gjenstår før merge.

**Avslutning (2026-12-08, godkjent av Lars):** N8 og projektor følges i Story 3.10. Ferdigkriteriene i AGENTS.md er oppfylt: akseptansekriteriene er verifisert automatisk eller manuelt med resultat notert, CI på `main` er grønn (`acc188b`), #17 er godkjent av Elias og merget, og KI-loggene for storyarbeidet er kontrollert. Parallellsporloggen (#36), som dekker synk- og dokumentasjonsmerger, venter fortsatt på kontroll. Sprintstatus: `done`.
