---
workflow: bmad-correct-course
mode: batch
created: '2026-11-30'
status: approved
approved_by: 'Lars Tellef Risøy 2026-11-30 (ikke enstemmig gruppevedtak; gruppen informeres)'
trigger: 'Konsistens- og kvalitetsanalyse av planleggingsgrunnlaget (2026-11-30), kontrollert av ChatGPT og godkjent av Lars Tellef Risøy (B1–B7)'
---

# Sprint Change Proposal – korrigering av planleggingsgrunnlaget 2026-11-30

> Beslutningene B1–B7 er godkjent av Lars Tellef Risøy 2026-11-30, som har tatt ansvar for dem på vegne av prosjektgruppen. De er **ikke** enstemmige gruppevedtak; gruppen informeres. A1 (innleveringsfrist) og A2 (kapasitet per person) er fortsatt uavklarte fakta.

## 1. Sammendrag av problemet

**Utløser:** Ingen enkelt story. Konsistens- og kvalitetsanalysen av planleggingsgrunnlaget før ordinær implementering (Story 1.1 er ferdig, Story 1.2 pågår på `feat/1-2-planstore-og-lagring`).

**Type:** Misforståelser og hull i opprinnelige krav og planlegging (ikke ny funksjonalitet eller strategisk endring).

**Problem:** Grunnlaget er i hovedsak konsistent, men har

1. avhengigheter som binder parallelt arbeid unødig (2.1 → 1.5/1.6, 3.5 → 2.5, 3.8 → 3.7, 3.9 → 3.8) og to stories (3.3, 3.7) som må bygges av to personer i ulike sprinter,
2. tekniske uklarheter: datotolkning i skjemaet (1.5 mot 1.6), ukjent utfall når klienten ikke får svar ved lagring (1.5, 2.5, 2.6, 3.7), tegntelling før eller etter NFC (AD-12), og ulike meldinger for `MODEL_NOT_CONFIGURED` (3.3 mot 4.1),
3. testhull: komponenttester etter AD-18 mangler i Story 1.5 og er feilplassert for 1.6; eier av testplanen står bare i sprintplanen; SM-1 er et MVP-kriterium, men sprintplanen behandler det som valgfritt; C-5 ligger i bufferen uten tid til retting,
4. utdaterte henvisninger (UX `draft` 13.11 mot `final` 22.11, «16 farger») og godkjent UX-ordlyd merket [FORELØPIG],
5. faglærerens PRD-tilbakemelding (12.11) er ikke synlig fulgt opp.

**Bevis:** Funnene K1–K3, V1–V12 og M1–M5 i analysen, med fil- og linjereferanser (KI-logg `docs/ki-logg/2026-11-30-kvalitetsanalyse-og-korrigering.md`).

## 2. Konsekvensanalyse

### Epics

| Epic | Påvirkning |
|---|---|
| 1 | Presiseringer i 1.2 (tegntelling, garanti for `STORE_WRITE_FAILED`), 1.5 (datotolkning, ukjent utfall, komponenttester), 1.6 (teller, komponenttester). Ingen ny scope. |
| 2 | 2.1 avhenger av 1.3 for start og 1.5 for ferdigstilling. 2.4 bygges mot en avtalt `åpneAktivitet`-funksjon. 2.5 og 2.6 får ukjent utfall. |
| 3 | 3.3 deles i 3.3a (server) og 3.3b (klient); 3.7 deles i 3.7a (server) og 3.7b (klient). 3.1 presiserer testdokumentene. 3.5 → 1.6, 3.8 → 3.6, 3.9 → 3.7b. |
| 4 | Avhengigheter til 3.3/3.7 rettes til de nye storyene. Samordnet melding for `MODEL_NOT_CONFIGURED`. 4.4 rapporterer *manglende* ansvarsområde eget. |

Ingen epic blir overflødig, og ingen ny epic trengs. Rekkefølgen mellom epicene er uendret. Antall stories øker fra 26 til 28.

### Artefakter

- **PRD:** ingen kravendring. Avgrenset presisering: begrunnelse for obligatorisk ansvarsområde (§3) og UJ-1 steg 1 «.docx» → «.docx eller tekstbasert PDF». MVP er uendret.
- **Arkitektur:** ingen ny AD, ingen ny feilkode, ingen idempotensnøkkel. Presiseringer i AD-3 (`STORE_WRITE_FAILED`), AD-7 (visningsformat for datoer), AD-10 (før statussvaret), AD-12/Tekstnormalisering (`tellTegn`), Feilkoder (nøkkelfeil) og Deferred (tapt svar, eier av testplanen).
- **UX:** «Videreført etter Finalize» oppdateres med status. Ny tilstand «ukjent utfall» i F4, F5 og F8 med [FORELØPIG] mikrotekst som Sebastian må godkjenne.
- **Andre:** sprintplan, `sprint-status.yaml`, ny testplan (`docs/testplan/testplan.md`), memlogger.

