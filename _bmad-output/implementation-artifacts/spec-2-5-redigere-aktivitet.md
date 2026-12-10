---
title: 'Story 2.5: Redigere aktivitet'
type: 'feature'
created: '2026-12-04'
status: 'done'
baseline_commit: '62a687cc5f97fca668955766617e71a6605efdc6'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-2-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** En lagret aktivitet kan ikke endres.

**Approach:** `PUT /api/activities/:id`, og «Rediger» i F3 som bytter innholdet i samme modal til skjemaet fra 1.5/1.6 med lagrede verdier.

## Boundaries & Constraints

**Always:**
- Kriteriene for Story 2.5 i `epics.md` gjelder, med unntakene i avvikslisten.
- Test først (TDD) for alt som kan verifiseres automatisk.
- `valider()` på klient og server; `AktivitetInput` som kropp; `id` beholdes. Ugyldig kropp valideres før oppslaget. Skriving bare gjennom `PlanStore.endre`; kastes feil der, skrives ingenting.
- Én modal; ved lagring, avbrudd og forkasting tilbake til F3 med fokus på «Rediger».
- Bekreftet feil: «Lagringsforsøket mislyktes. Prøv igjen.» (ved `STORE_CORRUPT` også serverens melding). Finnes aktiviteten ikke lenger (`NOT_FOUND`, eller borte i hentet plan), oppfordres det ikke til nytt forsøk: serverens melding uten «Prøv igjen», aktiviteten tas ut av klientens plan, «Lagre» er utilgjengelig med synlig årsak, og feltene kan bare leses (endret av Lars 2026-12-05). Ukjent utfall: «Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.»; planen hentes på nytt etter 1.5-reglene (sperre, «Hent planen på nytt», «Lagre likevel» etter *uavklart*). Ingen automatisk gjentakelse.
- Etter ukjent utfall beholdes advarselen om det tidligere forsøket ved senere bekreftet feil. Serverens feltfeil flytter fokus til første feilfelt, viser feiloppsummeringen og beholder advarselen, tilgjengelig for skjermleser.
- Så lenge F4 er åpen, lukkes modalen ikke selv om `id` forsvinner fra planen; brukerens verdier beholdes.
- Ny mikrotekst merkes [FORELØPIG].

**Never:** nye metoder i `PlanStore`, idempotensnøkler, versjons- eller konfliktkontroll mellom faner, sletting (2.6), ny avhengighet.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Rediger | F3 → «Rediger» | F4 med verdiene (`dd.mm.åååå`); fokus på «Tittel» |
| Lagret | gyldig endring | `PUT` → 200 med samme `id`; F3 med nye verdier og «Endringene er lagret.»; F1/F2 oppdatert uten `GET` |
| Ugyldig i skjema | 1.6-reglene | ingen `PUT`; oppsummering; fokus første feil |
| Ugyldig på server | ukjent felt, `id` i kroppen, 2026-02-30, 5 001 tegn | 400 `VALIDATION_FAILED`; filen byte for byte uendret |
| Ukjent `id` | gyldig kropp | 404 `NOT_FOUND`; filen uendret; F4 beholdes |
| Korrupt fil / skrivefeil | | 500 `STORE_CORRUPT` / `STORE_WRITE_FAILED`; filen uendret |
| Ukjent utfall, ny plan har de innsendte verdiene | | *lagret*: som vellykket |
| … gamle verdier, planen ellers uendret | | *ikke funnet*: nytt forsøk |
| … ellers (borte, endret, andre endringer, ukjent tidligere plan) | | *uavklart*: kontroller; «Lagre likevel» |
| Tidligere ukjent, så bekreftet feil | | feilmelding som fortsatt nevner at et tidligere forsøk kan være lagret |
| Avbryt/Esc uten endringer | | F3 direkte |
| Avbryt/Esc med endringer | | «Forkaste endringene?»; forkasting gir F3 uendret, ingen melding; etter ukjent utfall antyder teksten ikke at lagringen reverseres |
| Avbryt når aktiviteten er borte | | modalen lukkes med reservefokus |
| Lagring pågår | Enter/klikk igjen, Esc | ingen ny `PUT`; modalen står |
| Flyttet ut av vist dag/måned, så «Lukk» | | dagsoversiktens overskrift hvis den er åpen, ellers månedens |
| FR-11 | 30.12.2026–02.01.2027 → slutt 31.12.2026 | borte fra januar 2027, beholdt i desember 2026 |

