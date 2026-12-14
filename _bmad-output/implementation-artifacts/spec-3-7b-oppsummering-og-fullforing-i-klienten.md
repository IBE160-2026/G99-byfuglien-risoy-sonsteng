---
title: 'Story 3.7b: Oppsummering og fullføring i klienten'
type: 'feature'
created: '2026-12-09'
status: 'done'
route: 'dispatch'
baseline_commit: 'acc188b'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
---

# Story 3.7b: Oppsummering og fullføring i klienten

Kravene og akseptansekriteriene er de i `epics.md` (Story 3.7b); de er ikke endret her. Denne spesifikasjonen sier bare hva som bygges nå og hva som gjenstår.

## Eierskap

Lars Tellef Risøy besluttet 2026-12-09 å overta 3.7b fra Sebastian Byfuglien (se `sprint-change-proposal-2026-12-09-omfordeling-3-7b.md`). Etter `sprint-plan.md` regnes overtakelsen som gjennomført først når Sebastian er informert og det er ført der; inntil da står storyen formelt hos Sebastian. Det er ikke funnet publisert arbeid på 3.7b (ingen branch, ingen PR; sjekket 2026-12-09 formiddag). Senere samme dag ble 3.4 pushet (PR #53); 3.5, 3.6 og 3.7b finnes fortsatt ikke.

## Intent

Klientdelen av fullføringen: F7-knappen «Gå til oppsummering» med årsak, F8 med tall/år/påminnelse, ett `POST /api/review/commit`, bekreftet feil, manglende svar med avklaring, vellykket fullføring og kalenderårregelen. Serveren er 3.7a (på `main`).

## Avgrensning: hva som er bygget og hva som venter

Gjennomgangstilstanden (3.5/3.6) finnes ikke på `main` og er Sebastians. Derfor er 3.7b bygget mot det smale grensesnittet `GjennomgangForslag` (`client/src/fullforing/regler.ts`): `id`, `behandling` (`ubehandlet`/`godkjent`/`avvist`) og `verdier` med datoer som ISO eller null (Elias' presisering 2026-12-08). Tilstanden som 3.5 lager, må tilfredsstille denne formen, eller 3.5 mapper til den.

| Del | Status |
|---|---|
| Rene regler: hindringer og årsak, F8-tall og år, commit-kropp, kalenderårregel, avklaring (multisett) | Ferdig, testet |
| `Oppsummering` (F8) med kall, sperret knapp, bekreftet feil, manglende svar, avklaring | Ferdig, komponenttestet mot falske `/api`-svar |
| `GaTilOppsummering` (F7-knapp med årsak) | Ferdig, komponenttestet |
| `tilGjennomgangForslag`: adapter fra `GjennomgangTilstand` i 3.4 (`forslag` + `behandling`). Prøvemerget med `origin/feat/3-4-kildeutdrag` (lokalt, ikke pushet): ren merge, typecheck, 2394 tester og build grønne | Ferdig |
| Kobling i `App` (vise F7/F8, avslutte gjennomgangen, melding i stripen, sette år, plan) og knappen i F7 | **Venter på 3.5/3.6** (gjennomgangstilstanden i `App`) |
| «Last opp dokument» tilgjengelig igjen, indikator borte, ingen nettleserlagring | Hører til koblingen i `App`/3.6 |
| Ny måling av manuell kontroll (tastatur, skjermleser) | Gjenstår etter koblingen |

## Endringer utenfor `client/src/fullforing/`

- `client/src/lagring/lagringsutfall.ts`: `likPlanBortsettFra` eksporteres (gjenbruk av 1.5-mekanismen), og `BekreftetFeil` får valgfri `details` slik at forslagsindekser fra `VALIDATION_FAILED` på fullføringen kan vises. Eksisterende kall får det ekstra feltet når serveren sender `details`; ingen eksisterende test eller kall leser eller sammenligner hele objektet på en måte som endres (alle tester grønne), men feltet er en endring i resultatformen.

## [FORELØPIG] ordlyd

Alle tekster i `fullfor.ts` som ikke står ordrett i `epics.md` er [FORELØPIG]: «Aktivitetene finnes ikke i planen nå …», «Planen er ikke som før kallet …», «Fikk ikke hentet planen …», «Ingen aktiviteter ble lagret.», entallsformen i stripemeldingen og avkrysningsboksen for nytt forsøk (valgt som mekanisme for «krever at brukeren bekrefter det»).

## Verification

- `npm run typecheck`, `npm test` og `npm run build` grønne. Tester i `tests/client/fullforing/`.
- Ikke gjort: ekstern code review (`bmad-code-review` i fersk økt, helst av et annet gruppemedlem), nettlesersjekk med ekte server, skjermleser og tastatur, kobling i `App`.

## Prosess og kontroll (skillet mellom egenkontroll, KI-review og menneskelig godkjenning)

**TDD-avvik (identifisert 2026-12-09):** reglene og komponenttestene ble skrevet samtidig med koden, ikke test først med notert RED. Testene besto derfor ved første kjøring. Det er et avvik fra `bmad-build`-kravet om test først. Delvis kompensasjon: uavhengig review (under) rettet seg mot nettopp testhull, og fire av funnene ble rettet med nye tester. Ingen mutasjonskontroll er gjort.

**Egenkontroll (Claude, samme økt):** gjennomgang av `lagringsutfall.ts`-endringen. Fant BOM i nye filer (fjernet) og at nytt forsøk burde sammenlignes med siste hentede plan (rettet).

**Uavhengig KI-review (`bmad-code-review`, 2026-12-09, fire kontekstfrie underagenter: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor; samme modell, ikke en annen modell eller et annet menneske):** diff mot `origin/main` (1007 linjer, 10 filer). Sjekkpunkt: Lars ba uttrykkelig om at reviewlagene kjøres; triagen under er gjort av Claude, ikke av et menneske.

| Funn | Utfall |
|---|---|
| Plan ukjent og henting feiler → eieren kunne få en halv plan (Edge, Acceptance) | Rettet: `plan: null` med `trengerHenting: true` |
| Forlate F8 mens planen hentes; sen `onFullfort` (Edge, Acceptance) | Rettet: «Tilbake» og «← Til årshjulet» sperret under henting, og ingen oppdatering etter avmontering |
| «Hent planen på nytt» ikke vernet mot dobbeltklikk (Edge, Acceptance, Blind) | Rettet, testet |
| «← Til årshjulet» valgfri (Acceptance) | Rettet: påkrevd prop |
| F8 stolte på at F7 stoppet ugyldige/ubehandlede forslag (Edge, Blind) | Rettet: F8 sender ikke og viser årsak; datoer valideres i `oppsummer` og `kalenderarEtterFullforing` |
| Ingen «Lagrer …»-tekst (Blind) | Rettet |
| Avkrysning nullstilles ikke ved nytt forsøk (Acceptance) | Rettet |
| Testhull: kalenderår 2027, forslags-id mot posisjon, indeks utenfor, entall, ukjent plan, Hent på nytt → lagret, Tilbake sperret (Verification Gap) | Rettet: 9 nye tester; døde grener i tester fjernet |
| `likeFelt` eksportert uten bruk (Blind) | Rettet: eksporten fjernet |
| Spesifikasjon og forslag motsier seg om 3.4 (Blind) | Rettet: begge oppdatert |
| Forslaget har ingen godkjenningsoversikt (Blind) | Delvis: forslaget har obligatoriske avklaringer; godkjenning er ikke gitt og skal ikke antydes |
| «Ikke funnet» tillater nytt forsøk uten bekreftelse (Blind) | Avvist: akseptansekriteriet sier uttrykkelig at «Fullfør og lagre» kan velges på nytt |
| F8 lister ikke aktivitetene (Blind) | Avvist: ikke krevd av kriteriene; UX avgjør senere |
| Identisk aktivitet fra annen fane kan gi falskt «lagret» (Edge) | Utsatt: kan ikke avgjøres fra feltene alene; ligger i kriteriets egen «lagret»-definisjon |
| `planFor` endres etter montering (Edge) | Utsatt: eieren må gi stabil `planFor` under F8; tas ved koblingen i `App` |
| `details` endrer resultatformen (Edge) | Presisert i spesifikasjonen (se over) |
| Komponentene ikke nåbare i appen (Edge, Verification Gap, Acceptance) | Kjent, avgrenset i spesifikasjonen |

**Menneskelig godkjenning:** ikke gjort. PR #54 krever godkjenning fra et annet gruppemedlem og grønn CI.

**Integrasjon med 3.5 (2026-12-09 kveld):** 3.5 (PR #55, stablet på 3.4) flytter redigerte verdier til `redigering[id].verdier` og gjør `forslag` til et uendret øyeblikksbilde. Adapteren `tilGjennomgangForslag` leser derfor `redigering` (rettet etter at 3.5 ble pushet). Prøveintegrasjon på `integrasjon/3-7b-3-5` (3.7b + 3.5 + 3.4 + 3.3b): typecheck, 2463 tester og build grønne, med tre integrasjonstester mot den ekte tilstanden. 3.6 (visningsbytte i `App`) finnes ikke ennå, så koblingen i `App` venter fortsatt.

## Beslutninger fra Lars Tellef Risøy, 2026-12-09 (kveld)

- **TDD-avviket** (tester samtidig med koden, ingen notert RED) er akseptert som **prosessavvik**.
- **Falskt «lagret»** (utsatt funn) er akseptert som restrisiko, **forutsatt** at situasjonen ikke kan gi tap av andre data eller forslag. Kontrollert: «lagret» krever at de nye aktivitetene i planen er nøyaktig forslagene som ble sendt (felt for felt, som multisett) og at resten av planen er uendret. Selv når en annen aktør har lagt dem inn, inneholder planen derfor allerede akkurat innholdet til de godkjente forslagene; ingen andre data berøres, og ingen forslag går tapt med annet innhold. Det som kan skje, er at en forsinket skriving fra kallet senere lander og gir duplikater, ikke tap; F8 sier uansett at duplikater må sjekkes (påminnelsen i F8). Forutsetningen er dermed oppfylt etter min vurdering; Lars har godkjent risikoen på dette grunnlaget.
- **D3** i #45 (opplasting skjult, ikke utilgjengelig med årsak under gjennomgang) er akseptert midlertidig og **skal rettes i 3.6** før relevant funksjonalitet regnes som ferdig.
- **Omfordelingen** er ført i `sprint-plan.md` (PR #56) med henvisning til Sebastians godkjenning på #45 (kommentar 2026-12-09 kl. 18:25 UTC). `sprint-status.yaml` har ingen eierfelt og er ikke endret.

## Bindende integrasjonskrav ved koblingen i `App`

1. **Stabil `planFor`:** `Oppsummering` får alltid planen `App` viser (`plan.aktiviteter`) som `planFor`. Komponenten følger `planFor` frem til kallet er sendt (og etter bekreftet feil); fra utfallet er ukjent, gjelder siste plan komponenten selv har hentet. Testet i `tests/client/fullforing/oppsummering.test.tsx` («stabil planFor»). Ved koblingen skal det i tillegg finnes en App-test: en plan som endres mens F8 vises, gir riktig utfall (ikke falskt «lagret»/«uavklart»).
2. **Én adapter:** 3.5 sin `tilGjennomgangForslag(t)` (`gjennomgangsberegning.ts`) brukes, og adapteren i `fullforing/regler.ts` (med testene sine) fjernes når 3.5 er på `main`. Integrasjonstesten på `integrasjon/3-7b-3-5` viser at de gir identisk resultat.
3. **D3/3.6:** 3.6 skal gjøre «Last opp dokument» synlig men utilgjengelig med synlig årsak (UX-DR31) før noe regnes som ferdig.

## Kobling i App (2026-12-10, `integrasjon/3-7b-kobling`, stablet på #57)

- F7 har «Gå til oppsummering» (`GaTilOppsummering`), `visOppsummering` i `App` velger F7/F8, og `Oppsummering` får `planFor = plan.aktiviteter`. 3.5 sin `tilGjennomgangForslag(t)` er den ene adapteren; 3.7b sin egen er fjernet med testene sine.
- Fullføring avslutter gjennomgangen, setter `valgtAr`, viser meldingen i stripen og viser planen (hentet, eller planen før pluss det serveren lagret). En plan hentet etter ukjent utfall gis til `App` (`onPlanHentet`), så «kontroller årshjulet» viser samme plan som F8 sammenlignet med.
- Elias' 3.8 (forkasting, #47/#48) er portet til 3.5/3.6-grunnlaget på denne branchen (`ForkastGjennomgang`, `forkastet` i `LagretMelding`, `onForkast` i `Gjennomgang`). #48 er stablet på 3.3b og må rebases på denne når stabelen er på `main`; Elias bør enten ta over denne porteringen eller forkaste den.
- Delta-review (én fersk KI-agent): 1 medium (plan hentet etter ukjent utfall ble ikke gitt til App) rettet; 3 low rettet (nullstilling av `visOppsummering`, `sistBesokt` og ventende melding); testhull dekket med fem nye App-tester (uavklart utfall, bare 2027, alle avvist, åpnet fra F2, henting feiler etter lagring). Ikke menneskelig review.
- Verifisert: typecheck, 2501 tester, build. Agentprøve i ekte Edge og Chrome (demo-modus, `parallellarbeid-2026-12-09/e2e/kjerneflyt-full.mjs`): opplasting → analyse (12 forslag) → redigering/godkjenning/avvisning → F8 → dobbeltklikk «Fullfør» (ett kall) → 6 aktiviteter i planfil, hjul og kalender → ny gjennomgang → forkasting uten skriving; 27 kontroller OK i begge nettlesere, ingen konsollfeil, axe uten brudd i F7 og F8 (kjent «label-content-name-mismatch» i F2 er det dokumenterte funnet). Dette er ikke manuell C-5-kontroll.

## Statusavklaring (2026-12-12)

Koden og testene for 3.7b ligger på `origin/main` (#54 og koblingen i `App` via #58, godkjent av Elias; `client/src/fullforing/`, `tests/client/FullforingIApp.test.tsx`). Status er satt til `review` (var `in-progress` her og `backlog` i `sprint-status.yaml`). Storyen er ikke `done`: ekstern `bmad-code-review` i fersk økt av et annet gruppemedlem, og manuell kontroll av tastatur og skjermleser (3.10), gjenstår. Ingen kodeendring.

## Uavhengig review 14.12.2026 (`bmad-code-review`)

Fire ferske underagenter (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor), startet fra en KI-økt som ikke skrev 3.7b. Samme modell, ikke et menneske. Omfang: `client/src/fullforing/`, testene deres og App-koblingen (`bb45527`, `47cc09b`) mot `origin/main` (`1b69332`). Ingen lag feilet. Ingen tester ble kjørt i reviewen. Ingen kode er endret; ingen status er satt. Triagen er gjort av KI.

### Review Findings

- [ ] [Review][Patch] **Sperren etter ukjent lagringsutfall forsvinner når brukeren går ut av F8 (høy).** `tilstand`, `bekreftetNyttForsok` og `basis` ligger bare i `Oppsummering`. Etter «← Til årshjulet» eller «Tilbake» er F8 ny: «Fullfør og lagre» er tilgjengelig uten henting eller bekreftelse, så samme aktiviteter kan lagres to ganger. Meldingen for «uavklart» ber selv brukeren gå til årshjulet. Bryter AC om henting og bekreftelse. Verifisert i koden, ikke kjørt. [Oppsummering.tsx, App.tsx]
- [ ] [Review][Patch] Fokus mistes når F8 lukkes uten kjent plan, og når «Hent planen på nytt» fjernes mens den har fokus (medium) [App.tsx, Oppsummering.tsx]
- [ ] [Review][Patch] Tester mangler (medium): knappene ut av F8 sperret under sending; ny bekreftelse etter andre «uavklart»; henting i App når planen er ukjent; fokus etter «Tilbake»; F1 etter lagring; meldingen fjernes ved ny gjennomgang; App-testen spesifikasjonen krever (plan endret mens F8 vises)
- [ ] [Review][Patch] To tester beviser ikke det navnet sier, ett regulært uttrykk (`aktiviteter?`) fanger ikke entall, og en ubrukt hjelper (lav) [tests/client/fullforing/, FullforingIApp.test.tsx]
- [ ] [Review][Patch] Spesifikasjonens «Avgrensning» og verifikasjon sier fortsatt at App-koblingen mangler (lav, dokumentasjon)
- [ ] [Review][Decision] «Ikke funnet» tillater nytt forsøk straks, selv om det første kallet kan bli lagret senere
- [ ] [Review][Decision] Bekreftet feil etter et tidligere ukjent utfall sier «Ingen aktiviteter er lagret», uten å nevne det første forsøket
- [ ] [Review][Decision] To primærknapper på F7 («Gå til oppsummering» og «Godkjenn») mot «én per flate» i EXPERIENCE.md
- [ ] [Review][Defer] 413 gir bare «Prøv igjen»; egne planhentinger i F8 går utenom rekkefølgevernet i `usePlan`; mislykket henting etter lagring er stille; holdt Enter kan sende på nytt etter bekreftet feil; tilbakeknappene bruker `disabled`; dupliserte definisjoner; melding ved forkasting etter ukjent utfall

### Oppfølging 14.12 (rettelser i #86, oppå #64)

Lars besluttet 14.12: dobbeltlagringsfeilen prioriteres; restrisikoen om sent gjennomført lagring beholdes; appen skal ikke påstå at ingenting er lagret når et tidligere utfall er ukjent; F7-knappene står til Sebastian har avklart.

| Funn | Status |
|---|---|
| Sperren forsvinner når F8 forlates | Rettet i #86. Ny review av #86 fant at «uavklart» kunne bli til «ikke funnet» ved ny åpning; også rettet |
| «Ikke funnet» tillater nytt forsøk straks (sent gjennomført lagring) | Aksept 3.12 i `spec-1-5` gjaldt bare skjemaet. For F8 er det en ny beslutning: Lars støtter aksept, gruppebekreftelse gjenstår (se «Restrisiko i F8») |
| Bekreftet feil etter ukjent utfall | Rettet med den godkjente teksten fra Story 1.5. Meldingene ved forkasting og «alle avvist» er [FORELØPIG] til Sebastian svarer |
| To primærknapper på F7 | Åpent, venter på Sebastian |
| Fokus ved lukking uten hjul og ved «Hent planen på nytt»; holdt Enter | Rettet i #86 |
| Testhull | De fleste dekket i #86. Ikke dekket: henting i App når planen er ukjent, F1-markering etter lagring, plan endret mens F8 vises |
| Svake tester og ubrukt hjelper | Regulært uttrykk og hjelper rettet; dobbeltklikktesten er uendret |
| 413-tekst, rekkefølgevern for F8s egne hentinger, stille henting etter lagring, `disabled` på tilbakeknapper, dupliserte definisjoner | Utsatt til etter v1 |
| Valgene endret etter et lagret, men ubekreftet forsøk: meldingen sier «uklart» selv om det forrige settet er funnet | Utsatt; krever ny UX-tekst |

## Restrisiko i F8: sent gjennomført lagring [akseptert 14.12.2026]

**Scenario**

1. Brukeren trykker «Fullfør og lagre» i F8.
2. Svaret kommer ikke fram (tidsavbrudd eller brutt forbindelse), mens serveren fortsatt behandler lagringen.
3. Klienten henter planen før skrivingen er ferdig, finner ikke aktivitetene og tilbyr nytt forsøk.
4. Brukeren prøver igjen, og begge skrivingene gjennomføres.

**Følge:** de samme aktivitetene ligger to ganger i planen. Ingen andre aktiviteter endres eller går tapt, og duplikatene kan slettes i årshjulet.

**Sannsynlighet:** lav i v1 (lokal server, én bruker), men ikke null.

**Tiltak i v1:** meldingen ber brukeren kontrollere planen. Ingen idempotensmekanisme; det ville endre API og lagring under funksjonsfrys.

**Ikke omfattet:** duplikat fordi klienten selv glemmer at utfallet var ukjent. Det er en feil og rettes i #86.

**Beslutningsstatus (14.12.2026):** akseptert for v1. Aksepten i Story 1.5 dekket ikke F8, så dette er en egen beslutning: Lars, Sebastian (kommentar på #85) og Elias (kommentar på #85).

## Ferdigstilling 2026-12-14

Ikke-kritiske restfunn (testhull, én svak test, dokumentasjon, punktene utsatt i PR #86) utsatt til etter v1. Uavkryssede reviewpunkter står som utsatt.

Besluttet av Lars Tellef Risøy (og gruppen der det står). Endelig først etter godkjent PR fra et annet medlem, bekreftelse av unntakene og grønn CI. Grunnlag: `statusavstemming-2026-12-14.md`.
