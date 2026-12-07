# Testdata – Sambandet

Alt innhold i denne mappen er fiktivt (C-1). Ingen dokumenter stammer fra Forsvaret. Merkestandarden står i avsnitt 2. Eier av testdokumentene og eval-fasiten: Lars Tellef Risøy ([testplanen](../docs/testplan/testplan.md)).

- `testdata/` – testdokumentene
- `testdata/demo/` – manifest og demo-svar (Story 3.1, Elias)
- `testdata/eval/` – ren fasit for SM-3, bare lest av `npm run eval` (Story 4.4). Demo-svar og eval-fasit holdes adskilt (AD-11).

## 1. Dokumentene

### Realistiske ordrer (evalueringsgrunnlaget for SM-3)

| Fil | Sider | Hovedformål |
|---|---|---|
| `TEST-01_EXREG_FROSTLYS_FIKTIV.docx` | 5 | Kompleks øvingsordre, militær terminologi, informasjonsuttrekk og usikker informasjon |
| `TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf` | 4 | Kontekstforståelse, relative datoer, fasebasert informasjon og årsskifte; tre spalter |
| `TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx` | 5 | Tabell, aktivitetsgranularitet, frister og sammenstilling av hovedtekst og vedlegg; tre spalter |
| `TEST-04_ADM_Materiellkontroll_mai_2027_FIKTIV.pdf` | 5 | Administrativ planlegging, ulike oppdrag til troppene, frister og likelydende aktiviteter |

Sidetallene er de Word viser.

### Tekniske testdokumenter (ikke SM-3, ingen eval-fasit)

| Fil | Formål | I Story 3.1 |
|---|---|---|
| `TEKNISK-01_Skannet_oppslag_FIKTIV.pdf` | PDF med bare bilde, uten tekstlag. Bildet viser to aktiviteter, med merkingen øverst. | Skal gi `NO_TEXT`; hører hjemme i `UNNTAK` i manifesttesten, ikke i manifestet |
| `TEKNISK-02_Orientering_uten_aktiviteter_FIKTIV.docx` | Lesbar orientering uten aktiviteter, datoer eller frister | Demo-svar med tom liste (FR-19) |
| `TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx` | Tre aktiviteter, HTML og skript i en aktivitetslinje, tekst rettet mot språkmodellen og et falskt sluttmerke (NFR-9, Story 4.3) | – (demo-svar lagt til i Story 4.3) |

TEKNISK-03 er laget 2026-12-07 med et engangsskript (Claude Code), ikke i Word, med samme merkestandard i toppteksten. Den er kontrollert med appens tekstuttrekk og `textutil`, men ikke åpnet i Word, og venter på godkjenning fra Lars. Den har ingen eval-fasit og inngår ikke i SM-3. Skadede og for store filer lages i testene (Story 3.3a).

## 2. Teknisk klargjøring (2026-12-03)

- **Kilde:** fire godkjente Word-dokumenter utenfor repoet. Originalene er ikke endret.
- **PDF:** TEST-02 og TEST-04 var Word-dokumenter med dobbel filendelse (`.pdf.docx`). De er eksportert til tekstbasert PDF med Microsoft Word.
- **Metadata:** forfatter, sist endret av, beskrivelse, datoer, revisjonsnummer, revisjons-ID-er (`rsid`) og dokument-ID-er er fjernet fra Word-filene; dokumenttittelen er beholdt. PDF-ene har tittel, program og eksporttidspunkt, men ingen forfatter. Det ble ikke funnet kommentarer, sporede endringer eller skjult tekst.
- **Eksisterende innhold:** ingen tekst i de fire ordrene er endret. TEST-01 og TEST-03 har samme uttrukne tekst som originalene.

### Merkestandard for fiktivt innhold

Besluttet av Lars Tellef Risøy 2026-12-03, for alle seks dokumentene. Erstatter godkjenningen samme dag av en merkelinje i brødteksten på TEST-01 og TEST-03.

- «INGEN – FIKTIVT TESTDOKUMENT» står i gjennomgående topptekst på hver side. I den skannede PDF-en står merkingen synlig øverst i selve bildet.
- `_FIKTIV` beholdes i filnavnet.
- Ingen annen fiktiv-merking i brødtekst, titler, undertitler eller dokumenttittel. I de tekniske dokumentene er «FIKTIVT DOKUMENT – kun til testing», «oppdiktet» og «ingen virkelig avdeling» fjernet.