**Avklart (Lars 2026-12-04):** bekreftet feil har samme tekst ved redigering som ved opprettelse; avviket fra `epics.md` 2.5 føres i `bmad-correct-course`.

</frozen-after-approval>

## Code Map

Sammenlignet 2026-12-05 med `integrasjon/natt-2026-12-04` (ebeb9c8, lokal): 1.3–1.6, 1.4, 2.1 og 3.7a; ingen av dem er i `main`. Forutsetter 2.4 (ikke implementert).

- `server/core/aktiviteter.ts` -- `byggAktivitet(input, lagId)` er trukket ut i 3.7a (`rensTekst`, `valider()`, kaster `ValideringsFeil`, lagrer ingenting). Ny `oppdaterAktivitet(store, id, input)`: `byggAktivitet(input, () => id)`, så erstatning i `store.endre`; ny kjernefeil for ukjent `id`. `core/fullforing.ts` trenger ingen endring
- `server/http/activities.ts` -- ny rute; `erObjekt`, `strukturdetaljer` og `valideringsfeil` ligger nå i `server/http/validering.ts`. Kroppskontrollen i `POST` deles, ikke kopieres
- `server/http/error-handler.ts` -- `fromCoreError` oversetter den nye feilen; `notFound(melding)` finnes i `api-error.ts`. `feat/3-3a-analyse-api` (ikke i `main`) endrer samme funksjon
- `shared/api.ts` -- skjemaene rekker; bare statuskodene i filhodet suppleres
- `client/src/aktivitet/NyAktivitetModal.tsx` -- `<Modal>`, skjema, `Fase`, tekster (`TEKST`), forkasting og ukjent utfall i én komponent. Advarselen etter ukjent utfall finnes (`mislyktesEtterUkjent`, `kanskjeLagret`, `varsletFelt`). `ikkeFunnet` og `uavklart` er formulert for oppretting, og av serverens meldinger om lagringsfeil vises bare den for `STORE_CORRUPT` (redigering: også `NOT_FOUND`)
- `client/src/aktivitet/Feiloppsummering.tsx` -- `href="#‹feltnavn›"` treffer ingen id, men klikket håndteres av `onVelg`; behold det i uttrekket
- `client/src/aktivitet/felter/`, `feltvisning.ts` (`erEndret(felter, start)`, `TOM_VISNING`, `medServerfeil`), `shared/dato.ts` (`formaterDato`)
- `client/src/lagring/lagringsutfall.ts` -- `utforSkriving` støtter `PUT`; `avklarOppretting` og den lokale `likeFelt` er mønsteret
- `client/src/felles/Modal.tsx` -- `initialFokus` leses bare ved åpning; bytte mellom F3 og F4 flytter fokus selv
- `tests/client/fakeApi.ts` (`kallMed` tar bare `GET`/`POST`), `tests/server/activities.test.ts`, `tests/server/helpers.ts`

## Tasks & Acceptance

**Execution** (test først):
- [x] Refaktorering uten endret atferd: `client/src/aktivitet/AktivitetSkjema.tsx` trekkes ut av `NyAktivitetModal.tsx` (`<Modal>` utenfor; startverdier, kall, avklaring og modusavhengige tekster gis utenfra); 1.5- og 1.6-testene grønne uten endrede forventninger
- [x] `server/core/aktiviteter.ts`, `server/http/activities.ts`, `error-handler.ts`, `shared/api.ts` (filhode), `tests/server/activities.test.ts` -- `PUT` på `byggAktivitet` og `validering.ts`; matrisens serverrader; simulert skrivefeil; samtidige skrivinger; samme etter omstart
- [x] `client/src/lagring/lagringsutfall.ts`, test -- `avklarRedigering(forrige, etter, id, innsendt)`; gjenbruker `likeFelt`
- [x] `client/src/aktivitet/`, tester -- «Rediger» i F3, redigeringsmodus (redigeringstekster for *ikke funnet* og *uavklart* [FORELØPIG]), «Endringene er lagret.» (aria-live), forkasting, feil og ukjent utfall; `useApenAktivitet` (2.4) lukker ikke på forsvunnet `id` mens F4 er åpen
- [x] `client/src/App.tsx`, `App.test.tsx` -- planen oppdateres med svaret (`settAktiviteter`); reservefokus; FR-11-scenariet
- [x] `README.md` -- status

**Acceptance Criteria:** `epics.md` Story 2.5; matrisen over.

## Implementation Notes