### Teknisk påvirkning

- **Story 1.2 (pågår, Elias):** `tellTegn` på `feat/1-2-planstore-og-lagring` teller før NFC. Med den nye regelen skal den telle kodepunkter i `rensTekst(t)`. En linje i `shared/tekst.ts` og tilhørende tester. Lagringen tilfredsstiller allerede garantien for `STORE_WRITE_FAILED` (ingen kopi i minnet, `StoreWriteError` bare når skriving eller rename feiler). Elias informeres; koden endres ikke av denne revisjonen.
- **Story 1.1 (ferdig):** ikke berørt.

## 3. Anbefalt tilnærming

**Valgt: Alternativ 1 – direkte justering** av eksisterende stories, med formell oppdeling av 3.3 og 3.7.

| Alternativ | Vurdering |
|---|---|
| 1 Direkte justering | Levedyktig. Lav til middels innsats, lav risiko. Ingen scope- eller tidslinjeendring utover omfordeling. |
| 2 Tilbakerulling | Ikke levedyktig og ikke nødvendig: Story 1.1 er uberørt. |
| 3 MVP-gjennomgang | Ikke nødvendig: ingen krav endres eller kuttes. Prioriteringen ved tidsnød (B7) kutter ikke vedtatte krav. |

**Begrunnelse:** Problemene er presiseringer, avhengigheter og testplanlegging. De kan løses i backloggen uten å endre krav, arkitekturbeslutninger eller epic-struktur. Oppdelingen av 3.3 og 3.7 gir selvstendig testbare stories med egen story-syklus og code review, i stedet for to forfattere på samme story eller uferdige delleveranser.

**Innsats:** middels (dokumentendringer i dag). **Risiko:** lav. **Tidslinje:** uendret levering ca. 15.12; sprintplanen er en målplan til A1 og A2 er avklart.

## 4. Detaljerte endringsforslag

### 4.1 Stories (`epics.md`)

**Story 1.2 – tegntelling og lagringsgaranti (V10, B4)**

OLD: «`tellTegn()` teller kodepunkter etter at CRLF er gjort om til `\n`: …»
NEW: «`tellTegn(t)` teller kodepunkter i `rensTekst(t)` (NFC og CR/CRLF → `\n`), slik at telleren, `valider()` og lagringen bruker samme telling: … «e» + U+0301 teller 1, og en enkeltstående CR teller 1» og «`rensTekst()` … trimmer ikke og slår ikke sammen mellomrom».
NEW (skrivefeil-kriteriet): «`STORE_WRITE_FAILED` gis bare når planfilen er uendret; en feil etter vellykket rename meldes ikke som `STORE_WRITE_FAILED`, og en eventuell kopi av planen i minnet oppdateres først etter vellykket rename.»
Begrunnelse: én felles regel (V10); klienten må kunne stole på at bekreftede lagringsfeil betyr «ikke lagret» (B4).

**Story 1.5 – datotolkning, ukjent utfall og komponenttester (K1, B4, V5, V3)**

OLD (teknisk notat): «Tekst som ikke kan tolkes som dd.mm.åååå, sendes uendret slik at `valider()` på serveren gir *ugyldig*.»
NEW: nytt kriterium og notat: `valider()` får valget `datoformat: 'visning'`; da tolkes datoene med `tolkVisningsdato()` i `shared/dato.ts`, som bare godtar dd.mm.åååå som ekte kalenderdato. `2026-03-14`, `1.3.2026`, `24.3.2026` og `30.02.2026` gir *ugyldig*, tomt felt *manglende*, og ingenting sendes. Serveren bruker alltid ÅÅÅÅ-MM-DD.
OLD (kriterium): «Given at serveren svarer `STORE_WRITE_FAILED` eller `STORE_CORRUPT`, eller ikke svarer …»
NEW: to kriterier: bekreftet lagringsfeil (`STORE_WRITE_FAILED`, `STORE_CORRUPT`, 413) med dagens melding, og ukjent utfall (intet eller uleselig svar, `INTERNAL_ERROR`, uventet status) med egen tilstand: ingen automatisk gjentakelse, verdiene beholdes, «Lagre» sperret med årsak til planen er hentet på nytt, sammenligning mot planen før kallet gir *lagret* / *ikke funnet* / *uavklart*.
NEW (krav og notater): AR-23; komponenttester av modal, fokus, meldingsstripe, datotolkning og ukjent utfall; feltkomponentene tar imot startverdier (brukes av 2.5 og 3.5); mekanismen for lagringsutfall lages som felles klientmodul og gjenbrukes i 2.5, 2.6 og 3.7b.