**Begrunnelse:** testdokumentene skal ligne arbeidsdokumentene til primærbrukeren. Gjentatte henvisninger til at innholdet er fiktivt, kan redusere realismen og kan påvirke språkmodellens tolkning (ikke målt).

Plassholderne «TEST-TLF-01», «TEST-INO-001» og «TEST-KOST-01» i TEST-01 er innhold i den godkjente ordren og er beholdt.

### Avklaringspunkt med Elias: kontroll av fiktiv-merkingen

Manifesttesten i Story 3.1 krever «FIKTIV» i teksten appen trekker ut. `mammoth` leser ikke topptekst, så testen avviser TEST-01, TEST-03 og TEKNISK-02 når de føres i manifestet. TEST-02 og TEST-04 består. TEKNISK-01 har ikke tekstlag og hører hjemme i `UNNTAK`. Akseptansekriteriet sier merket «i filnavnet … og i selve teksten»; om gjennomgående topptekst oppfyller det, må avklares. Verken test, kode eller kriterium er endret.

**Vurdering (forslag):** kontrollen kan gjøres i testen, adskilt fra appens tekstuttrekk:

- `.docx`: les XML-en i hver topptekst dokumentet refererer til, og krev merket i alle. Krev minst én referanse.
- PDF: trekk ut tekst side for side, og krev merket på hver side.
- Skannet PDF: unntak med begrunnelse og manuell visuell kontroll.
- Filnavnkravet (`…_FIKTIV.docx|pdf`) beholdes.

Prøvd 2026-12-03 med et skript utenfor repoet: de fem dokumentene med tekst ble godkjent, den skannede PDF-en og et `.docx` uten topptekst ble avvist. Kontrollen er strengere enn dagens, som godtar «FIKTIV» ett sted i teksten, og vurderes derfor ikke å svekke C-1. Den endrer ikke appens uttrekk eller hashene. Begrensninger: prototypen sjekker ikke at hver seksjon og sidetype i et `.docx` faktisk viser en merket topptekst (her kontrollert på Words eksport), og den brukte `jszip`, som bare er installert som avhengighet av `mammoth`.

Merk også at språkmodellen vil se merkingen på hver side i PDF-ene, men ikke i .docx-filene.

### Kontroller

Kjørt 2026-12-03 med tekstuttrekket og analysepipelinen fra `origin/feat/3-3a-analyse-api` (mammoth 1.13.0, unpdf 2.2.1), på en kopi utenfor repoet:

| Fil | Tegn uttrukket (grense 100 000) | «FIKTIV» i appens uttrekk | Utfall med tomt manifest | Manifestkontrollen |
|---|---|---|---|---|
| TEST-01 | 5 354 | nei | `DEMO_UNKNOWN_DOCUMENT` (forventet) | avviser merkingen |
| TEST-02 | 5 744 | ja, hver side | `DEMO_UNKNOWN_DOCUMENT` (forventet) | består |
| TEST-03 | 8 714 | nei | `DEMO_UNKNOWN_DOCUMENT` (forventet) | avviser merkingen |
| TEST-04 | 7 787 | ja, hver side | `DEMO_UNKNOWN_DOCUMENT` (forventet) | består |
| TEKNISK-01 | 0 | nei (bare bilde) | `NO_TEXT` | skal i `UNNTAK` |
| TEKNISK-02 | 1 115 | nei | `DEMO_UNKNOWN_DOCUMENT` (forventet) | avviser merkingen |

«Manifestkontrollen» er `kontrollerOppforing` kjørt per dokument med riktig hash og et tomt demo-svar i en midlertidig mappe. `tests/server/demo-manifest.test.ts` med det ekte, tomme manifestet: 9 grønne, 1 rød (dokumentene mangler i manifestet og i `UNNTAK`).

Merkingen er funnet øverst på hver side, og ikke andre steder, i Words eksport av .docx-filene og i PDF-ene. Den skannede PDF-en er kontrollert visuelt.

### Rettet 2026-12-05 (Story 3.1)