**Etter review (2026-12-05):** fem funn rettet. Ikke committet: øyeblikksbilde i `refs/snapshots/2-5`, utgangspunkt `refs/snapshots/2-4-med-1-6`. Origin-testen er `it.todo` og må verifiseres før `done` (krever PR #10 i `main`). Manuelle kontroller (Edge, Chrome, Narrator, omstart) er ikke gjort.

**Utgangspunkt:** Story 2.2–2.4 og innholdet i `feat/1-6-feltvalidering` (d3394eb) ligger allerede ucommittet i arbeidskatalogen (øyeblikksbilde `refs/snapshots/2-4-med-1-6`; 1316 tester og typecheck grønne). Mergen av 1.6 er altså gjort, med konfliktene løst som på `integrasjon/natt-2026-12-04`; diffen for 2.5 regnes mot dette øyeblikksbildet. Når commits lages, gjøres 1.6 inn som en ekte merge. Fra review av 2.4 (`deferred-work.md`): flyttes den åpne aktiviteten til en annen dag, finnes utløseren ikke lenger i DOM; slå opp aktiviteten på nytt før reservefokus.

**Gjennomført 2026-12-05 (KI-agent):**
- Skjemaet ligger i `client/src/aktivitet/AktivitetSkjema.tsx` uten `<Modal>`; eieren av modalen får tittelbytte, sperret Esc og «Avbryt»/Esc gjennom `useSkjemaramme()`. `NyAktivitetModal.css` har fått navnet `AktivitetSkjema.css` (klassenavnene er uendret). `hentOgGiVidere` er flyttet til `client/src/plan/`.
- Fokusretur: en blokk som er borte fra DOM slås opp på nytt (`data-aktivitetsblokk`), så en aktivitet flyttet innen vist måned gir fokus til den nye blokken. En rad i dagsoversikten som er borte, gir overskriften, som i matrisen.
- Ny mikrotekst [FORELØPIG]: modaltittelen «Aktivitetsdetaljer › Rediger» (etter wireframen for F4), redigeringstekstene for *ikke funnet* og *uavklart* (`RedigerAktivitet.tsx`) og serverens `NOT_FOUND`-melding ved `PUT` (`error-handler.ts`).
- Origin-testen står som `it.todo` i `tests/server/activities-put.test.ts` (CHECKPOINT 1, punkt 3).
- **Lukket 2026-12-06:** `main` (090fc21, PR #10) er nå med via 1.3 → 1.5 → 2.1 → 2.4. `it.todo` er erstattet av fire tester i `tests/server/activities-put.test.ts` › «Origin (AD-1)»: 403 `VALIDATION_FAILED` og uendret planfil for fremmed `Origin` (JSON og `text/plain`) og `Origin: null`; 200 og lagret endring for appens eget `Origin`. `rawRequest` i `tests/server/helpers.ts` har fått valgfri `origin`. Mutasjonsprøve: uten `originCheck` feiler de tre avvisningstestene.

## Spec Change Log

**2026-12-05 – Lars Tellef Risøy:** «Rett punkt 4 slik at brukeren ikke oppfordres til å redigere en aktivitet som ikke lenger finnes.» Regelen om bekreftet feil i den frosne blokken er endret for `NOT_FOUND`; ny mikrotekst er [FORELØPIG]. Avviket fra `epics.md` 2.5 føres ved `bmad-correct-course`.

**2026-12-05 – godkjent ved CHECKPOINT 1 av Lars Tellef Risøy**, inkludert B1–B7, med presiseringene: «Utnytt godkjent stabling og faktiske avhengigheter. Ikke vent på merge av urelaterte stories.» «Avklar merge- og ferdigstillingsrekkefølgen for 2.2–2.4 slik at vi ikke bryter sprintplanens regel om uferdige delleveranser. Dette skal ikke blokkere implementering på stablede brancher.» «Gjenbruk nødvendig felleskode fra 3.7a i 2.5 uten konkurrerende implementeringer.» «Behold korrekt håndtering av tidligere ukjent lagrings- og sletteutfall.» «Origin-testene skal være verifisert før de berørte storyene ferdigstilles.»

**2026-12-05 (dag) – avhengigheter kontrollert mot branchene (KI-agent, etter Lars' instruks om ikke å kreve merge av urelaterte stories).** Bare ikke-frosne deler er endret. CHECKPOINT 1 gjenstår; status er `draft`.

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

**2026-12-05 – avstemt mot koden (KI-agent).** Code Map, oppgaver og utdaterte utsagn er sammenlignet med `integrasjon/natt-2026-12-04` (ebeb9c8). Frosne blokker og vedtak er ikke endret. **CHECKPOINT 1 gjenstår; status er `draft`.**

**2026-12-06 – beslutninger B21 og B22 fra Lars Tellef Risøy (story-eier).** «B21: Flytt lagringsbekreftelsen til området ved knappene, slik at den er synlig også i et lavt vindu med lang merknad. Behold fokusregelen og aria-live. Bruk TDD og verifiser H5 i Edge og Chrome.» «B22: Vis deaktivert ‹Lagre› fremfor ‹Lagre likevel› når aktiviteten ikke lenger finnes. Behold synlig forklaring og øvrige sikkerhetsmekanismer. Bruk TDD.» Bare ikke-frosne deler berørt: meldingens plassering i `AktivitetModal.tsx`/`.css` og knappeetiketten i `AktivitetSkjema.tsx`; frosne blokker og matrisen er uendret (B22 følger matrisens «Lagre er utilgjengelig med synlig årsak»). Review-funnene er løst; status settes av workflowen.

## Til CHECKPOINT 1

**Avgjort 2026-12-05:** Lars godkjente anbefalingene nedenfor.

1. **Grunnlag.** 2.5 krever 1.6 (`epics.md`; `Feiloppsummering` og `feltvisning.ts` finnes bare der). **Anbefaling:** merge `feat/1-6-feltvalidering` inn i 2.5-branchen (konflikter i `NyAktivitetModal.tsx`, `Datofelt.tsx`, README, `deferred-work.md` og sprintstatus; løst én gang på integrasjonsbranchen). 3.7a merges **ikke** inn: det ville bundet redigering til Origin-testen og PR #8–#10. I stedet tas bare den felles utskillingen (`byggAktivitet` og kroppskontrollen i `server/http/validering.ts`) med, lik koden i 3.7a; den som merges sist, løser overlappet.
2. **Datovelgeren ved redigering.** `Datofelt` åpner på inneværende måned eller `startmaned`, aldri på datoen i feltet. UX-DR24 (i kravlisten for 2.5) gir «fra F2 … på vist måned», uten egen regel for redigering. **Anbefaling:** send vist måned som `startmaned`, som ved ny aktivitet; `Datofelt` endres ikke.
3. **Origin.** Koden har ingen Origin-kontroll (PR #10 er ikke i `main`). `PUT` i `api`-routeren dekkes når den kommer. **Anbefaling:** som for 3.7a: `it.todo` nå, og Origin-testen verifiseres før storyen settes til `done`.

## Review Triage Log

Blind Hunter, Edge Case Hunter og Verification Gap, 2026-12-05 (KI-review i byggeøkten, ikke `bmad-code-review` eller PR-review).

| Funn | Vurdering | Rute | Grunnlag |
|---|---|---|---|
| Appens kobling av planhentingen til redigeringsmodalen er ikke verifisert (Verification Gap) | medium | patch | Appen kunne sagt «lagret» og vist gamle verdier uten at noen test feilet. App-test lagt til. |
| Redigering av uleselige datoer og ukjent kategori er utestet, og kommentaren lovet for mye (Verification Gap, Blind) | low | patch | Tester lagt til; kommentaren rettet. |
| En App-test kjørte ikke tilfellet i tittelen, og FR-11 sjekket bare at fokus ikke var på body (Blind) | low | patch | Testene delt og skjerpet. |
| Skjemarammen beholder tilstand etter at skjemaet er borte (Blind) | low | patch | Nullstilles; viktig før 2.6 får en ny visning i samme modal. |
| Meldingsstripen beholder gammel tittel og periode etter redigering (Edge) | low | patch | Stripen leser aktiviteten fra planen; test lagt til. |
| 404 viser både «Prøv igjen» og at aktiviteten er borte (Blind, Verification Gap) | medium | defer | Begge tekstene er krevd av den frosne blokken; ordlyden må avgjøres. |
| Teksten for uavklart og usikker passer dårlig ved redigering (Blind) | low | defer | Ordlyd; samlet mikrotekstgjennomgang. |
| Forkast under henting og ny redigering kan overskrive et sent lagret forsøk (Edge) | low | defer | Brukeren er advart ved forkasting; konfliktkontroll er utenfor storyen. |
| Origin-vernet for PUT finnes bare som it.todo (Blind, Verification Gap) | medium | defer | Vedtatt sperre: verifiseres før `done` når PR #10 er i `main`. |
| «Endringene er lagret.» kan rulle ut av syne i et lavt vindu (Edge) | maybe-false | defer | Middels hvis det stemmer; står i de manuelle kontrollene. |
| avklarRedigering sier «lagret» når ingenting var endret før kallet (Blind) | false | reject | Matrisen definerer utfallet slik: ny plan har de innsendte verdiene. |
| Klienten viser fortsatt en aktivitet serveren sier er borte (Blind) | low | reject | Skjemaverdiene skal beholdes; serverens melding ber om omlasting. |
| Like id-er i håndredigert fil overskrives samlet (Edge) | low | reject | Appen lager unike id-er; lagerets ansvar. |
| Manglende avvisningsveier i PUT-testene; klassenavn og sporing (Blind) | low | reject | Mellomvaren deles med POST og er testet der; navnebytte gir bare støy. |

### Review Findings

`bmad-code-review` i fersk økt 2026-12-06 (KI-agent, mandat B11); Blind Hunter, Edge Case Hunter, Verification Gap og Acceptance Auditor på 2.5-diffen (8547adb^..4353552 pluss Origin-testene fra 085fd73; `origin/feat/2-4-aktivitetsdetaljer...HEAD` rommer også 1.6, 1.5 og main, som ikke er denne storyens). Verification Gap: ingen funn. Patcher: ingen. Statusen er satt til `in-progress` fordi to beslutninger gjenstår.

- [x] [Review][Decision] «Endringene er lagret.» kan ligge utenfor synlig område i et vindu på 1366×600 med lang merknad når fokus går til «Rediger» (bekreftet i automatisert nettlesertest 2026-12-05/06; samme punkt som det utsatte i `deferred-work.md`). Alternativer: (a) la fokus gå til meldingen eller dialogen i stedet for «Rediger», (b) flytte meldingen ned mot knappene, (c) beholde og dokumentere. UX-valg; Sebastian. [client/src/aktivitet/AktivitetModal.tsx] – løst etter beslutning B21 fra Lars 2026-12-06: meldingen ligger nå etter F3-innholdet og knappene (`AktivitetModal.tsx`, sist i modalen, `aria-live`-regionen finnes fortsatt før teksten), og den rulles til synlig område med `scrollIntoView({ block: 'nearest' })` uten å flytte fokus fra «Rediger». Verifisert i H5 (1366×600, Edge): meldingen y 485–543 av 600.
- [x] [Review][Decision] Knappen heter «Lagre likevel» også når aktiviteten er borte fra planen etter ukjent utfall, mens den er utilgjengelig og ber om kontroll (spec: «Lagre er utilgjengelig med synlig årsak», og «oppfordres det ikke til nytt forsøk»). Testen «borte i planen etter ukjent utfall» festner etiketten. Alternativ: vis «Lagre» når `borte`. Mikrotekst [FORELØPIG]; story-eier eller Sebastian. [client/src/aktivitet/AktivitetSkjema.tsx:578] – løst etter beslutning B22 fra Lars 2026-12-06: når aktiviteten er borte vises deaktivert «Lagre» (med den synlige forklaringen og øvrige sperrer uendret); «Lagre likevel» vises bare når aktiviteten finnes og utfallet er uavklart (`AktivitetSkjema.tsx`). Testen «borte i planen etter ukjent utfall» er endret.
- [x] [Review][Defer] «Avbryt» lukker uten «Forkaste endringene?» når alle felt er tilbakestilt til startverdiene etter ukjent utfall, selv om det tidligere forsøket kan være lagret [client/src/aktivitet/AktivitetSkjema.tsx:314] — deferred: samme regel som i 1.5 (`erEndret` mot startverdier), ikke innført av 2.5; felt kan ikke tilbakestilles mens de er sperret.

**Rejected:** (false) `postBytes` i `tests/server/helpers.ts` og dobbel `activities-put.test.ts`/`it.todo` i diffen: artefakter av diffavgrensningen (main-merge og to commits), ikke levert som 2.5-endring. (false) Avbryt uten aktivitet lukker modalen uten melding: matrisen krever det. (false) Fokusreserve i `AktivitetModal` mangler: elementene finnes alltid når effekten kjører. (false) Planen forlater `klar`: `usePlan` gjør det aldri. (false) NOT_FOUND uten melding: serveren sender alltid melding. (low) Dobbelte id-er i håndredigert fil, ukjent kategori i lagret fil, fokus til første blokk for flerukers aktivitet, fokusretur til blokk framfor dagsoversikt ved flytting innen måneden (dokumentert valg i Implementation Notes), meldingsstripen følger redigering mens bakgrunnen er inert, `AktivitetSkjema` er stor, klassenavn `ny-aktivitet__*`, modaltittel med «›», testgjentakelser, README-linje, testplan og KI-logg (utenfor reviewen): ikke verdt endring. (design) 404-/uavklart-/ikke-funnet-reglene og `avklarRedigering`: følger matrisen i den frosne blokken. (spec) Motsigende Origin-notater i specen: rettelsen er å redigere specen.

**Etterkontroll av prosessavvik og avslutning av reviewen (2026-12-06).** Reviewen (5077ae7, natt til 2026-12-06) hoppet over workflowens CHECKPOINT i steg 1 og HALT-ene i steg 4 under forhåndsgodkjenningen B11, og ble kjørt i samme koordinerende context som 2.6. Lars Tellef Risøy valgte 2026-12-06 etterkontroll framfor ny review, og bekreftet samme dag diffavgrensningen (2.5s egne commits 8547adb, 4353552 og Origin-testene i 085fd73) og håndteringen (0 patcher, 1 defer). De to decision-needed-punktene er avgjort av Lars (B21, B22) og rettet med TDD i 71d78ef; H5 er verifisert automatisk i Edge og Chrome 158 (vindu 1366×600, meldingen synlig). Dermed er alle patcher og decision-needed løst, og reviewens steg 6 settes etter Lars' statusregel samme dag: `review` (ikke `done`; `done` først når prosjektets DoD er oppfylt: manuelle kontroller, godkjenning fra annet gruppemedlem og KI-logg). Bekreftelsen er lagt fram av KI-agenten som et eget stoppunkt og er ikke etterkonstruert som om stoppene ble holdt i reviewen.

## Design Notes

- **Felleskode fra 3.7a (Lars 2026-12-05):** hent `byggAktivitet` og kroppskontrollen ordrett fra `feat/3-7a-atomisk-fullforing` (6c6ba81: `server/core/aktiviteter.ts`, `server/http/validering.ts`, `server/http/activities.ts`), så det finnes én implementering og merge av 3.7a blir uten konkurrerende kode. Ikke ta med `fullforing.ts`, `review.ts` eller nye typer for fullføring.
- **Ikke commit, push eller opprett PR** i denne gjennomføringen, og ikke bytt branch: all endring blir liggende ucommittet i arbeidskatalogen til Lars har kontrollert KI-loggen og gitt klarsignal (Lars 2026-12-05).

- **Avvik** (til `bmad-correct-course`): (1) `PlanStore.endre` i stedet for `PlanStore.oppdater` i de tekniske notatene; AD-3 følges. (2) Ny ordlyd for bekreftet feil og ukjent utfall (Lars 4.12) mot `epics.md` og `EXPERIENCE.md`; Sebastian fastsetter endelig tekst.
- «Lagre» uten endringer sender `PUT` som ellers.
- **Rekkefølge:** krever 1.2, 1.5, 1.6 og 2.4. Serverdelen avhenger bare av 1.2; storyen merges samlet. `epics.md` oppgir ikke 2.2/2.3, men 2.4 kan ikke ferdigstilles uten dem.

## Verification

**Commands:** `npm test`, `npm run typecheck`, `npm run build` -- alle grønne

**Manual checks** (story-eier; ikke verifisert før resultat er notert):
- Edge og Chrome: F3 → F4 → F3 med tastatur; synlig fokus; lagringsfeil og stoppet server; endring over årsskiftet; endringen finnes etter omstart
- Narrator: «Endringene er lagret.», advarsel sammen med feltfeil, «Forkaste endringene?»

**Avslutning (2026-12-08, godkjent av Lars):** Narrator-opplesningen av advarsel sammen med feltfeil er uverifisert og følges i Story 3.10; at endringen finnes etter omstart er verifisert automatisk (`activities-put.test.ts`). Ferdigkriteriene i AGENTS.md er oppfylt: akseptansekriteriene er verifisert automatisk eller manuelt med resultat notert, CI på `main` er grønn (`acc188b`), #28 er godkjent av Elias og merget, og KI-loggene for storyarbeidet er kontrollert. Parallellsporloggen (#36), som dekker synk- og dokumentasjonsmerger, venter fortsatt på kontroll. Sprintstatus: `done`.