**Story 1.6 – teller og komponenttester (M2, V5)**

OLD: telleren viser «0 tegn» / «120 tegn over grensen»; «om telleren også skal vise grensen (5 000), er ikke avgjort i UX».
NEW: «0 tegn · maks 5 000 tegn» og «120 tegn over grensen · maks 5 000 tegn» (godkjent av Sebastian 2026-11-22). Notatet om komponenttester flyttes fra Epic 2-innledningen inn i 1.6, og «kontrolleres manuelt» begrenses til synlig fokus.

**Story 2.1 – avhengigheter (V2)**

OLD: «Avhenger av: Story 1.3, Story 1.4, Story 1.5, Story 1.6»
NEW: «Avhenger av: Story 1.3 (oppstart). Story 1.5 må være merget før storyen ferdigstilles (kriteriene om «Ny aktivitet» fra F2, datovelgeren og retur/lenke).» 1.4 og 1.6 trengs ikke: tastaturmodellen kommer fra 1.3, og 2.1 legger bare til Enter/Space og klikk.

**Story 2.4 – avtalt grensesnitt (B1)**

NEW: «Kan startes mot en avtalt funksjon `åpneAktivitet(id, utløser)` i App-tilstanden; ferdigstilles når 2.2 og 2.3 er merget.» Avhengighetene er uendret.

**Story 2.5 og 2.6 – ukjent utfall (B4)**

2.5: «nettverksfeil» flyttes fra listen over bekreftede feil til kriteriet for ukjent utfall (redigering er idempotent; sammenligning på verdiene). 2.6: ukjent utfall ved sletting (sammenligning på `id`); `NOT_FOUND` ved sletting gir «Aktiviteten finnes ikke lenger i planen.», fjerner den lokalt og lukker modalen, i stedet for «ikke slettet». AR-23 i kravlistene.

**Story 3.1 – testdokumenter og demo-merke (K2, M2, M3)**

OLD: «det finnes 3–4 fiktive testdokumenter … og minst én skannet PDF»
NEW: «det finnes 3–4 SM-3-dokumenter med aktiviteter (minst én .docx og én tekstbasert PDF), og i tillegg minst én skannet PDF og minst ett dokument uten aktiviteter». Dekningsmatrise for demo-kanttilfellene i `testdata/README.md`. Dokumentene lages av Lars (eier av testplanen); minimum for oppstart står i sprintplanen. Demo-merket er godkjent ordlyd (ikke [FORELØPIG]). Nytt kriterium: før `GET /api/status` har svart, vises F1 uten merke og uten egen lastetilstand.

**Story 3.3 → 3.3a og 3.3b (K3, B1, B2, B3)**

- **3.3a Analyse-API med tydelige avvisninger** (server): pipeline, `ANALYSIS_BUSY`, minne/logg, demo-svar, `MODEL_NOT_CONFIGURED` i vanlig modus, NFR-2. Avhenger av 1.2, 3.1, 3.2.
- **3.3b Laste opp dokument og se analysen i F6** (klient): F6-modalen, filvalg, fremdrift, meldinger per kode, F7 åpnes, fokus. Avhenger av 1.5, 2.1, 3.3a.
- Meldingen for `MODEL_NOT_CONFIGURED` samordnes med 4.1 (én tekst i `shared/feilkoder.ts`, nevner modell og API-nøkkel, viser til README og demo-modus [FORELØPIG]). Setningen om demo-modus er godkjent ordlyd.

**Story 3.5 (V3):** «Avhenger av: Story 1.6, Story 2.5, Story 3.4» → «Story 1.6, Story 3.4».

**Story 3.7 → 3.7a og 3.7b (K3, B1, B4)**

- **3.7a Atomisk fullføring på serveren:** `POST /api/review/commit`, ukjente felt, `VALIDATION_FAILED` med indeks, én kø-operasjon og én skriving, simulert feil, sju felt, garantien for `STORE_WRITE_FAILED`. Avhenger av 1.2.
- **3.7b Oppsummering og fullføring i klienten:** F8, sperret «Gå til oppsummering», kallet, bekreftede feil og ukjent utfall (sammenligning som multisett), kalenderårregelen, 0 godkjente. Avhenger av 1.3, 3.6, 3.7a.