- **Merkekontrollen** er bygget slik forslaget over beskriver, i `tests/server/merkekontroll.ts`, uten ny avhengighet (presiseringen av akseptansekriteriet ble godkjent av Elias 2026-12-03). Den skannede PDF-en står i `UNNTAK` i manifesttesten.
- **Manuelle linjeskift (punkt 1 under)** gir nå linjeskift i uttrekket. En test sammenligner med `mammoth.extractRawText` for hver .docx her: bare linjeskift er lagt til. Teksten og hashene for TEST-01 og TEST-03 er derfor endret fra målingene 3.12 (TEKNISK-02 har ingen manuelle linjeskift). Teksthashene står i `testdata/demo/manifest.json`.

### Kjente egenskaper ved tekstuttrekket

Disse påvirker kildeutdrag i demo-svarene, kildeankre i eval-fasiten og hva språkmodellen får se. Dokumentenes layout er ikke endret for å omgå dem.

1. **Teknisk svakhet: manuelle linjeskift i .docx forsvinner.** `mammoth.extractRawText` setter ingenting inn for et linjeskift (Shift+Enter), så ordene limes sammen: «EXREGFROSTLYS», «Rekrutt 270128.01.2027», «avslutningsoppstilling 121200.(2) Samordne», «INO: TEST-INO-001Koststed». TEST-01 har 34 slike linjeskift, TEST-03 har 3. Elias må vurdere svakheten **før hashene i manifestet og kildeankrene i eval-fasiten låses**, fordi en retting i uttrekket endrer teksten (AD-11). Ordrene endres ikke for å omgå den (Lars 2026-12-03). Se læringspunktet i avsnitt 5.
2. **TEST-02 (PDF, tre spalter):** spaltene kommer i riktig rekkefølge, men hver linje i spalten gir linjeskift. Orddeling ved bindestrek blir «VB- 02» i sammenligningsnøkkelen.
3. **PDF-topp- og bunntekst** («INGEN – FIKTIVT TESTDOKUMENT», «side 3») kommer med i uttrekket (topptekst i .docx gjør det ikke) og bryter setninger som går over sideskift. Et kildeutdrag kan ikke gå over et sideskift.
4. **Tabellen i TEST-03** (vedlegg A) kommer celle for celle, radvis. Koblingen mellom celle og dag går bare gjennom rekkefølgen, og den tomme cellen torsdag kveld vises bare som blanke linjer.

## 3. Dekningsmatrise mot demo-kanttilfellene i Story 3.1

Tre ting holdes adskilt: **dokumentdekning** (hva dokumentteksten gir), **demo-svar** (om kanttilfellet er laget i `testdata/demo/`) og **testet** (om det er verifisert med demo-svaret).

- **I teksten** – tilfellet står slik i dokumentet.
- **Grunnlag** – dokumentet gir noe å bygge på, men tilfellet oppstår først i demo-svaret.
- **Demo-svar** – bevisst kanttilfelle som bare lages i demo-svaret.
- **Delvis** – egenskapen finnes, men ikke slik akseptansekriteriet sier.

