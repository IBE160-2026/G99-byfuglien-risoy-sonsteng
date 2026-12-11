---
title: 'Story 1.5: Opprette aktivitet i skjema'
type: 'feature'
created: '2026-12-02'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '9dd0fc9f9e243192c80f876df5be063ab3b786f7'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Aktiviteter kan bare opprettes via API-et. Troppssjefen har ingen måte å registrere en aktivitet i appen.

**Approach:** Bygge skjemaet F4 («Ny aktivitet») i en modal med egne feltkomponenter og datovelger, lagre via `POST /api/activities` med et tydelig skille mellom bekreftet lagringsfeil og ukjent utfall, og vise resultatet i en meldingsstripe. Én formell story i to deler: **del A** bygges nå uten Story 1.3; **del B** kobler delene til årshjulet når 1.3 er merget.

## Boundaries & Constraints

**Always:**
- Akseptansekriteriene for Story 1.5 i `epics.md` gjelder ordrett.
- Test først for alt som kan verifiseres automatisk.
- `valider()` er eneste kilde til *manglende*/*ugyldig*; kropp bygges og kontrolleres med `AktivitetInput`; datoer omregnes bare i `shared/dato.ts`, uten `Date`.
- Feltkomponentene er kontrollerte og tar imot startverdier (gjenbrukes i 2.5 og 3.5).
- Bare CSS-variablene fra `global.css`; all tekst vises som ren tekst; brukertekst på bokmål, ny mikrotekst merkes [FORELØPIG].
- Mens skrivekallet pågår, er «Avbryt» og Esc utilgjengelige, med synlig status (besluttet av Lars 2026-12-02).
- Skrivekallet og henting etter ukjent utfall har hver en klientfrist på 30 sekunder (teknisk designbeslutning, Lars 2026-12-02). Utløpt frist er aldri en bekreftet lagringsfeil.
- Utilgjengelige kontroller har synlig årsak som skjermleser får: `aria-disabled` (kontrollen kan fortsatt få fokus), `aria-describedby` til årsaken, og statusendringer i et vedvarende `role="status"`-område.
- Ved bekreftet feil etter et tidligere ukjent utfall i samme skjema påstår appen aldri at ingen endringer er lagret (presisering godkjent av Lars 2026-12-02).
- Alle felt er sperret for redigering mens skrivekallet pågår og mens planen hentes etter ukjent utfall, også når hentingen feiler. Verdiene bevares. Sperren oppheves ved bekreftet lagringsfeil og når hentingen gir *ikke funnet* eller *uavklart* (besluttet av Lars 2026-12-02).
- Etter del A stopper `bmad-build` i steg 3: del B-oppgavene står uavkrysset, storyen blir stående `in-progress`, og steg 4–5, review-status og PR-merge venter til del B er ferdig.

**Never:**
- Årshjul, kalenderårvelger eller henting av planen ved oppstart (1.3).
- Feiloppsummering, validering ved forlatt felt, tegnteller eller «Forkaste endringene?» (1.6).
- Nye avhengigheter, komponentbibliotek, serverendringer, idempotensnøkkel eller nye feilkoder.
- Del A endrer ikke `App.tsx`, `App.css`, `App.test.tsx`, `shared/api.ts`, `shared/feilkoder.ts` eller `shared/tekst.ts`; i `shared/grenser.ts` legges bare klientfristen til.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Gyldig visningsdato | `24.03.2026`, `29.02.2028`, ` 24.03.2026 ` | Tolkes til `ÅÅÅÅ-MM-DD` | N/A |
| Ugyldig visningsdato | `30.02.2026`, `1.3.2026`, `24.3.2026`, `2026-03-14` | Ingen kall | «! Må rettes: Ugyldig – …» under feltet |
| Tom dato | `''` | Ingen kall | «! Må rettes: Mangler – …» |
| Vellykket lagring | 201 | Modal lukkes; stripen viser «Aktiviteten «Skyteøvelse» er lagret (24.03.2026–25.03.2026).» | N/A |
| Éndag | start = slutt | «… er lagret (24.03.2026).» | N/A |
| Annet år | valgt 2026, 12.01–15.01.2027 | Meldingen sier at den ikke vises i 2026; lenke «Gå til 2027» | N/A |
| Berører valgt år | valgt 2026, 30.12.2026–02.01.2027 | Ingen lenke | N/A |
| Valideringsfeil fra server | `VALIDATION_FAILED` med `details.felt` | Verdier beholdt; årsak under hvert felt | Uten felttreff: melding øverst |
| Bekreftet lagringsfeil | `STORE_WRITE_FAILED`, `STORE_CORRUPT`, `NOT_FOUND`, 413; uten tidligere ukjent utfall i skjemaet | Verdier beholdt; øverst: «Lagringsforsøket mislyktes. Prøv igjen.» [FORELØPIG], ved `STORE_CORRUPT` også serverens melding; meldingen får fokus og leses opp | Nytt «Lagre» prøver igjen |
| Bekreftet feil etter ukjent utfall | et tidligere forsøk i samme skjema hadde ukjent utfall; et senere forsøk gir bekreftet feil, også `VALIDATION_FAILED` | Verdier beholdt; øverst, med fokus: «Det siste lagringsforsøket mislyktes. Et tidligere forsøk kan likevel være lagret. Kontroller planen før du prøver igjen.»; ved `STORE_CORRUPT` og ved `VALIDATION_FAILED` uten felttreff også serverens melding; feltårsaker vises under feltene | Aldri «Ingen endringer er lagret»; gjelder også senere forsøk i samme skjema |
| Sperrede felt | skrivekallet pågår, planen hentes etter ukjent utfall, eller hentingen har feilet | Ingen felt og ingen datovelger kan endre verdier; verdiene vises uendret; feltene kan få fokus og peker på en synlig årsak | Redigerbare igjen ved bekreftet feil, *ikke funnet* og *uavklart* |
| Ukjent utfall | nettverksbrudd, `INTERNAL_ERROR`, uventet status, uleselig svar | Verdier beholdt; usikkerhetsmelding øverst med fokus; «Lagre» utilgjengelig med synlig årsak; planen hentes én gang etter at kallet er avsluttet | Ingen automatisk gjentakelse; ingen melding om lagret eller mislyktes |
| Skrivekall uten svar | 30 s | Klienten avbryter ventingen; behandles som ukjent utfall | Aldri «Ingen endringer er lagret» |
| Henting uten svar | 30 s | Klienten avbryter hentingen; som «Henting feiler» | «Lagre» forblir utilgjengelig |
| Henting feiler | `GET` gir feil | Tilstanden beholdes; «Hent planen på nytt» | Beskjed om å kontrollere at appen kjører; serverens melding hvis den finnes |
| Avklart: lagret | nøyaktig én ny `id` med innsendte felt (etter `rensTekst`) | Som vellykket lagring | N/A |
| Avklart: ikke funnet | ingen slik aktivitet, planen ellers uendret | Beskjed om at den ikke finnes i planen nå; «Lagre» tilgjengelig | Aldri «Ingen endringer er lagret» |
| Avklart: uavklart | alle andre tilfeller, også ukjent plan før kallet | Brukeren bes kontrollere selv; knappen heter «Lagre likevel» | N/A |
| Raske gjentatte trykk | flere klikk og Enter før svar, også før ny rendring | Ett `POST` | Samme for «Hent planen på nytt» |
| Avbryt/Esc før lagring | ingen kall sendt, eller etter bekreftet feil | Lukker uten nytt kall og uten melding; fokus til utløseren | N/A |
| Avbryt/Esc under lagring | skrivekallet pågår | Ingenting skjer; synlig «Lagrer …» og årsak | Tilgjengelig igjen ved svar, brudd eller frist |
| Avbryt/Esc ved ukjent utfall | også mens planen hentes | Lukker uten nytt skrivekall og uten melding om lagret eller mislyktes; fokus til utløseren | En pågående henting får fullføre og gi planen videre |
| Ren tekst | `<script>alert(1)</script>` i tittel, ansvarsområde og merknader | Sendes uendret og vises som tekst i felt og stripe; intet `script`-element | N/A |

</frozen-after-approval>

## Code Map

- `shared/dato.ts` -- har `erGyldigDato`, `dagerIManed`, `sammenlignDato`; mangler visningsformat og ukedag.
- `shared/valider.ts` -- `valider(felter)`; kommentaren sier «Manglende – », endelig ordlyd er «Mangler – ».
- `shared/grenser.ts` -- grenseverdier; PR #10 legger også til linjer her.
- `shared/api.ts` -- `AktivitetInput`, `Aktivitet`, `AktiviteterSvar`, `FeilSvar`, `FeltfeilDetaljer`; gjenbruk, ikke endre.
- `shared/kategorier.ts` -- `KATEGORIER` i visningsrekkefølge.
- `shared/tekst.ts` -- `rensTekst` for feltsammenligning.
- `server/adapters/json-store.ts` -- `PlanStore`-køen; `list` og `endre` går i samme kø.
- `server/http/activities.ts`, `server/http/error-handler.ts` -- svarene klienten tolker (201; 400 og 413 `VALIDATION_FAILED`; 500 lagerfeil); uendret.
- `tests/server/activities.test.ts` -- «POST lagrer og svarer 201 …» viser at tomme linjer bevares i lagret aktivitet, også etter omstart.
- `client/src/styles/global.css` -- `.button--primary/secondary`, `.button[aria-disabled="true"]`, `.text-link`, `.panel`, tokener, fokusring.
- `client/src/App.tsx` -- bare skall; kobles først i del B.
- `vitest.config.ts` -- klienttester i `tests/client/**` (jsdom); `@testing-library/user-event` finnes ikke.

## Tasks & Acceptance

**Execution – del A (nå):**
- [x] `shared/dato.ts`, `tests/shared/dato.test.ts` -- `tolkVisningsdato`, formatering av dato og periode, ukedag (mandag først) og dagforskyvning
- [x] `shared/valider.ts`, `tests/shared/valider.test.ts` -- valget `datoformat: 'visning'`; serverens standard uendret; rett kommentaren til «Mangler – »
- [x] `shared/grenser.ts` -- klientfrist for lagring og etterfølgende henting, 30 000 ms
- [x] `client/src/lagring/lagringsutfall.ts`, `tests/client/lagringsutfall.test.ts` -- klassifisering av svar, frister, henting og sammenligning; gjenbrukbar i 2.5, 2.6 og 3.7b
- [x] `client/src/felles/Modal.tsx` + CSS, `tests/client/Modal.test.tsx` -- fokusfelle, Esc (kan sperres), fokusretur, sperret bakgrunn, `role="dialog"`, `aria-modal`, `aria-labelledby`
- [x] `client/src/felles/Meldingsstripe.tsx` + CSS -- `aria-live="polite"`, «Lukk», flytter ikke fokus
- [x] `client/src/aktivitet/felter/` + `tests/client/aktivitetsfelter.test.tsx` -- tekstfelt, kategori (`<select>` med «Velg kategori»), merknader, feltmelding, datofelt med datovelger
- [x] `client/src/aktivitet/NyAktivitetModal.tsx`, `tests/client/NyAktivitetModal.test.tsx` -- skjema, lagring og alle rader i matrisen, med styrte klokker for fristene
- [x] `client/src/aktivitet/LagretMelding.tsx`, `tests/client/LagretMelding.test.tsx` -- meldingstekst, «Gå til ‹år›», tittel som ren tekst

**Execution – korrigeringer etter uavhengig kontroll av del A (2026-12-02):**
- [x] `client/src/aktivitet/NyAktivitetModal.tsx`, `tests/client/NyAktivitetModal.test.tsx` -- radene «Bekreftet feil etter ukjent utfall» og «Sperrede felt», test først
- [x] `client/src/aktivitet/felter/` + CSS, `tests/client/aktivitetsfelter.test.tsx` -- sperret tilstand for tekstfelt, kategori, merknader, datofelt og datovelger, test først

**Execution – del B (etter at 1.3 er merget):**
- [x] `client/src/App.tsx`, `App.css`, `tests/client/App.test.tsx` -- merge `main`; «Ny aktivitet» etter årvelgeren, modal og stripe koblet til tilstanden fra 1.3; fokusretur og årbytte
- [x] `shared/dato.ts`, `client/src/aktivitet/` -- erstatt midlertidig «berører år» og tilfør «i dag» fra 1.3
- [x] `README.md` -- status: aktiviteter kan opprettes i skjema

**Execution – samordning ved integrasjon (Lars 2026-12-02), test først:**
- [x] `client/src/plan/`, `client/src/lagring/lagringsutfall.ts`, `shared/grenser.ts` + tester -- én `hentPlan` med resultatet `{ utfall: 'hentet'; aktiviteter } | { utfall: 'feil'; code?; message? }`, brukt både ved oppstart og etter lagring, og én fristkonstant for klientkall (30 s) i stedet for `HENTE_FRIST_MS` og `LAGRING_FRIST_MS`
- [x] `client/src/plan/usePlan.ts`, `client/src/aktivitet/NyAktivitetModal.tsx` + tester -- et svar fra en henting som ble startet før den viste planen ble hentet eller endret, erstatter den ikke (for eksempel en henting fra en lukket modal som svarer etter en nyere lagring); en henting startet etter siste endring brukes
- [x] `client/src/arshjul/Arshjul.tsx`, `client/src/App.tsx` + CSS + tester -- hjulets diameter regnes fra plassen som faktisk er igjen under toppfelt og meldingsstripe, fortsatt avgrenset til 720–900 px, og følger at stripen vises, endrer høyde og lukkes
- [x] `client/src/App.tsx` + tester -- «Lukk» i meldingsstripen og «Gå til ‹år›» setter fokus på «Ny aktivitet»; stripen står til «Lukk» eller til en ny lagring erstatter den; bare én modal; «Ny aktivitet» virker også mens planen hentes og når hentingen har feilet

**Execution – korrigeringer fra review av del A (2026-12-02), test først:**
- [x] `client/src/aktivitet/NyAktivitetModal.tsx` -- den lagrede aktiviteten legges ikke inn to ganger om planen allerede har dens `id`
- [x] `client/src/aktivitet/NyAktivitetModal.tsx` -- har et forsøk i skjemaet endt *uavklart*, heter knappen «Lagre likevel» og Enter i et felt sender ikke, også etter en senere bekreftet feil eller et senere *ikke funnet* («et nytt forsøk krever at brukeren bekrefter det»)
- [x] `client/src/felles/Meldingsstripe.tsx` -- ingen stripe for `false` eller tom tekst
- [x] `client/src/aktivitet/felter/Datovelger.tsx`, `Datofelt.tsx` -- gjentatt Enter fra en holdt tast åpner ikke velgeren igjen og velger ingen dag; piltaster med Alt, Ctrl eller Meta slippes igjennom; piltast fra en dag som ikke er tabulatorstopp flytter fokus også når målet allerede er tabulatorstoppet
- [x] `client/src/felles/Modal.tsx` -- Esc fra en holdt tast (`repeat`) eller under tekstkomponering (`isComposing`) lukker ikke modalen
- [x] `client/src/felles/Modal.tsx`, `client/src/aktivitet/felter/Datofelt.tsx` -- museklikk på dempet bakgrunn mens datovelgeren er åpen lar aldri fokus havne utenfor modalen (AC13)
- [x] `shared/valider.ts`, `client/src/aktivitet/` -- foreløpig mikrotekst som mangler merket, merkes [FORELØPIG] (datoformatårsaken, meldingen om annet år, «Lagre likevel»)

**Acceptance Criteria** (nummerert etter rekkefølgen i `epics.md`; [A] verifiseres i del A, [B] i del B; alle med automatisk test):
- AC1 [A+B] Given F1, when «Ny aktivitet» velges, then modalen «Ny aktivitet» åpnes med alle seks felt, etiketter, tom dato, «Lagre»/«Avbryt» og fokus i «Tittel» [A]; knappen er primær og står etter årvelgeren [B]
- AC2 [A] Given kategorifeltet, when det åpnes, then «Velg kategori» og de ni «Ø – Øvelser og oppdrag» … fra `shared/` vises
- AC3 [A] Given et datofelt, when datovelgeren åpnes, then den viser inneværende måned uten forhåndsvalgt dato, også når feltet har tekst; piltaster flytter mellom dager, Enter velger, Esc lukker bare velgeren og gir fokus til datovelgerknappen; mus virker
- AC4, AC7, AC9–AC11 [A] Given radene i matrisen, when skjemaet lagres, then utfallet er som angitt
- AC5 [A] Given merknader med tomme linjer, when lagret, then kroppen har dem uendret; bevaring i lagret aktivitet dekkes av den eksisterende servertesten (ingen ny servertest)
- AC6 [A+B] Given gyldig skjema, when lagret, then kall, lukking og melding [A]; F1 i samme år, fokus på «Ny aktivitet» og mars øker med 1 uten ny henting [B]
- AC8 [A+B] Given aktivitet i annet år, when lagret, then melding og lenke [A]; lenken bytter hjulet til året [B]
- AC12 [A] Given pågående lagring, when «Lagre» trykkes og Enter sendes gjentatte ganger, then det finnes ett `POST`
- AC13 [A] Given åpen modal, when brukeren tabulerer eller klikker utenfor, then fokus holdes inne og bakgrunnen nås ikke; «Avbryt»/Esc følger de tre matriseradene; bare én modal
- AC14 [A] Given skripttekst i tittel, ansvarsområde og merknader, then raden «Ren tekst» gjelder
- Tilgjengelighet [A] Given en utilgjengelig kontroll («Avbryt» og «Lagre» under lagring, «Lagre» ved ukjent utfall, «Hent planen på nytt» under henting, sperrede felt og datovelgerknapper), then `aria-describedby` peker på en synlig årsak
- Korrigering 1 [A] Given et tidligere forsøk med ukjent utfall, when et senere forsøk gir bekreftet feil, then raden «Bekreftet feil etter ukjent utfall» gjelder; en ordinær bekreftet feil har uendret melding
- Korrigering 2 [A] Given pågående lagring eller henting etter ukjent utfall, when brukeren prøver å endre et felt med tastatur, mus eller datovelger, then raden «Sperrede felt» gjelder

## Implementation Notes

**Del A, 2026-12-02:** implementert av underagent og kontrollert i steg 3. `npm test` 399 grønne, `npm run typecheck` og `npm run build` uten feil. Del B er ikke påbegynt; steg 4–5 venter. `App` importerer ennå ikke komponentene, så `npm run build` pakker dem ikke.

Valg der spesifikasjonen ikke sier noe:
- `VALIDATION_FAILED` fra serveren uten felttreff viser bare serverens melding øverst.
- *Lagret* avgjøres av nøyaktig én ny `id` med innsendte felt, også om planen ellers er endret.
- Ved *uavklart* gjør Enter i et felt ingenting; bare «Lagre likevel» prøver igjen.
- Er planen `null` etter 201, lukkes modalen straks og planen hentes etterpå; feiler hentingen, kalles `onPlanEndret` ikke.
- Datovelgeren lukkes ved klikk utenfor og når fokus forlater feltet. Etikettene i den er nye [FORELØPIG].

Til del B: hold `LagretMelding` montert (`aktivitet={null}`) så `aria-live` annonserer; koble fokus til «Ny aktivitet» etter «Gå til ‹år›»; hvor fokus går etter «Lukk» er ikke bestemt.

Til Epic 2: datovelgeren åpner alltid på inneværende måned. «Fra F2 åpner datovelgeren på vist måned» (UX-DR24) krever en egen egenskap.

**Korrigeringer, 2026-12-02:** implementert av underagent og kontrollert i steg 3. `npm test` 425 grønne, `npm run typecheck` og `npm run build` uten feil. De nye testene ble også kjørt mot koden før korrigeringen; 19 feilet.

- Den nye feilmeldingen gjelder så lenge skjemaet er åpent, og blir stående når validering stopper et «Lagre».
- 413 gir ingen servermelding.
- **Åpent punkt til del B** (Lars 2026-12-02): etter *uavklart* og deretter bekreftet feil heter knappen igjen «Lagre», og Enter prøver på nytt uten «Lagre likevel». Risikoen for duplikat er fortsatt til stede.
- Serverens melding ved `VALIDATION_FAILED` uten felttreff kan si at planen er uendret. Klienten sender en kropp kontrollert med `AktivitetInput` og forventes ikke å utløse dette.
- `epics.md` er ikke endret. Presiseringen, også for gjenbruken i 2.5, 2.6 og 3.7b, vurderes samlet ved neste relevante `bmad-correct-course` (Lars 2026-12-02).
- ChatGPT kontrollerte korrigeringene 2026-12-02: godkjent med merknad (de to punktene over).

**Del B, samordning og korrigeringer fra review av del A, 2026-12-03:** implementert av underagent, test først. `npm test` 616 grønne (utgangspunkt 567; 612 ved implementeringen og fire til etter review), `npm run typecheck` og `npm run build` uten feil. Steg 4–5 er gjennomført, se «Review Triage Log».

- Grensesnittet i «Design Notes» har fått én egenskap til: `startHenting()` fra `usePlan`. Modalen kaller den rett før hver henting og gir den hentede planen til funksjonen den får tilbake. `onPlanEndret` brukes bare for endringen etter 201.
- «Eldre henting» avgjøres av rekkefølgen hentingene ble startet og endringene skjedde i. En henting startet før den viste planens henting eller endring forkastes.
- Felles fristkonstant er `KLIENT_FRIST_MS`; fristhåndteringen ligger i `client/src/lagring/medFrist.ts`, og eneste `hentPlan` i `client/src/plan/`.
- Det åpne punktet om «Lagre likevel» under «Korrigeringer» er lukket. Testen «gjelder også senere forsøk …» trykker derfor «Lagre likevel» der den før trykket «Lagre».
- Hjulet måler selv hvor det starter på siden. Med meldingsstripen trengs om lag 923 px vindushøyde for å unngå rulling ved minste diameter (720).
- Prøve i hodeløs Edge (bygd app, demo-modus, tom midlertidig planfil, fiktive data): 1920 × 945 gir diameter 820 uten stripe og 742 med, uten rulling; tabulatorrekkefølge årvelger → «Ny aktivitet» → januar; fokus på «Ny aktivitet» etter lagring, «Lukk» og «Gå til 2027»; holdt Enter og Esc i datovelgeren og museklikk på bakgrunnen som i oppgavene. Ved 845 px med stripe ruller siden. Dette erstatter ikke de manuelle kontrollene under «Verification», som ikke er utført.

## Spec Change Log

**2026-12-06 – D2 rettet (mandat B9 fra Lars 2026-12-05).** Manuell kontroll 2026-12-05 (D2): Windows Narrator leste ikke meldingsstripen etter lagring. Årsak (sannsynlig, ikke bekreftet med Narrator): skjemaet lukkes og bakgrunnen slutter å være `inert` i samme commit som teksten settes inn i live-regionen; regionen er da ny i tilgjengelighetstreet, og teksten regnes som startinnhold. Rettelse: `App` holder den lagrede aktiviteten som ventende og gir den til meldingsstripen to animasjonsrammer etter at skjemaet er lukket. Fokusretur til «Ny aktivitet» og ordlyden er uendret. Test først: `tests/client/App.test.tsx` › «setter meldingen inn i en senere ramme …» feilet før rettelsen. Faktisk opplesing må fortsatt kontrolleres med Narrator i Edge og Chrome.

**2026-12-04 – lagringsmeldinger endret etter review av PR #14 (Lars; Elias A1, Sebastian punkt 3).** «Rett misvisende informasjon om lagringsutfall på tvers av modalinstanser. Ved bekreftet mislykket forsøk: «Lagringsforsøket mislyktes. Prøv igjen.» Ved ukjent utfall: «Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.» Ved en ny bekreftet feil etter tidligere ukjent utfall skal advarselen om det tidligere forsøket beholdes.» Et nytt skjema påstår dermed ikke lenger noe om planen. Meldingen etter tidligere ukjent utfall i samme skjema, henting på nytt, sperrene og «Lagre likevel» er uendret; ingen automatisk gjentakelse. Radene «Bekreftet lagringsfeil» og «Ukjent utfall» i den fryste matrisen er oppdatert på denne beslutningen. Ordlyden i `epics.md` 1.5 («Ingen endringer er lagret») og `EXPERIENCE.md` rettes gjennom `bmad-correct-course`. Sebastian fastsetter endelig ordlyd. Kjent feiltilstand: et skjema åpnet på nytt etter ukjent utfall sa «Ingen endringer er lagret».

**2026-12-03 – rettelsesoppgavene godkjent.** Lars: «Jeg godkjenner også rettelsesoppgavene fra review av Story 1.5 del A.»

**2026-12-03 – beslutninger fra Lars etter gjennomgang.**
- «Jeg godkjenner startHenting og den tekniske samordningen mellom Story 1.3 og 1.5.»
- «Jeg aksepterer de dokumenterte restrisikoene ved ukjent lagringsutfall. Vi innfører ikke idempotensnøkler eller endrer lagringsarkitekturen nå.»
- «Rulling ved enkelte skjermstørrelser og skaleringer aksepteres foreløpig, men må vurderes ved manuell kontroll.»

**2026-12-03 – del B bygges stablet på Story 1.3.** Den fryste teksten sier at del B kobles til «når 1.3 er merget». Story 1.3 er implementert og gjennomgått, men ikke merget til `main` (krever godkjenning fra et annet gruppemedlem og grønn CI). Lars ba 2026-12-02 om at arbeidet fortsetter med Story 1.3 og deretter 1.5 del B, og godkjente grensesnittene mellom dem. Derfor er `feat/1-3-arshjul` merget inn i denne branchen, og «merge `main`» i første del B-oppgave er erstattet av den mergen. 1.5 kan ikke merges til `main` før 1.3. Den fryste teksten er ikke endret.

**Godkjent prosessavvik (Lars 2026-12-03):** «Jeg aksepterer at Story 1.5 del B er implementert oppå umerget Story 1.3. Dokumenter dette som et godkjent prosessavvik. Story 1.3 skal fortsatt merges før Story 1.5.» Godkjenningen gjelder stablingen; egenskapen `startHenting` og oppgavene tilføyd før del B er ikke omtalt i den.

**2026-12-03 – oppgaver tilføyd før del B.** Samordningen Lars ba om, funn fra tre av fire reviewlag på del A (verification-gap feilet på bruksgrense) og avklaring av det åpne punktet om «Lagre likevel». Valgene er tatt innenfor den utvidede forhåndsgodkjenningen 2026-12-02 og er ikke gjennomlest av Lars. KEEP: alle rader i matrisen og eksisterende tester for del A.

**2026-12-02 – uavhengig kontroll av del A (ChatGPT, videreformidlet av Lars; konklusjon: korrigering, avgrensede feilrettinger). Godkjent av Lars.**

| Funn | Kjent feiltilstand | Endring | Behold |
|---|---|---|---|
| Misvisende lagringsmelding | «Ingen endringer er lagret» etter et nytt forsøk, mens det tidligere kallet kan være lagret | Egen melding ved bekreftet feil etter ukjent utfall. Presisering av kriteriet for bekreftet lagringsfeil i `epics.md`, som ellers gjelder ordrett | Ordinær bekreftet feil har uendret melding |
| Redigering under lagring | Endringer gjort under lagring eller henting forsvant uten varsel ved utfallet *lagret* | Feltene sperres under lagring og henting, også når hentingen feiler | Verdiene bevares; redigering etter bekreftet feil, *ikke funnet* og *uavklart* |
| Tastaturtilgang til lagringsfeilmeldingen | Ingen: kriteriet er oppfylt | Ingen kodeendring; begrunnelse i «Design Notes» og manuell kontroll i del B | Fokus flyttes til meldingen; intet nytt tabulatorstopp |

## Review Triage Log

Review 2026-12-03 av del A og B samlet, med tre lag (blind-hunter BH, edge-case-hunter EC, verification-gap VG). Diffen var alt i Story 1.5 oppå Story 1.3 (fra 2a56c67), så 1.3 ikke ble gjennomgått to ganger. Ingen intent_gap eller bad_spec. Dette erstatter ikke `bmad-code-review` i fersk økt.

| # | Funn | Vurdering | Rute | Bevis |
|---|---|---|---|---|
| BH1, EC2, VG-annet | Lagret før oppstartshentingen har svart, og hentingen etterpå feiler: et eldre svar kan vise planen uten aktiviteten | low | avvist | krever lagring mens oppstartshentingen henger, feil i neste henting og så svar på den første; rettingen krever ny tilstand |
| BH2 | Feilet henting etter lagring er stille | false | avvist | planen er da i tilstanden henter eller feil, som vises med melding og hva brukeren kan gjøre |
| BH3, EC6 | Lik lagringsmelding to ganger annonseres trolig ikke | low | patch (utført) | innholdet nøkles på `id`; test |
| BH4 | Bytte av år leser opp lagringsmeldingen på nytt | low | avvist | teksten følger valgt år etter matrisen; retting krever mer tilstand |
| BH5 | Feltfeil får verken fokus eller opplesing | low | avvist | feiloppsummeringen er utelukket av «Never» og hører til 1.6 |
| BH6 | Enter gjør ingenting når «Lagre likevel» kreves | low | avvist | fastsatt i oppgaven; toppmeldingen og knappen er synlige |
| BH7 | Sammenligningen kan gi uriktig «lagret» ved lik aktivitet fra annen fane | low | avvist | regelen står i `epics.md`; endring krever kravendring |
| BH8, EC3, EC4 | Vellykket nytt forsøk etter ukjent utfall varsler ikke om mulig duplikat | low | avvist | smalt vindu, beskrevet som restrisiko under Design Notes; varsel krever ny mikrotekst og endring av matrisen |
| BH9 | Lukking ved ukjent utfall etterlater intet spor | low | avvist | matrisen fastsetter lukking uten melding; til Lars |
| BH10 | 413 viser «Prøv igjen» uten årsak | low | avvist | matrisen fastsetter meldingen; grense for tittel er åpent punkt 9; til Lars |
| BH11 | Årstall som 0026 godtas | low | avvist | grense for år er en kravendring |
| BH12 | Datovelgeren mangler Home, End og sidetaster | low | avvist | ikke krevd |
| BH13 | Bakgrunnen kan rulle | low | avvist | kravet gjelder at den ikke kan nås; kontrolleres manuelt |
| BH14 | En test i `plan.test.tsx` beviser mindre enn navnet sier | low | avvist | bare utviklerulempe; atferden dekkes av andre tester |
| BH15 | Utsatt-posten om hjulstørrelsen er utdatert | low | patch (utført) | `deferred-work.md` oppdatert |
| EC1 | Holdt Enter kan åpne skjemaet igjen etter lukking | low | patch (utført) | «Ny aktivitet» ignorerer gjentatt Enter; direkte parallell til datovelgeren |
| EC5 | Svar fra lukket modal forkastes etter nyere lagring | low | avvist | serverkøen gjør rekkefølgen praktisk talt umulig lokalt |
| EC7 | F4 kan åpne den sperrede kategorilisten | low | avvist | verdien kan ikke endres |
| VG1 | Ukjent utfall er ikke testet under StrictMode | medium | patch (utført) | ny test; mutasjonen feiler nå |
| VG2 | Ingen test fester at sammenligningen bruker planen fra før kallet | medium | patch (utført) | ny test; mutasjonen feiler nå |
| VG3 | Heltrukket eller stiplet ramme på toppmeldingen testes ikke | low | patch (utført) | klassene sjekkes; mutasjonen feiler nå |
| VG4 | Feilrammen rundt felt testes ikke | low | patch (utført) | klassen sjekkes; mutasjonen feiler nå |

Etter rettelsene: de fire mutasjonene fra VG ble lagt inn midlertidig og ga feilende tester; `npm test` 616 grønne, `npm run typecheck` og `npm run build` uten feil.

## Design Notes

**Grensesnitt mot Story 1.3** – godkjent av Lars 2026-12-02 etter at Story 1.3 ble overført til Lars; Sebastian informeres:
1. `App` eier planen (hentet én gang) og valgt år.
2. 1.5-komponentene får `valgtAr`, `aktiviteter` (`null` når planen ikke er hentet), `onPlanEndret(heleListen)` og `onByttAr(ar)`; «i dag» gis inn som `ÅÅÅÅ-MM-DD`. Er `aktiviteter` `null` etter 201, hentes planen før `onPlanEndret`.
3. 1.3 skriver «berører måned/år» og «i dag» i `shared/dato.ts`; 1.5 skriver tolking, visning og datovelgerens dagberegning. Til da har `LagretMelding` en midlertidig, testet årssjekk i egen modul.
4. 1.5 legger selv knappen etter årvelgeren og stripen mellom toppfelt og `<main>` i del B.

**Hva `PlanStore`-køen garanterer ved avbrutt venting** (kontrollert mot koden og prøvd mot serveren 2026-12-02):
- Avbrudd hos klienten stopper ikke skrivingen på serveren.
- Er skrivingen lagt i køen, venter en senere `GET` til den er ferdig. Henger skrivingen, henger også `GET`; derfor har hentingen egen frist.
- Er skrivekallet ikke lagt i køen når `GET` behandles (prøvd med delvis mottatt kropp), svarer `GET` uten aktiviteten, og den kan bli lagret etterpå. Garantien i Story 1.2 gjelder bare en `GET` sendt etter at skrivekallet er besvart.
- Følge: «ikke funnet» betyr bare at aktiviteten ikke finnes i planen nå. Kriteriet gjør likevel «Lagre» tilgjengelig, så en duplikat er mulig i et smalt vindu. Restrisikoen står uten idempotensnøkkel; meldingen ber brukeren kontrollere planen.

**Valg:**
- Nativ `<select>` for kategori (mocken viser egen liste; kriteriet krever nedtrekksliste, og nativ gir tastaturstøtte).
- «Gå til ‹år›» peker på startdatoens år. Meldingen beregnes mot valgt år, så lenken forsvinner når året vises; fokus går da til «Ny aktivitet».
- Demping bak modalen lages med `color-mix` av `--color-text`; ingen ny fargekode.
- Datovelgeren får forrige/neste måned som knapper og uke fra mandag. Dagen i dag får fokus ved åpning, uten å være valgt.
- Feltmeldinger fra «Lagre» står til neste «Lagre»; revalidering ved forlatt felt kommer i 1.6.
- Sperrede tekstfelt bruker `readonly`; kategori og datovelgerknapp bruker `aria-disabled` og tar ikke imot valg. `disabled` brukes ikke, så fokus og verdier beholdes. En åpen datovelger lukkes når sperren inntrer. Sperren vises også i gråtoner, sammen med den synlige årsaken.
- Lagringsfeilmeldingen får fokus når den vises, men er ikke et tabulatorstopp. Kriteriet krever at den kan nås med tastatur og skjermleser: fokusflyttingen setter tastaturbrukeren på meldingen, `role="status"` leser den opp, og skjermleserens lesekommandoer når den senere. Et fast tabulatorstopp på tekst uten handling gir et ekstra stopp uten nytte. Kontrolleres manuelt i del B.
- Hver plan modalen henter etter ukjent utfall, gis videre med `onPlanEndret`, også når utfallet er uavklart.

[FORELØPIG] mikrotekst (Sebastian godkjenner):
- «Lagrer … «Avbryt» og «Lagre» er utilgjengelige til appen har svart.»
- «Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.»
- «Lagre er utilgjengelig til planen er hentet på nytt.»
- «Henter planen …»
- «Aktiviteten finnes ikke i planen nå. Kontroller planen før du lagrer på nytt: et kall uten svar kan bli lagret senere.»
- «Det kan ikke avgjøres om aktiviteten ble lagret. Kontroller årshjulet før du eventuelt lagrer på nytt.»
- «Fikk ikke hentet planen. Kontroller at appen kjører, og velg «Hent planen på nytt».»
- «Aktiviteten «‹tittel›» er lagret (‹periode›). Den vises ikke i ‹valgt år›.»
- Årsak for ugyldig visningsdato: «datoen må være en ekte dato skrevet som dd.mm.åååå»
- «Det siste lagringsforsøket mislyktes. Et tidligere forsøk kan likevel være lagret. Kontroller planen før du prøver igjen.» (ordlyd gitt av Lars 2026-12-02)
- «Feltene kan ikke endres før lagringen er avklart.»
- Datovelgeren: «Åpne datovelger for ‹felt›», «Datovelger for ‹felt›», «Forrige måned», «Neste måned»

**Uavhengig kontroll:** ChatGPT kontrollerte utkastet mot de 14 kriteriene 2026-12-02 (konklusjon: korrigering, avgrensede presiseringer). Håndteringen står i `.logs/lars-tellef-risoy/987-2026-12-02-08-22-43-story-1-5-spesifikasjon.md`. Etter implementeringen av del A kontrollerte ChatGPT checkpointet samme dag (konklusjon: korrigering før commit); se «Spec Change Log».

## Verification

**Commands:**
- `npm test` -- expected: alle grønne (utgangspunkt på `main`: 177)
- `npm run typecheck` -- expected: ingen feil
- `npm run build` -- expected: klienten bygges

**Agentutførte nettleserkontroller 2026-12-03** (headless Edge 158 over CDP mot bygget app med fiktive data; ikke menneskelig kontroll):
- Tab og Shift+Tab blir i modalen; klikk på årvelgeren bak endrer ikke året. Felter og knapper er minst 44 px høye, bakgrunnen er dempet (55 %).
- Lagringsfeil med bare tastatur ved høyde 945 og 600: meldingen får fokus, har synlig fokusmarkering og ligger i synsfeltet; Tab går til «Tittel», og meldingen er fortsatt synlig.
- Ukjent utfall med feilet henting: stiplet ramme; verdiene kan ikke endres med tastatur eller mus; kategorilisten og datovelgeren endrer ingenting; tilgjengelighetstreet gir årsaken på hvert sperret felt; ett POST-kall. Ny henting avklarer uten nytt POST.
- Lagring, «Lukk» og «Gå til 2027» gir fokus til «Ny aktivitet»; holdt Enter og Esc i datovelgeren virker som spesifisert.
- Rulling: ingen ved 1920 × 945 og 1080; ved 1920 × 845 med stripen vist er siden 923 px (foreløpig akseptert).
- Smale vinduer med stripen vist: 1152 størrelser og fire tittellengder uten feil etter rettelsen under.
- Ikke kontrollert: Chrome (installert versjon fra 2020 lot seg ikke starte), Narrator og vurdering med menneskeøyne.

**Manual checks (del B, av Lars, ikke verifisert før resultatet er notert):**
- Edge og Chrome: synlig fokusring i modal og datovelger; hele flyten med bare tastatur; tabulatorrekkefølge årvelger → «Ny aktivitet»
- Bakgrunnen kan ikke nås med mus eller tastatur
- Stikkprøve med Windows Narrator: meldingsstripe, lagringsfeil, «Lagrer …» og årsaken ved utilgjengelige knapper leses opp
- Edge og Chrome, lagringsfeil med bare tastatur: meldingen får fokus, har synlig fokus og rulles inn i synsfeltet; Tab går videre til «Tittel», og meldingen er fortsatt synlig
- Windows Narrator: lagringsfeilmeldingen kan leses på nytt med lesekommandoene etter at fokus er flyttet, uten forstyrrende dobbel opplesing
- Sperrede felt: synlig sperret i gråtoner, verdiene kan ikke endres med tastatur eller mus (også kategorilisten og datovelgeren), og årsaken leses opp

### Review Findings

`bmad-code-review` 2026-12-03 av PR #14 (`origin/feat/1-3-arshjul...4cfb499`) med fire lag: blind-hunter (BH), edge-case-hunter (EC), verification-gap (VG) og acceptance auditor (AA). Lagene var underagenter uten øktens kontekst og ble kjørt ett om gangen. Triagen er gjort i samme (komprimerte) økt som implementerte storyen, ikke i en fersk økt. Ingen `decision-needed`. AA fant ingen brudd på atferden i akseptansekriteriene.

Lars godkjente rettelsene og triagen 2026-12-03 og aksepterte prosessavviket med triage i samme kontekst. Manuelle kontroller er fortsatt krav før merge.

- [x] [Review][Patch] Hjulets måling kunne veksle uten ende i smale vinduer med meldingsstripen vist, og hele appen ble blank (high, EC) [client/src/styles/global.css] — gjenskapt i Edge ved 1036 × 952 (React-feil #185). Rettet med `scrollbar-gutter: stable`; test og nettlesersveip.
- [x] [Review][Patch] Ingen test krevde at fokus får stå i fred når et nytt hentesvar kommer (medium, VG) [tests/client/NyAktivitetModal.test.tsx]
- [x] [Review][Patch] Ingen test krevde at piltastene i datovelgeren ikke ruller (low, VG) [tests/client/aktivitetsfelter.test.tsx]
- [x] [Review][Patch] Fokustap uten `relatedTarget` var ikke festet (low, VG) [tests/client/aktivitetsfelter.test.tsx]
- [x] [Review][Patch] To tester ryddet bare når de besto (low, BH) [tests/client/Meldingsstripe.test.tsx, Modal.test.tsx]

Rettingen av krasjen hadde en feilende test først. De tre testhullene er prøvd mot midlertidige mutasjoner og feilet. Etter rettelsene: `npm test` 620 grønne, `npm run typecheck` og `npm run build` uten feil.

**Rejected**

- low: lagret før oppstartshentingen har svart, og et eldre svar vises etter at neste henting feiler (BH, EC, VG) — avvist i forrige triage; tre lag fant det igjen, men uten nytt om sannsynlighet eller konsekvens.
- false: feilet henting etter lagring uten plan er stille — planen står da som henter eller feil med melding.
- low: advarsel og «Lagre likevel»-vern går tapt ved lukking; mulig duplikat etter nytt forsøk; «lagret» ut fra lik aktivitet fra annen fane; planen kan ikke kontrolleres fra modalen — omfattet av aksepterte restrisikoer og matrisen.
- low: feltfeil får ikke fokus eller oppsummering; skjema forkastes uten spørsmål — Story 1.6.
- low: årsakstekstene sier «Lagre» når knappen heter «Lagre likevel» — [FORELØPIG] mikrotekst, tas i UX-godkjenningen.
- low: urimelige årstall; datovelgeren uten Home, End, sidetaster og årsnavigasjon; tallastatur på mobil; kategorilisten på berøringsskjerm; Alt-snarveier i sperret liste — avgjort før, ikke krevd, eller utenfor skrivebordsbruk.
- low: stripen annonseres ved årbytte; gammel lagringsmelding blir stående (den navngir aktiviteten); bakgrunnen kan rulle; måling bare ved ny rendring og vindusendring.
- low: modalen lukkes under «henter» og svaret viser at aktiviteten er lagret, uten melding — matrisen fastsetter lukking uten melding.

**Avslutning (2026-12-08, godkjent av Lars):** N4 og projektor følges i Story 3.10. Ferdigkriteriene i AGENTS.md er oppfylt: akseptansekriteriene er verifisert automatisk eller manuelt med resultat notert, CI på `main` er grønn (`acc188b`), #14 er godkjent av Elias og merget, og KI-loggene for storyarbeidet er kontrollert. Parallellsporloggen (#36), som dekker synk- og dokumentasjonsmerger, venter fortsatt på kontroll. Sprintstatus: `done`.