**Story 3.8 (V4):** «Avhenger av: Story 3.7» → «Story 3.6».
**Story 3.9 (V4, B5):** «Avhenger av: Story 3.8» → «Story 3.7b»; C-5 dokumenteres separat fra en eventuell SM-1-økt.
**Story 3.10:** sjekklisten kan skrives før 3.8 er merget; gjennomføringen krever 3.8.
**Story 4.1–4.4:** avhengigheter til 3.3/3.7 rettes (4.1 → 3.3a; 4.2 → 3.3a, 3.3b; 4.3 → 3.3a, 3.3b, 3.7b; 4.4 → 3.3a). 4.1: manglende eller avvist nøkkel gir `ANALYSIS_FAILED` med den generelle meldingen, som endelig UX tillater (B3). 4.4: fasiten lages av Lars i avtalt format; `--runs` fra testplanen; rapporten viser andelen forslag med *manglende* ansvarsområde (B6).

**Felles i `epics.md`:** frontmatter og UX-henvisninger til `final` 2026-11-22; UX-DR1 21 farger; SM-avsnittet med eier av testplanen og SM-1 som MVP-kriterium; teststrategien med komponenttester for 3.3b–3.8 og skillet mellom automatisk og manuelt verifiserte kriterier (G4); story-oversikt, FR-dekningskart og åpne punkter oppdatert; ny rad i Final Validation.

### 4.2 Sprintplan og sprintstatus

- `sprint-plan.md` skrives om etter B1, B5 og B7: målplan med forbehold om A1/A2, Lars' prioriteringsrekkefølge, Lars' eierskap til 3.7a som opsjon (3.7a selv er nødvendig og forutsetning for 3.7b), kontrollpunkter 4.12 og 9.12, review-regel 7.–12.12, minimum av testdokumenter, C-5 12.–13.12, SM-1 og SM-4 som planlagte aktiviteter, prioritering i tre nivåer.
- `sprint-status.yaml` genereres på nytt med `sprint_plan.py`: `3-3a`, `3-3b`, `3-7a`, `3-7b` inn, `3-3` og `3-7` (begge `backlog`) ut.

### 4.3 PRD (B6)

- §3 Glossary › Ansvarsområde: «Obligatorisk fordi UJ-3 skal kunne svare på hvem som har ansvaret. Prisen er at brukeren må fylle inn feltet når dokumentet ikke oppgir en ansvarlig. Andelen forslag med *manglende* ansvarsområde rapporteres i SM-3.»
- UJ-1 steg 1: «.docx-format» → «.docx eller tekstbasert PDF» (samsvar med FR-15).
- PRD-memloggen får oppfølgingen av hvert punkt i tilbakemeldingen, også begrunnelsen for punktene som ikke følges (4.5 forkorting, A-listen, OQ-1).

### 4.4 Arkitektur

Presiseringer (ingen ny AD): AD-3 (`STORE_WRITE_FAILED` bare når filen er uendret), AD-5/AD-7 (`valider()` med visningsformat og `tolkVisningsdato`), AD-10 (F1 uten merke før statussvaret), AD-12 og Tekstnormalisering (`tellTegn` = kodepunkter i `rensTekst`), Feilkoder (nøkkelfeil gir `ANALYSIS_FAILED`; én melding per kode), Deferred (tapt svar og eier av testplanen). Memloggen får én oppføring.

### 4.5 UX (eier: Sebastian)

- «Videreført etter Finalize»: nøkkelfeil (ikke implementert i v1, generell melding), tegntelling (avklart), demo-merke før statussvaret (avklart), skadet planfil ved oppstart (AD-3 vedtatt; F1 viser serverens melding, Story 1.3).
- State Patterns: ny tilstand «Ukjent utfall ved lagring» i F4, F5 og F8 med [FORELØPIG] mikrotekst. Godkjennes av Sebastian.

## 5. Overlevering

**Omfang: Moderat** (omorganisering av backloggen og presiseringer; ingen ny plan, ingen scopeendring).

| Rolle | Ansvar |
|---|---|
| Lars (planleggingsrevisjonen) | Gjennomfører endringene over, testplan v1, fornyet Implementation Readiness, logger og PR |
| Elias | Tilpasser `tellTegn` i Story 1.2 til den nye regelen; eier 3.3a; presiseringene i arkitekturen er ført inn for ham |
| Sebastian | Godkjenner [FORELØPIG] mikrotekst for ukjent utfall og `MODEL_NOT_CONFIGURED`; eier 3.3b og 3.7b |
| Gruppen | Informeres av Lars; A1 og A2 avklares |

**Suksesskriterier:** alle endringer over er ført inn; dekningskontrollen viser alle FR/NFR/C/AR/UX-DR fortsatt sporet; `sprint-status.yaml` validerer; ingen story har avhengighet til en senere story; fornyet Implementation Readiness gir PASS eller CONCERNS med dokumenterte forbehold.