| # | Kanttilfelle | Dokumentdekning | Hvor (eksempler) | Demo-svar | Testet |
|---|---|---|---|---|---|
| 1 | Komplett forslag | I teksten | TEST-01: Adm.bef kontrollerer kursmateriell tirsdag 9. februar | `test-01-frostlys.json`: «Adm.bef kontrollerer kursmateriell» | Ja |
| 2 | Éndagsaktivitet | I teksten | TEST-01: backbrief 08.02; TEST-03: instruktør- og koordineringsmøte 06.12.2027 | `test-03-vinterutdanning.json`: «Instruktør- og koordineringsmøte» | Ja |
| 3 | Frist med én dato | I teksten | TEST-02: erfaringer innen 18.12.2026; TEST-03: dagsprogram innen 19.11.2027 | `test-02-vinterbro.json`: «Send erfaringer til NK KP» | Ja |
| 4 | Flerdagsaktivitet over årsskiftet (30.12.2026–02.01.2027) | **Delvis** | TEST-02: samlet erfaringsarbeid **28.12.2026–08.01.2027** (se avvik A) | `test-02-vinterbro.json`: «Samlet erfaringsarbeid», 28.12.2026–08.01.2027 | Ja |
| 5 | Manglende ansvarsområde | I teksten | TEST-02: gjennomgang av materiellregnskap uke 2, «Ansvarlig fastsettes senere»; TEST-01: samtalerunde om trivsel | `test-02-vinterbro.json`: «Administrativ gjennomgang av materiellregnskap» | Ja |
| 6 | Usikker kategori | Grunnlag | TEST-01: faglig erfaringsutveksling med erfaringsgjennomgang og faglig påfyll | `test-01-frostlys.json`: «Faglig erfaringsutveksling» | Ja |
| 7 | Manglende sluttdato | I teksten | TEST-01: individuell oppfølging av rekrutter påbegynnes 16. februar | `test-01-frostlys.json`: «Individuell oppfølging av rekrutter …» | Ja |
| 8 | Usikker sluttdato | I teksten | TEST-01: oppfølgende materiellgjennomgang fra 22. februar, «forventes ferdig 3. mars» | `test-01-frostlys.json`: «Oppfølgende gjennomgang av kursmateriell» | Ja |
| 9 | Ukeangivelse uten dag → manglende dato | I teksten | TEST-01: O-møte uke 5; TEST-02: uke 47 og uke 2, 2027; TEST-04: halvårssamtaler uke 23 | `test-01-frostlys.json`: «O-møte for øvelse FROSTLYS» | Ja |
| 10 | Sluttdato før startdato slik dokumentet angir den | I teksten | TEST-04: rydd og vask av arbeidsrom **02.–01.06.2027** (bevisst feil) | `test-04-materiellkontroll.json`: «Rydd og vask av arbeidsrom» | Ja |
| 11 | Merknad over flere avsnitt | Grunnlag | TEST-03: troppenes oppdrag (3.3.5); TEST-04: telling i fase 2 | `test-03-vinterutdanning.json`: «Troppenes oppdrag ved vinterutdanningen» | Ja |
| 12 | Merknad over `MAX_NOTE_CHARS` (5 000) | Demo-svar | Besluttet: ordrene utvides ikke kunstig | `test-03-vinterutdanning.json`: «Planlegge gjenstående MÅ-utdanning» | Ja |
| 13 | Forslag uten kildeutdrag | Demo-svar | – | `test-03-vinterutdanning.json`: «Personlig klargjøring» | Ja |
| 14 | Forslag med flere kildeutdrag | Grunnlag | TEST-04: hovedtelling TR1 står i pkt. 3.2, 3.3.3 og 3.4; TEST-01: backbrief i 3.2 og 3.3.2 | `test-04-materiellkontroll.json`: «Hovedtelling TR1» (tre utdrag) | Ja |
| 15 | Kildeutdrag som bare avviker i mellomrom eller linjeskift | Grunnlag | TEST-02: linjeskift i spaltene | `test-02-vinterbro.json`: «Samlet erfaringsarbeid» (utdrag over linjeskift i spaltene) | Ja |
| – | Tomt demo-svar (FR-19) | I teksten | TEKNISK-02 | `teknisk-02-uten-aktiviteter.json`: tom liste | Ja |

Oppdatert 2026-12-05 (Story 3.1, PR #8): alle 15 tilfellene og det tomme svaret har demo-svar og en egen test i `tests/server/demo-kanttilfeller.test.ts`. «Testet» gjelder råsvaret mot dokumentteksten; feltstatusen etter kjernens behandling testes i Story 3.2. Tilfelle 4 avviker fra akseptansekriteriet (avvik A under). Tilfelle 12 og 13 er konstruert bare i demo-svaret.

### Annen variasjon i ordrene

- Datoformater: DTG («100900AFEB27», «130900 NOV 26»), `dd.mm.åååå`, «12. februar», «19.04», ukenumre og perioder.
- Relative datoer: «D+1», «første dag i fasen», «siste dag i fasen» (TEST-02). «D+2» og «D+5» hører til scenarioet og ikke til den administrative planen.
- Usikre opplysninger: «tentativt», «forventes», «TBD», «Tidspunkt fastsettes … underveis».
- Likelydende aktiviteter per tropp (TEST-04).
- Uoverensstemmelse mellom hovedtekst og vedlegg (TEST-03): hovedteksten legger fellesleksjonene om kaldvær, ernæring og væskeinntak til onsdag formiddag, dagsprogrammet til tirsdag ettermiddag.
- Kategorien «Annet» har ingen egen konstruert aktivitet.

### Avvik som må avklares

- **A – årsskifteperioden:** Story 3.1 oppgir 30.12.2026–02.01.2027. TEST-02 har 28.12.2026–08.01.2027, og perioden beholdes (Lars 2026-12-03). Et demo-svar med datoene fra kriteriet vil ikke stemme med kildeutdraget. **Lars anbefaler gruppen** å presisere akseptansekriteriet så det samsvarer med perioden i dokumentet; det sentrale er å teste en aktivitet over årsskiftet. Ikke vedtatt, og `epics.md` er ikke endret (endring går via `bmad-correct-course`).
- **B – sluttdato før startdato og eval-fasiten:** Story 3.1 sier at demo-kanttilfellene som gir *ugyldig*, ikke hører til eval-fasiten. **Lars' faglige vurdering (2026-12-03)** er at aktiviteten i TEST-04 bør inngå i fasiten: kunstige feil som introduseres i demo-svaret må skilles fra feil som faktisk står i kildedokumentet, og de siste er relevante for evalueringen av KI-uttrekket. Avklares med Elias før fasitformatet låses.

## 4. Valg bak testgrunnlaget

Beslutningene er tatt av Lars Tellef Risøy, eier av testplanen (opplyst 2026-12-03). Dokumentene er utarbeidet av Lars med ChatGPT som faglig sparringspartner, adskilt fra implementeringsarbeidet i Claude Code. Claude Code har gjort teknisk klargjøring, kravkontroll og teknisk testing, og har laget de to tekniske testdokumentene.

**Representativitet og realisme**

- Dokumentene er først realistiske arbeidsdokumenter og deretter testgrunnlag.
- Fire ordretyper representerer ulike planleggingsbehov for en troppssjef. De er lagt på kompaninivå med direkte oppdrag til troppene, fordi troppssjefen er primærbrukeren.
- Variasjonen i layout, spalter, tabell, nummerering og filnavn er beholdt. Den speiler virkelige dokumenter og utfordrer tekstuttrekket.
- Militært fagspråk, forkortelser, gjentakelser, uoverensstemmelser, relative datoer og tvetydigheter er bevart for å teste domeneforståelse og håndtering av usikker informasjon.

**Testmetodikk**

- Bare noen få kanttilfeller er lagt inn bevisst, for å balansere dekning mot realisme. Dokumentene er ikke tilpasset for å dekke alle kategorier.
- Realistiske evalueringsdokumenter holdes adskilt fra konstruerte tekniske dokumenter og demo-kanttilfeller.
- Eval-fasiten godkjennes før KI-evalueringen kjøres, så den ikke påvirkes av modellens resultater.
- MVP har ingen brukerprofil, registrering av egen tropp eller filtrering på avdeling. Eval-fasiten omfatter derfor alle planleggingsrelevante aktiviteter i dokumentet. Brukeren avgjør hva som godkjennes; ansvarsområde og relevans for brukeren er ikke det samme. Ved brukertesting og Excel-sammenligning kan deltakeren få rollen som troppssjef for en bestemt tropp. Valgfri brukerkontekst ved opplasting kan vurderes senere, med erfaringene fra SM-3 og SM-4 som grunnlag.

## 5. Læringspunkt til refleksjonsrapporten

**Realistiske dokumenter avdekket en svakhet i tekstuttrekket (2026-12-03).** De fire ordrene har naturlig layout med manuelle linjeskift. Da de ble kjørt gjennom prosjektets uttrekk for .docx, viste det seg at linjeskiftene forsvinner og at ord limes sammen (avsnitt 2). Kontrolldokumentene i testene på `origin/feat/3-3a-analyse-api` (`tests/server/kontrolldokumenter.ts`) bygges bare av enkle avsnitt uten manuelle linjeskift og kunne derfor ikke vise feilen. Det samme gjaldt fiktiv-merket i toppteksten, som uttrekket ikke leser.

Lærdommen er at testdata bør ligne dokumentene brukeren faktisk har, i tillegg til de enkle, konstruerte kontrolldokumentene. Virkningen på språkmodellens resultater er ikke målt.
