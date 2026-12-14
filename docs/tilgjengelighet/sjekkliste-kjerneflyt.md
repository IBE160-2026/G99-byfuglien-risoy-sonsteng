# Sjekkliste: tastatur og tilgjengelighet i kjerneflyten (F1–F8)

Manuell sjekkliste for Story 3.10 (NFR-7, NFR-8). Akseptansekriteriene står i [epics.md](../../_bmad-output/planning-artifacts/epics.md), og spinene [EXPERIENCE.md](../../_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/EXPERIENCE.md) og [DESIGN.md](../../_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/DESIGN.md) gjelder ved motstrid. Full WCAG 2.1 AA kreves ikke i v1.

**Status 2026-12-12: gjennomført av Lars 11.12.2026 (avsnitt 1.2–1.6); resultater er ført der kontroll er utført.** Punkter som ikke er prøvd er ført `IG` med begrunnelse (avsnitt 1.7); ingen celle er tom, bortsett fra `–` (kreves ikke) og avsnitt 5.1 sine hjelpekolonner. Tidligere menneskelige kontroller står i avsnitt 1.1.

Story 3.6–3.8 er på `main`. Kontrollene er gjennomført av Lars 11.12.2026; PR #31 er godkjent av Elias og merget (`cab21f2`).

> **Merknad 13.12.2026 (code review av Story 3.11):** Resultatene i denne listen gjelder bygget før Story 3.11. Ordlyden i F4-02, F4-05, F7-05, V-07, K-18, K-19 og P-08 («! Må rettes:», «? Kontroller:») er erstattet av nye feltmeldinger (UX-02), og statusfarger, knappene «Godkjenn»/«Avvis», fremdriftslinjen og den automatiske overgangen til F8 er nye. Ingen av disse er kontrollert her; se `story-3-11-manuell-testprotokoll.md` i `_bmad-output/implementation-artifacts/`. Historiske resultater er ikke endret.
>
> **Merknad 14.12.2026 (code review av Story 3.10):** Nyere bevis etter 3.11 står i `story-3-11-manuell-testprotokoll.md` (A1–A9), SM-2-krysslisten (K1–K5, B6) og `docs/testplan/ux-retest-resultat-2026-12-14.md`. Reviewen fant ingen ført tastaturkontroll i Chrome av F7 og F8 etter 3.11.

## 1. Slik føres resultater

- **Tomt felt betyr ikke kontrollert.**
- Menneskelige kontroller føres `B`/`IB`. Automatiserte kontroller og agentprøver (axe-core, målt klikkmål, Firefox) føres bare med egen kode (`AM`, `AF`) og aldri som `B`; metodeendringen er godkjent av Lars 11.12 (se 1.4). Kontrastforholdene i DESIGN.md er beregnet, ikke målt, og kan ikke kopieres inn.
  - `AM` = automatisk måling godkjent av Lars; `AF` = agentprøve (Firefox); `S` = skjermbildekontroll av Lars; `ND` = delvis Narrator-kontroll; `IG` = ikke gjennomført, med begrunnelse (1.7)
- Hver utfylt celle har resultat, dato og skjermoppløsning med skalering. Nettleseren går fram av kolonnen, og versjon, utfører og commit føres i avsnitt 2. Format: `B · 14.12 · 1920×1080 100 %`.
  - `B` = bestått
  - `M` = dekket av en tidligere menneskelig kontroll sammen med kontrollen 11.12, med henvisning i cellen og forbeholdet i 1.5 (definert 14.12; brukt i F5-10)
  - `IB` = ikke bestått, med henvisning til funnloggen (`IB FU-01 · 14.12 · 1920×1080 100 %`)
  - `IG` = ikke gjennomført, alltid med begrunnelse
- `–` er satt i malen og betyr at kontrollen ikke kreves i den kolonnen. Det er ikke et resultat.
- Består bare en del av et punkt, føres `IB`, og funnloggen sier hva som feilet.
- Brukes det flere maskiner, utførere eller commiter, føres en ny kolonne i tabellen i avsnitt 2, og cellen får nummeret (for eksempel `· Ø2`).
- Et resultat notert tidligere (for eksempel i `manuell-kontroll-epic-1.md`, kontrollene for Story 1.3, 1.5 og 1.6) kan henvises til bare hvis koden det gjelder er uendret siden commiten det ble kontrollert på. Cellen får da opprinnelig dato, oppløsning, filnavn, punkt-id og commit. Agentprøver kan ikke gjenbrukes.
- Punkt-id-ene er stabile. Nye punkter får neste ledige nummer, og utgåtte nummer gjenbrukes ikke.
- `[VENTER PÅ ‹story›]` (ikke lenger i bruk etter at 3.3b–3.8 er på `main`) betyr at flaten eller funksjonen ikke fantes på `main` (sist oppdatert 11.12, `main` `33d4b66`, som har 1.4 og 3.3b–3.8). Merket fjernes når storyen er merget. At merket er fjernet, betyr ikke at noe er kontrollert.
- Tekster merket [FORELØPIG] kan ha fått ny ordlyd. Da gjelder story-spesifikasjonen, og kontrollen gjelder at innholdet står i tekst.

### 1.1 Tidligere menneskelige kontroller

Resultatene under er Lars' manuelle kontroller 08.12 av testbygget `0d313b7` (demo-modus). Klientkoden for 2.x er lik den på `main`; forskjellen er Story 1.4. De erstatter ikke radene i avsnitt 4, men kan vises til etter regelen over når koden for punktet er uendret.

| Kontroll | Nettleser | Resultat | Gjelder |
|---|---|---|---|
| K1: månedsnavigasjonen ved 1366, 1440 og 1920 px | Edge | Bestått | F2-13 (bare navigasjonen) |
| K2–K4: sletting og fokus | Edge | Bestått | F5-01, F5-09 |
| K5: lagret-melding og museklikk på «Lukk» | Edge | Bestått | F3 |
| K6: fokusring på månedsoverskriften etter sletting med tastatur | Chrome | Bestått | F5-09 |

### 1.2 Manuelle kontroller 10.12 (Sebastian, #58-bygget `e2ae060`)

Kilde: `docs/testplan/manuell-kontrollrunde-2026-12-10.md` (på `main` med PR #58). Kolonnen «Gjelder» er en omtrentlig kobling og må bekreftes når punktene i avsnitt 4 føres. Koden i `client/`, `shared/` og `server/` er uendret mellom `e2ae060` og `main` + #58-head `184691b` (ingen diff 10.12), så resultatene gjelder fortsatt. De er Sebastians egne observasjoner; Lars har bekreftet at M1–M6 står. De erstatter ikke radene i avsnitt 4 før de er ført dit av den som kontrollerte.

| Kontroll | Nettleser | Resultat | Gjelder |
|---|---|---|---|
| M1: hjul mot gjennomgangsindikator, tabulatorrekkefølge, 1366 og 1920 px | Edge og Chrome | Bestått | F1-08, F7 (til dels) |
| M2: «Last opp dokument» utilgjengelig under gjennomgang, årsak som tekst | Edge og Chrome | Bestått | F7 |
| M3: Narrator, indikator og årsak ved «Last opp dokument» | Edge, Narrator | Bestått | F1-10, F7 |
| M4: skjema i midtsone, fokusring, fokus på «Aktivt forslag» | Edge og Chrome | Bestått | F7 |
| M5: Narrator, «Forslag N er godkjent.», årsaker ved sperret «Godkjenn» | Edge, Narrator | Bestått | F7 |
| M6: datotekst | Edge og Chrome | Bestått | F7 |
| M7: Narrator, forkastdialog, F8, «Fullfør og lagre» | Edge, Narrator | **Delvis** (Sebastian): alt bestått unntatt at «Lagrer …» ikke ble annonsert ved normal hastighet. A1 verifisert av Lars 11.12 med 3G-profil og Narrator: lagringen ble annonsert («6 aktiviteter lagret»); lukket uten kodeendring, årsaken ikke endelig bevist. M7 godkjent av Lars med den begrensningen (se `manuell-kontrollrunde-2026-12-10.md`) | F8, F1-10 |

Mangler fortsatt: projektor, kontrast, gråtoner, klikkmål, 125 %-skalering og øvrige punkter i avsnitt 4. Ingenting av dette er markert som bestått.

### 1.3 Kontroll A og B, tastatur og fokus (Lars, 11.12.2026, Edge)

Utført av Lars Tellef Risøy i Edge 158.0.4370.61 på `e6c4614` (ren klone, demo-modus, planfil FIKTIV-20), viewport 1492 × 834 CSS-piksler; fysisk skjermoppløsning og Windows-skalering er ikke bekreftet. Instruksen: hele kjerneflyten uten mus (last opp `TEST-01_EXREG_FROSTLYS_FIKTIV.docx`, gjennomgå, rediger, godkjenn, avvis, oppsummering, fullfør, se resultatet i F1 og F2, ny gjennomgang og forkast), med observasjon av tastaturbetjening, fokusring (også at den ikke vises etter museklikk), tab-rekkefølge og fokusretur. Lars' rapport: samtlige steg gjennomført, ingen funksjonelle avvik; merknad: Tab oppleves tidvis noe tungvint. Ingen kodeendring.

Ført i tabellene (Edge-kolonnen, `vp` = viewport, skalering ikke bekreftet): V-16, F1-08, F2-08, F6-02, F6-08, F7-02, F7-08, F8-01, F8-02, F8-08 og F8-09. **Ikke ført** fordi radene har deler instruksen ikke dekket: F1-01, F1-02, F1-09, F2-01, F2-02, F2-09 (hjulets piltaster, dagsoversikten med «+N flere», opprettelse fra F1/F2), F6-01 og F6-09 («Prøv igjen», åpning fra F2), F7-01 og F7-09 («Skjul», «Vis alle forslag», omgjøring, feiloppsummeringens lenker) og F3–F5. Chrome ble ikke kontrollert. Rad-spesifikke deler som ikke er prøvd, kontrolleres i kontroll B/C eller føres som `IG`.

**Kontroll B (Lars, 11.12.2026, samme miljø):** tastatur og fokus på F1–F5 uten mus (hjul med piltaster, Home og End; månedsvisning og dagsoversikt; aktivitetsdetaljer; skjema med datovelger, feiloppsummering og «Avbryt»-bekreftelse; sletting; til slutt museklikk for å se at ringen ikke vises). Lars' rapport: bestått på samtlige steg, ingen avvik ved fokusring, tab-rekkefølge, fokusretur eller modalbetjening; Home og End virker i årshjulet (januar/desember) og har vanlig nettleseratferd utenfor. Ført: punkt 01, 02, 08 og 09 for F1–F5 (Edge). **Forbedringspunkt for senere versjon (ikke kravbrudd):** navigasjon mellom aktiviteter i månedsvisningen med Tab oppleves mindre intuitiv enn piltaster; dagens løsning samsvarer med tastaturmodellen i EXPERIENCE.md.

### 1.4 Automatiserte kontroller og skjermbildekontroll (11.12.2026)

Metodeendring godkjent av Lars 11.12 (se `agentprover-2026-12-11.md`). Forklaring av koder i Edge- og Chrome-kolonnene: **AM** = punkt 03 (kontrast) og 07 (klikkmål) verifisert automatisk (axe-core WCAG 2.1 A/AA og målt elementhøyde, Edge 158 og Chrome 159, 1920×1080, 125 % og 200 %), resultatet godkjent av Lars som grunnlag, **Forbeholdet om menneskelige stikkprøver (ett punkt per nettleser, DevTools) er ikke utført:** Lars aksepterte 11.12 at supplerende tester utelates, og bekreftet **12.12.2026** at automatiserte kontrast- og klikkmålsmålinger gjelder uten ytterligere DevTools-stikkprøver (se 1.7). **S** = punkt 06 (gråtoner) kontrollert av Lars på skjermbildene i `oversikt.html` (farge og gråtone, Edge og Chrome, tre størrelser): status, kategorier og valg kan skilles uten farge; ingen nye avvik ved 125 % og 200 %. Gjelder F1–F4 og F6–F8; F5 (slettedialogen) og forkastbekreftelsen i F7 («Forkast gjennomgang»; F8-radene) ble målt i en tilleggskjøring samme dag (Edge og Chrome, tre størrelser; 0 axe-brudd, 0 klikkmål under 44 px); F5-03 og F5-07 er ført. **F5-06 (gråtoner) er ikke ført:** venter på Lars' blikk på skjermbildene i `f5-f8-msedge\` og `f5-f8-chrome\`. Kjent og akseptert: `label-content-name-mismatch` på F1-hjulets sektorer og vannrett rulling i F1 ved 200 %.

### 1.5 Narrator, udekkede obligatoriske kriterier (Lars, 11.12.2026, Edge)

Utført av Lars i Edge med Narrator, bare de udekkede kriteriene (F1/F2-10, F3-10, F4-10, F5-10, F6-10, F7-10; se også 1.2 og A1). Lars' rapport: alle punkter fungerer, med to merknader: (1) «Endringene er lagret.» etter redigering ble ikke lest opp; (2) bekreftelser på oppretting og sletting leses opp, men med forsinkelse fordi Narrator først leser overskriften og øvrig innhold øverst på siden. Lagringsfeil og ukjent utfall (F4-13, F4-18, F4-19) er ikke prøvd.

**ND** = delvis: Lars bekrefter at det som ble prøvd fungerte; deler av raden som ikke ble prøvd (lagringsfeil og ukjent utfall i F4-10; «resultat uten aktiviteter og med feil» i F6-10; fullfør og forkast i F1-10; utilgjengelige knapper og feltmeldinger i F7-10) er ikke ført som bestått. F1-11, F2-11, F2-12, F3-12 m.fl. er ikke prøvd.

**Vurdering av merknadene (agentens vurdering, ikke vedtatt):**
- *Lagringsbekreftelsen ikke lest (FU-01):* sannsynlig **avvik fra akseptansekriteriet** i Story 2.5 (epics.md: «annonsert via aria-live»), og F3-10 føres derfor ikke som bestått. Ved forrige manuelle kontroll (H11 del A, PR #27–29) ble meldingen lest, så feilen er enten ustabil eller avhenger av hvordan Narrator står når fokus flyttes til «Rediger». Årsak ikke undersøkt. Komponenttesten bekrefter bare at teksten finnes i DOM, ikke at den annonseres. Rettelse (om nødvendig) krever Lars' godkjenning.
- *Forsinket opplesing av opprettings- og slettebekreftelse (FU-02):* **begrensning i brukervennlighet, ikke kravbrudd.** Meldingen leses, og fokus flyttes ikke til den, slik kravet sier; Narrator leser først det som ligger før i leseflyten. Samme vurdering ble gjort i H11 del A (`manuell-kontroll-pr27-29-2x.md`). Forbedringsforslag for senere versjon.

**Teknisk undersøkelse av FU-01 (11.12, avgrenset, ingen kodeendring):** `AktivitetModal.tsx` har et vedvarende `aria-live="polite"`-område utenfor visningene, slik at området finnes før meldingen kommer; teksten settes i samme render som visningen bytter fra F4 til F3, og `useLayoutEffect` flytter fokus til «Rediger» i samme commit. Fokusregelen følger spesifikasjonen (fokus på «Rediger», ikke på meldingen). Koden er uendret i substans siden 06.12 (`71d78ef`), og samme kode ble lest opp av Narrator i H11 del A 07.12. Testbevis: komponenttestene (`RedigerAktivitet.test.tsx`, `App.test.tsx`) bekrefter at teksten finnes i DOM og at fokus havner på «Rediger», men ingen test kan bevise at Narrator annonserer den. **Ingen konkret kodefeil funnet.** Mest sannsynlig forklaring er Narrators prioritering: fokusflyttingen til «Rediger» i samme øyeblikk som en polite-melding settes inn kan gjøre at meldingen forkastes. Kjent mønster, men ikke bevist her. Mulig minimal rettelse hvis Lars ønsker det: sette meldingen først etter fokusflyttingen (for eksempel i en `useEffect` etter at fokus har landet, i stedet for i samme render). Dette er ikke en bekreftet rettelse og er ikke gjort.

**Tidligere bevis for delvis verifiserte Narrator-rader:** F5-10 dekkes av H11 del A og B (07.12, Edge, Narrator: bekreftelsen, slettemeldingen og feilmeldingen lest) sammen med dagens kontroll; ført, med forbehold om at `Slettebekreftelse.tsx` er rørt av senere merger. F1-10 og F7-10 dekkes delvis av M3 og M5 (Sebastian 10.12) og A1 (Lars 11.12); F4-10 dekkes ikke av tidligere bevis for lagringsfeil og ukjent utfall. Radene F1-10, F2-10, F4-10, F6-10 og F7-10 står derfor fortsatt som ND.

### 1.6 Tastaturgjennomgang i Chrome og avslutning (Lars, 11.12.2026)

Lars gjennomførte tastaturgjennomgang i Chrome (installert versjon 159.0.8154.58) av F1–F8, inkludert fullføring og lagring: bestått uten avvik for tastaturbetjening, fokusring, tabulatorrekkefølge, fokusretur og museklikk (ingen ring etter klikk). Skjermbildene for F5 og forkastbekreftelsen (gråtoner) er godkjent av Lars. Chrome-kolonnen er ført for de samme radene som Edge (`B · 11.12`). Viewport og skalering i Chrome-kjøringen ble ikke registrert; maskinens skjerm er ført i avsnitt 2.

**Ikke gjennomført, med begrunnelse:** rad-spesifikke deler som aldri ble prøvd (F1-01/02/09, F2-01/02/09, F6-01/09, F7-01/09 m.fl. i Edge; se 1.3), Narrator-rader med ND (1.5), lagringsfeil og ukjent utfall (F4-13, F4-18, F4-19, F4-05 for lagringsfeil), de utsatte funnene F2-14, F3-12, F4-12, F1-12, F2-12 og skala-/layoutrader (F1-14, F2-13, F3-11, 125 % med ekte Windows-skalering), projektor (§7) og Firefox/Safari (§8). Lars har akseptert at de utelates (11.12; bekreftet som testavvik 14.12). NFR-8-stikkprøven er avklart: Firefox 11.12 og Safari 12.12, der S-04 ikke er prøvd og er akseptert som begrensning 13.12 (se §8).

### 1.7 Ikke gjennomført, standardbegrunnelse

Rader med `IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7` er ikke kontrollert. Begrunnelse (Lars 11.12.2026): kontrollrunden ble avgrenset til kriteriene i Story 3.10 (F1–F8 med tastatur i Edge og Chrome, kontrast og klikkmål med navngitt verktøy, Narrator for udekkede obligatoriske kriterier, gråtoner, funn rettet eller åpent). Kontroller ut over dette utelates. Radene dekker blant annet etiketter og feilmeldinger i tekst (punkt 04 og 05), flatespesifikke punkter fra 11, UX-punktene [VALIDERES] (avsnitt 5) og kontrasttilstander som axe-kjøringen ikke nådde (K-07, K-08, K-22). Ingen av dem er ført som bestått. **Beslutning 12.12.2026 (Lars):** automatiserte kontrast- og klikkmålsmålinger godtas uten ytterligere DevTools-stikkprøver; forbeholdet i 1.4 er dermed lukket. Dette er en dokumentert begrensning; den gjør ikke raden til et bestått resultat.

**Retting 14.12.2026 (code review av Story 3.10, beslutning B1 av Lars):** Etiketter og feilmeldinger i tekst (punkt 04 og 05) er **ikke** supplerende: AK1 i Story 3.10 nevner dem, og NFR-7 krever manuell kontroll. De er ikke kontrollert separat per flate (`IG`), og det godtas som et dokumentert testavvik, ikke som bestått. Delvis bevis: Lars' K1–K2 (skjema og feilmeldinger), Sebastians B3–B5 (F7 etter 3.11) og automatiske etikettester.

## 2. Gjennomføringsmiljø

| Opplysning | Ø1 |
|---|---|
| Kontrollert av | Lars Tellef Risøy |
| Dato(er) | 11.12.2026 (kontroll A og B i Edge, tastaturgjennomgang i Chrome, Narrator, skjermbildekontroll) |
| Commit (`git rev-parse --short HEAD`) | `e6c4614` (`feat/3-9-sensorens-vei`, ren klone, demo-modus) |
| Node-versjon (`node --version`) | 24.19.0 |
| PC og operativsystem | Windows 11, PowerShell 5.1 (maskinmodell ikke ført av Lars) |
| Skjerm, oppløsning og skalering | Hentet fra maskinen 11.12 (ikke oppgitt av Lars): primærskjerm 3000 × 2000 fysisk, Windows-skalering 200 % (DPI 192, tilsvarer 1500 × 1000 logiske piksler); sekundærskjerm 1920 × 1080. Hvilken skjerm som ble brukt er ikke bekreftet; Edge-viewporten 1492 × 834 stemmer med primærskjermen |
| `innerWidth` × `innerHeight` i maksimert vindu | 1492 × 834 CSS-piksler |
| Edge, versjon (siste) | 158.0.4370.61 (64-bit) |
| Chrome, versjon (siste) | 159.0.8154.58 (installert på maskinen, hentet fra filen; viewport i Chrome-kjøringen er ikke registrert) |
| Kontrastverktøy: kontrastvisningen i DevTools, Edge-versjon og Chrome-versjon | axe-core 4.14.1 (WCAG 2.1 A/AA, regelen `color-contrast`) i Edge 158.0.4370.61 og Chrome 159.0.8154.58; godkjent av Lars som grunnlag, se avsnitt 1.4 |
| TPGi Colour Contrast Analyser, versjon (bare hvis brukt ved tvil) |  |
| Skjermleser: Windows Narrator, Windows-versjon | Windows Narrator, Windows 11 Pro 10.0.26300 (Edge); Narrator-versjon ikke ført |
| Projektor eller storskjerm: modell, oppløsning, rom og lysforhold, avstand | Ikke brukt (se avsnitt 7) |

## 3. Oppsett og framgangsmåte

Kjør fra roten av repoet i PowerShell, alltid mot en kopi av en fiktiv planfil:

```powershell
npm ci
$kopi = Join-Path $env:TEMP 'sambandet-kontroll.json'
Copy-Item docs/testplan/planfiler/FIKTIV-20-aktiviteter-sju-kategorier.json $kopi   #
$env:DATA_FILE = $kopi
npm run demo
```

Åpne http://127.0.0.1:3000 og velg 2026. Uten planfilen kan appen startes med en kopisti som ikke finnes (tom plan). Fjern variabelen etterpå med `Remove-Item Env:DATA_FILE`. Bruk bare testdokumentene i `testdata/` (se `testdata/README.md`); aldri ekte dokumenter.

| Kontroll | Framgangsmåte | Krav til bestått |
|---|---|---|
| Tastatur | Ikke rør musen. Bruk Tab, Shift+Tab, Enter, Space, Esc, piltaster, Home og End. | Alt på flaten kan nås og brukes, uten tastaturfelle utenfor modaler. |
| Fokusring | Følg med på hver Tab. Klikk deretter med mus. | Oransje ring (3 px, hvit avstand) er hel og synlig ved tastaturfokus, og vises ikke etter museklikk. Oransje brukes ikke til noe annet. |
| Kontrast (WCAG 2.1 1.4.3) | DevTools › Inspect › fargeruten ved `color` › «Contrast ratio», i både Edge og Chrome. Ved tvil (for eksempel hvis DevTools ikke viser forholdstall, eller feil bakgrunn) brukes TPGi Colour Contrast Analyser, og det noteres. | Minst 4,5:1. Minst 3:1 for stor tekst (minst 24 px, eller minst 18,66 px fet). Utilgjengelige kontroller er unntatt kravet; ønsket er 4,5:1. Målingene føres i avsnitt 6. |
| Etiketter | Se på hvert felt og hver kontroll. | Synlig etikett over hvert felt; «(obligatorisk)» eller «(valgfritt)» som tekst. Kontroller har forståelig synlig tekst eller tilgjengelig navn. |
| Feil og årsaker | Fremkall feilene og sperrene som punktet nevner. | Årsaken står som tekst ved elementet, aldri bare farge, ikon eller hover. |
| Gråtoner | DevTools › Rendering › «Emulate vision deficiencies» › «Achromatopsia». | Status, kategori og valg forstås på tekst og rammetype alene. |
| Klikkmål | DevTools › Inspect og les høyde (og bredde for små knapper) på hver kontrolltype. | Minst 44 px. |
| Annonsering | Windows Narrator (Win+Ctrl+Enter) i Edge. | Teksten leses uten at fokus flyttes dit. |

**Lagringsfeil og ukjent utfall:** stopp serveren før handlingen for ukjent utfall. For bekreftet lagringsfeil kan planfilen gjøres skrivebeskyttet (`Set-ItemProperty $env:DATA_FILE IsReadOnly $true`, opphev etterpå; oppskriften er ikke prøvd).

## 4. Kontroller per flate

Punkt 01–10 er de samme på hver flate: 01 tastatur, 02 fokusring, 03 kontrast, 04 etiketter, 05 feil og årsaker i tekst, 06 gråtoner, 07 klikkmål, 08 tabulatorrekkefølge, 09 fokusretur, 10 annonsering. Fra 11 kommer punkter som bare gjelder flaten. Grunnlaget for 08–10 er EXPERIENCE.md › Accessibility Floor.

### F1 Årsvisning

| ID | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| F1-01 | Bruk kalenderårvelger, hjul, «Ny aktivitet», «Last opp dokument» og «Gå til gjennomgangen» med bare tastatur. I hjulet: piltaster, Home, End, Enter og Space | Alt virker; piltastene flytter bare fokus; Home gir januar og End desember; Enter og Space åpner måneden | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F1-02 | Tab gjennom flaten, piltaster rundt hele hjulet; klikk deretter en måned og en knapp med mus | Hel ring rundt alle tolv sektorer og øvrige kontroller; siden ruller ikke av piltastene; ingen ring etter museklikk | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F1-03 | Mål parene for F1 i avsnitt 6 | Alle oppfyller kravet | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F1-04 | Se på årvelger, hjul, tegnforklaring og forklaringen av månedstallene | Året og månedene er navngitt i tekst; tegnforklaringen har overskrift og alle ni koder med fulle navn; ◀/▶ har tilgjengelige navn med året de går til | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F1-05 | Vis et tomt år; uleselig planfil (skriv `ikke json` i kopien, start på nytt); stoppet server og last på nytt; under aktiv gjennomgang | Forståelig norsk melding i tekst, aldri et hjul med nuller ved feil; årsaken til sperret «Last opp dokument» står synlig | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F1-06 | Gråtoner: velg et år, kom tilbake fra en måned | Valgt år, «Valgt: ‹måned år›», kategorikoder og antall forstås | S · 11.12 · skjermbilder, Lars | S · 11.12 · skjermbilder, Lars |
| F1-07 | Mål årvelger, knapper, sektorer, tekstlenken «Gå til …» og «Lukk» i meldingsstripen | Minst 44 px | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F1-08 | Tab fra adressefeltet | Toppfelt (kalenderår, «Ny aktivitet», «Last opp dokument») → gjennomgangsindikator → hovedinnhold; hjulet er ett tabulatorstopp | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F1-09 | Opprett en aktivitet og lukk skjemaet; lukk F6; kom tilbake fra en måned | Fokus på «Ny aktivitet» eller tilsvarende varig element; på «Last opp dokument» etter F6; tabulatorstoppet i hjulet er sist besøkte måned | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F1-10 | Narrator: lagre en aktivitet; se indikatoren etter et valg i gjennomgangen; fullfør og forkast | Meldingsstripen og indikatorteksten leses; fokus flyttes ikke til meldingen | ND · 11.12 · Narrator, Edge | – |
| F1-11 | Narrator: piltaster i hjulet; velg et tomt år | Hver måned leses med navn, år, antall og hele fordelingen; meldingen om tomt år leses | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F1-12 | Narrator: er det forståelig hvor kategorikodene forklares? (reviewfunn fra Story 1.4, ikke rettet) | Vurdering noteres | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F1-13 | Klikk en måned med mus, kom tilbake, bruk Tab og Shift+Tab (review PR #13) | Klikket flytter tabulatorstoppet uten synlig ring; vurder om det er akseptabelt | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F1-14 | 1920 × 1080 ved 100 % og 125 % skalering, også med meldingsstripen vist | Tolv sektorer, januar øverst, ingen overlapp; rulling vurderes (foreløpig akseptert) | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |

### F2 Månedsvisning og dagsoversikt

| ID | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| F2-01 | F1 → Enter på desember 2026 → ▶ → januar 2027; «+N flere» → rader → «Lukk»; Esc; «Til årsvisning» | Alt virker med tastatur; Esc lukker dagsoversikten | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F2-02 | Tab gjennom navigasjon, sidetittel, aktivitetsblokker, «+N flere» og dagsoversikt; klikk deretter med mus | Hel ring, ikke avkuttet i cellene; ingen ring etter museklikk | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F2-03 | Mål parene for F2 i avsnitt 6 | Alle oppfyller kravet | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F2-04 | Se på navigasjon, kolonne- og radoverskrifter og dagsoversikten | «Uke», Man–Søn og ukenumre i tekst; ◀/▶ navngir måneden de går til; overskrift med dato og antall | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F2-05 | Vis en tom måned; under aktiv gjennomgang | Tydelig tekst om at ingen aktiviteter er lagt inn; synlig årsak ved sperret «Last opp dokument» | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F2-06 | Gråtoner | Kategorikode i hver blokk og rad; fortsettelse («forts. →», «← forts.») og dager utenfor måneden kan skilles | S · 11.12 · skjermbilder, Lars | S · 11.12 · skjermbilder, Lars |
| F2-07 | Mål navigasjonsknapper, aktivitetsblokker, «+N flere», rader og «Lukk» | Minst 44 px | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F2-08 | Tab fra toppfeltet | Toppfelt og månedsnavigasjon → gjennomgangsindikator → blokker og «+N flere» i datorekkefølge (ukerad for ukerad, mandag–søndag) | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F2-09 | Åpne og lukk dagsoversikten med Esc og «Lukk»; bytt måned; opprett en aktivitet fra F2; lukk F6 | Fokus til «+N flere» som åpnet listen; til sidetittelen etter bytte; til «Ny aktivitet» etter oppretting; til «Last opp dokument» etter F6 | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F2-10 | Narrator: lagre en aktivitet utenfor vist måned; indikatoren | Meldingsstripen og indikatorteksten leses | ND · 11.12 · Narrator, Edge | – |
| F2-11 | Narrator: sidetittel, navigasjon, rutenett, blokker, «+N flere», dagsoversiktens overskrift og rader | Fullt kategorinavn og fortsettelse leses; knappenes navn sier dag og antall | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F2-12 | Narrator: dager utenfor måneden («23.2») og bytte av måned mens en meldingsstripe står åpen (reviewfunn fra Story 2.1) | Vurder om det leses forståelig og uten urimelig forstyrrelse | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F2-14 | Narrator: tabellnavigasjon (Ctrl+Alt+piltaster) over en aktivitet som går over flere dager (utsatt funn, Story 2.2) | Dag 2 og utover oppfattes ikke som ledig. Gjør de det, bekreftes funnet | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F2-13 | 1920 × 1080 ved 100 % og 125 %: februar 2021, mars 2026 med 20 aktiviteter, lange titler, åpen dagsoversikt; Edge også 1366 og 1440 bredde | Flerdagsblokker ligger over riktige dager; listen er lesbar og ikke dempet; ingen zoomanimasjon | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |

### F3 Aktivitetsdetaljer

| ID | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| F3-01 | Åpne fra en blokk (Enter og Space) og fra en rad i dagsoversikten; bruk «Rediger», «Slett», «Lukk» og Esc | Alt virker med tastatur | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F3-02 | Tab rundt i modalen; åpne også med mus | Synlig ring på alle knapper; ingen ring etter museklikk | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F3-03 | Mål parene for F3 i avsnitt 6 | Alle oppfyller kravet | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F3-04 | Les modalen | Tittelen «Aktivitetsdetaljer»; hvert felt har synlig feltnavn; datoer som dd.mm.åååå | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F3-05 | Åpne en aktivitet uten merknad | Det står i tekst at det ikke er merknader | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F3-06 | Gråtoner | Kategorien leses som kode og fullt navn; knappene skilles | S · 11.12 · skjermbilder, Lars | S · 11.12 · skjermbilder, Lars |
| F3-07 | Mål «Rediger», «Slett», «Lukk» | Minst 44 px | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F3-08 | Tab og Shift+Tab; prøv å nå bakgrunnen med mus og Tab | Fokus holdes inne; logisk rekkefølge; bakgrunnen kan ikke brukes | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F3-09 | «Lukk» og Esc fra rutenettet og fra dagsoversikten | Fokus til blokken som åpnet modalen; fra dagsoversikt beholdes listen i samme måned med fokus på raden | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F3-10 | Narrator: åpne modalen; etter lagret redigering | Dialogtittel og feltnavn med verdier leses; «Endringene er lagret.» leses | IB FU-01 · 11.12 · Narrator, Edge | – |
| F3-12 | Narrator: åpne detaljene fra rutenettet (utsatt funn, Story 2.4) | Mer enn «Aktivitetsdetaljer» leses, eller innholdet kan leses med en gang | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F3-11 | Lang merknad med avsnitt ved 100 % og 125 % | Avsnitt bevart, hele innholdet kan nås med tastatur, ingen vannrett rulling | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |

### F4 Aktivitetsskjema

| ID | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| F4-01 | Opprett og rediger en aktivitet med bare tastatur, også datovelgeren (piltaster, Enter, Esc) og kategorilisten | Lagring virker; Esc i datovelgeren lukker bare den | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F4-02 | Tab gjennom skjema, datovelger, feiloppsummering og bekreftelsen; gjør det samme med mus | Hel ring overalt, også rundt felt med «Må rettes»-ramme; ingen ring på knapper etter museklikk | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F4-03 | Mål parene for F4 i avsnitt 6 | Alle oppfyller kravet | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F4-04 | Se på alle felt | Synlig etikett over hvert felt; «(obligatorisk)»/«(valgfritt)»; datoformatet går fram; teller ved merknader | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F4-05 | «Lagre» med tomme felt, sluttdato før startdato, ugyldig dato og over 5 000 tegn i merknader (lim inn); lagringsfeil og ukjent utfall | «! Må rettes:» med årsak under feltet; feiloppsummering med lenker; teller og melding stemmer og teksten forkortes ikke; feilen øverst i tekst; sperret «Lagre» har synlig årsak. Ordlyd ved lagringsfeil etter story-spesifikasjonen for 1.5 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F4-06 | Gråtoner, med feil og i sperret tilstand | Feilrammer, oppsummering og sperrede felt og knapper forstås | S · 11.12 · skjermbilder, Lars | S · 11.12 · skjermbilder, Lars |
| F4-07 | Mål felt, datovelgerknapp, dager og månedsknapper i velgeren, kategorifelt, lenker i oppsummeringen, knapper | Minst 44 px | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F4-08 | Tab og Shift+Tab; prøv å nå bakgrunnen; «Avbryt» i endret skjema og Tab rundt | Rekkefølgen følger skjemaet; fokus holdes inne; i bekreftelsen nås bare de to knappene | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F4-09 | Åpne nytt skjema; lagre; avbryt uten endringer; følg lenke i oppsummeringen; «Fortsett redigeringen»; «Forkast endringene»; rediger fra F3 | «Tittel» får fokus ved åpning; til «Ny aktivitet» etter lagring eller forkasting; lenken flytter fokus til feltet; «Fortsett redigeringen» gir fokus tilbake; etter redigering F3, ved avbrudd «Rediger» | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F4-10 | Narrator: forlat tomt felt; skriv i merknader; «Lagre» med feil; lagringsfeil, «Lagrer …» og årsaken ved utilgjengelige knapper; «Avbryt» i endret skjema | Melding og teller leses ved feltet, ikke per tastetrykk; feil og årsaker leses; spørsmålet eller konsekvensen og knappen leses | ND · 11.12 · Narrator, Edge | – |
| F4-11 | Narrator: les lagringsfeilen på nytt etter at fokus er flyttet | Mulig, uten forstyrrende dobbel opplesing | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F4-12 | Utsatt funn: trykk Enter i et tomt «Tittel» | Brukeren får vite at lagringen stoppet. Stille opplesing bekrefter funnet | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F4-13 | Utsatt funn: ukjent utfall, «Avbryt» mens planen hentes, vent på svaret, «Fortsett redigeringen» (legg eventuelt inn forsinkelse i DevTools › Network; ikke prøvd) | Det nye utfallet øverst kan oppfattes | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F4-18 | Utsatt funn N4: Narrator, mislykket lagring (skrivebeskyttet planfil) | Noter om bakgrunnens sidetittel leses før feilmeldingen. Feilmeldingen må leses | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F4-19 | Utsatt funn N8: Narrator, ukjent utfall, «Avbryt» under henting, «Fortsett redigeringen» | Noter om leseposisjonen går til bakgrunnen i stedet for skjemaet | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| F4-14 | Ved ukjent utfall: prøv å endre felter, kategori og datovelger; start serveren og velg «Hent planen på nytt» | Ingenting kan endres mens utfallet er ukjent, og det synes i gråtoner; avklaring uten ny lagring | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F4-15 | Gi ukjent utfall, lukk skjemaet, start serveren og åpne «Ny aktivitet» på nytt | Nytt skjema uten gammel melding | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F4-16 | Mus: fra tomt «Tittel», klikk «Lagre», «Avbryt», en lenke og et annet felt; gjenta med åpen datovelger og med kategorilisten | Klikket virker første gang | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F4-17 | Fra en måned i F2: åpne begge datovelgerne | Begge åpner på måneden som vises, uten forhåndsvalg | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |

### F5 Slettebekreftelse

| ID | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| F5-01 | Slett med bare tastatur fra rutenett og fra dagsoversikt; avbryt med knapp og Esc | Alt virker; Esc = «Avbryt» | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F5-02 | Tab mellom knappene; åpne også med mus | Synlig ring; ingen ring etter museklikk | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F5-03 | Mål parene for F5 i avsnitt 6 | Alle oppfyller kravet | AM · 11.12 · axe/mål (tilleggskjøring), godkjent av Lars | AM · 11.12 · axe/mål (tilleggskjøring), godkjent av Lars |
| F5-04 | Les dialogen | Tittelraden «Aktivitetsdetaljer › Slett»; teksten navngir aktivitet og dato og sier at slettingen ikke kan angres | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F5-05 | Slettefeil og ukjent utfall (stoppet server) | Feilen står i tekst i dialogen; sperret knapp har synlig årsak; ingen automatisk gjentakelse | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F5-06 | Gråtoner | Trygt standardvalg, destruktiv handling og feil forstås | S · 11.12 · skjermbilder, Lars | S · 11.12 · skjermbilder, Lars |
| F5-07 | Mål alle knapper | Minst 44 px | AM · 11.12 · axe/mål (tilleggskjøring), godkjent av Lars | AM · 11.12 · axe/mål (tilleggskjøring), godkjent av Lars |
| F5-08 | Tab og Shift+Tab | «Avbryt» først/til venstre og fremhevet; fokus holdes inne | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F5-09 | Avbryt; slett fra rutenett; slett fra dagsoversikt med og uten gjenværende aktiviteter | Fokus på «Slett» i F3 etter avbrudd; ellers dagsoversiktens overskrift eller månedsoverskriften, aldri meldingen | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F5-10 | Narrator: åpne bekreftelsen; fremkall feil; slett | Bekreftelsesteksten leses ved åpning; feilmeldingen og «‹Tittel› er slettet.» leses | M · 07.12 (H11 del A og B) + 11.12 · Narrator, Edge; forsinkelse se FU-02 | – |

### F6 Opplasting og analyse

| ID | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| F6-01 | Velg fil (også i filvelgeren), analyser, «Prøv igjen» og «Lukk» med bare tastatur; Esc under analyse og etterpå | Alt virker; under analyse gjør Esc ingenting; ellers lukker Esc | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F6-02 | Tab gjennom alle tilstander; gjør også valg med mus | Synlig ring; ingen ring etter museklikk | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F6-03 | Mål parene for F6 i avsnitt 6 | Alle oppfyller kravet | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F6-04 | Les dialogen | Filvalget har synlig tekst; påminnelsen om fiktive dokumenter og at dokumentet ikke lagres står i tekst; valgt filnavn vises | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F6-05 | Før filvalg; fil over 10 MiB; feil format; skannet PDF; dokument uten aktiviteter; ukjent dokument; stoppet server | «Analyser dokumentet» har synlig årsak til fil er valgt; hver tilstand har melding i tekst om hva som skjedde og hva brukeren kan gjøre, aldri bare en kode | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F6-06 | Gråtoner | Utilgjengelig knapp, framdrift og feil forstås | S · 11.12 · skjermbilder, Lars | S · 11.12 · skjermbilder, Lars |
| F6-07 | Mål filvalg og alle knapper | Minst 44 px | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F6-08 | Tab og Shift+Tab | Logisk rekkefølge; fokus holdes inne, også under analyse | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F6-09 | Åpne fra F1 og F2; «Lukk» | «Velg fil» får fokus ved åpning; «Lukk» gir fokus til «Last opp dokument» i flaten opplastingen startet | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F6-10 | Narrator: årsaken ved «Analyser dokumentet»; analyser; resultat uten aktiviteter og med feil; analyse med forslag | Statusteksten «Analyserer «‹filnavn›» …» og resultatet leses; ved forslag får overskriften i F7 fokus og leses | ND · 11.12 · Narrator, Edge | – |

### F7 Gjennomgang

| ID | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| F7-01 | Gjennomgå alle forslag med bare tastatur: velg i oversikten, «Skjul» og «Vis alle forslag», rediger alle felttyper, «Godkjenn», «Avvis», omgjør, «← Til årshjulet» og tilbake, «Gå til oppsummering», «Forkast gjennomgang» | Alt virker; piltaster flytter i oversikten og Enter, Space velger | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F7-02 | Tab gjennom alle tre sonene og handlingene; velg også med mus | Hel ring; skilles fra «Aktiv»-markeringen; ingen ring på knapper og rader etter museklikk | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F7-03 | Mål parene for F7 i avsnitt 6 | Alle oppfyller kravet | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F7-04 | Se på felt, teller, oversikt og kildeutdrag | Synlig etikett over hvert felt; overskriftene «Aktivt forslag N av M» og «Kildeutdrag (K)»; teller med tekst for godkjent, avvist og ubehandlet | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F7-05 | Forslag med manglende, ugyldig og usikkert felt, lang merknad, ikke verifisert og manglende kildeutdrag; ubehandlede forslag | «! Må rettes:» og «? Kontroller:» med årsak ved feltet; feiloppsummering med lenker; synlig årsak ved «Godkjenn» og «Gå til oppsummering»; kildeutdragets status med forklaring, eller «Mangler» | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F7-06 | Gråtoner | Feltstatus, behandlingsstatus, problemmerker, «Aktiv», kildeutdragets status og kategori forstås på tekst og rammetype | S · 11.12 · skjermbilder, Lars | S · 11.12 · skjermbilder, Lars |
| F7-07 | Mål rader i oversikten, felt, datovelger, lenker og knapper | Minst 44 px | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F7-08 | Tab fra toppfeltet | Toppfelt → forslagsoversikt (ett tabulatorstopp) → felt → kildeutdrag → handlinger, i en forståelig rekkefølge | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F7-09 | «Godkjenn» og «Avvis»; følg lenke i feiloppsummeringen; «Gå til gjennomgangen»; Esc i forkastingsdialogen; «Tilbake til gjennomgangen» | Etter valg: neste ubehandlede og fokus på overskriften; lenken flytter fokus til feltet; etter dialogen fokus på «Forkast gjennomgang»; ellers noteres hvor fokus havner, og fokus skal ikke bli borte | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F7-10 | Narrator: godkjenn og avvis; se telleren; gå gjennom oversikt, feltmeldinger, kildeutdrag og utilgjengelige knapper | Tilbakemeldingen etter valg leses; merker, status og årsaker leses forståelig | ND · 11.12 · Narrator, Edge | – |
| F7-11 | 1920 × 1080 ved 100 % og 125 %, lange titler, merknader og utdrag, oversikten vist og skjult | Felt og utdrag ses samtidig; ingen overlapp eller avkutting; telleren alltid synlig | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |

### F8 Oppsummering, fullføring og forkasting

| ID | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| F8-01 | «Tilbake til gjennomgangen», «Fullfør og lagre», og forkastingsdialogen med begge valg og Esc, bare tastatur | Alt virker; Esc = «Fortsett gjennomgangen» | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F8-02 | Tab i oppsummering og dialog; velg også med mus | Synlig ring; ingen ring etter museklikk | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F8-03 | Mål parene for F8 i avsnitt 6 | Alle oppfyller kravet | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F8-04 | Les oppsummering og dialog | Antall lagres og forkastes, berørte kalenderår, duplikatpåminnelsen og konsekvensen av forkasting står i tekst | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F8-05 | Bekreftet lagringsfeil og ukjent utfall; alle forslag avvist | Melding i tekst med hva brukeren kan gjøre; valgene beholdt; sperret «Fullfør og lagre» har synlig årsak; «0 aktiviteter lagres» går fram | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| F8-06 | Gråtoner | Primær og sekundær handling, trygt standardvalg, feil og sperre forstås | S · 11.12 · skjermbilder, Lars | S · 11.12 · skjermbilder, Lars |
| F8-07 | Mål alle knapper | Minst 44 px | AM · 11.12 · axe/mål, godkjent av Lars | AM · 11.12 · axe/mål, godkjent av Lars |
| F8-08 | Tab og Shift+Tab | Logisk rekkefølge; i dialogen holdes fokus inne, «Fortsett gjennomgangen» først/til venstre | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F8-09 | Åpne dialogen og velg «Fortsett gjennomgangen»; fullfør; forkast | Dialogen: «Fortsett gjennomgangen» har fokus, og valget gir fokus til «Forkast gjennomgang». Etter fullføring og forkasting vises F1; noter hvor fokus havner (ikke fastsatt i spinene), og fokus skal ikke bli borte | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| F8-10 | Narrator: oppsummeringen, dialogen, lagringsfeil, fullføring og forkasting | Innholdet kan leses; dialogteksten leses ved åpning; feil, årsaker og meldingsstripen i F1 leses | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |

## 4.1 Kort runde som kunne tas før 3.4–3.7b var merget (utgått: 3.4–3.8 er på `main`, kontrollen er gjort)

Disse krever bare det som er på `main` (eller 1.4) og tar anslagsvis 30–45 minutter. Før resultatene i radene over.

1. Tastatur og fokusring: F1-01, F1-02, F2-01, F2-02, F3-01, F5-01, F4-01.
2. Narrator i Edge: F1-10 (lagring), F1-11, F2-14, F3-12, F4-12, F4-18, F4-19.
3. 1920 × 1080 ved 125 %: F1-14, F2-13, F3-11.

Kjent og ikke et funn i seg selv: under ca. 1024 px bredde (200 % zoom på en 1920-skjerm) ruller F1 vannrett, fordi hjulet har minste diameter 720 px. Appen er laget for PC og projektor. Noter i F1-14 hvis det oppleves som et problem.

## 5. Punkter fra UX-spinene merket [VALIDERES]

Kilde: D = DESIGN.md, E = EXPERIENCE.md, «Videreført» = E › Videreført etter Finalize. Projektordelen av punktene føres i avsnitt 7.

| ID | Kilde | Gjør | Forventet eller vurdering | Edge | Chrome |
|---|---|---|---|---|---|
| V-01 | E › Kategoriliste (F1-raden); D › Colors, Årshjulsirkel, Kategorimerke; Videreført | 1920 × 1080: vurder størrelse, plassering og lesbarhet av kategorimerkene i hjulet, også bokstavstørrelsen | Koder og antall leses uten anstrengelse; ingen overlapp eller kryssing av sektorgrenser | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-02 | E › Kategoriliste; D › Årshjulsirkel; Videreført | Samme for restindikatoren «+N øvrige aktiviteter», også med `FIKTIV-tresifrede-tall.json` | Lesbar, tall kappes ikke, og det går fram at måneden har mer enn merkene viser | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-03 | E › Kategoriliste; D › Colors, Årshjulsirkel; Videreført | Samme for tegnforklaringen ved siden av hjulet; Edge også 1440 × 900, 1366, 1024 og 800 bredde | Alltid synlig eller nåbar, kompakt og lesbar | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-04 | E › State Patterns, F1 «Mange aktiviteter i én måned» | Mars 2026 med 20 aktiviteter | Antall «20», to merker og rest er lesbare og overlapper ikke | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-05 | E › Deaktivert kontroll med årsak; Videreført | For hver rad i tabell 5.1: noter om `disabled` eller `aria-disabled` brukes, og prøv med tastatur og Narrator | Se tabell 5.1; punktet består når alle radene består | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-06 | D › Colors (kontrasttabellen, fokus mot deaktivert flate ~3,0:1); Videreført | Sett fokus på en utilgjengelig kontroll som kan få fokus, eller på en kontroll mot deaktivert flate. Finnes ingen slik tilstand, noter det | Ringen er tydelig synlig. Ved tvil måles den med TPGi Colour Contrast Analyser (veiledende 3:1) | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-07 | D › Valgt/aktiv-markering; Videreført | Se «Valgt:»/«Aktiv» (F1, F7) ved siden av «! Må rettes»-rammen, også i gråtoner | Valgt og feil forveksles ikke; teksten bærer forskjellen | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-08 | D › Feiloppsummering | Vurder rammen rundt feiloppsummeringen i F4 og F7 | Oppsummeringen skiller seg tydelig ut og leses som feil | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-09 | D › Kategorimerke | Vurder pillens kant og flate i F1, F2 og F3 | Merket oppfattes som merke, ikke som knapp eller status | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-10 | D › Kildeutdragskort | Vurder heltrukken og stiplet kant og «Mangler» i F7, også i gråtoner | Statusene skilles; statusord og forklaring står alltid | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-11 | D › Elevation & Depth; Videreført (visuelle detaljer) | Vurder dempingen bak modalene i F3–F6 og forkastingsdialogen | Modalen skiller seg tydelig fra bakgrunnen | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-12 | Videreført (visuelle detaljer: rammer og kanter) | Vurder hårlinjekanter på paneler, modaler, meldingsstripe, dagsoversikt og rutenett | Flatene kan skilles uten skygge | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-13 | D › Demo-modus-merke; Videreført | Se merket i toppfeltet på F1–F8 | Samme faste tekst med stiplet ramme på alle flater; synlig, kan ikke lukkes, skjuler ikke noe | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-14 | D › Fremdriftsindikator; Videreført | Se indikatoren under en analyse; bruk eventuelt forsinkelse i DevTools › Network (ikke prøvd) | Tydelig at noe pågår, uten prosent eller tidsestimat; synlig i gråtoner; statustekst ved | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-15 | D › Layout & Spacing, F7 (kolonnebredder) | F7 i 1920 × 1080 og 125 %, oversikten vist og skjult | Alle tre soner har brukbar bredde; verdier og utdrag er lesbare | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-16 | E › Accessibility Floor (tastaturmodellen og fokusretur); Videreført (tastaturflyt) | Hele UJ-1 med bare tastatur i demo-modus: last opp, gjennomgå, rediger, godkjenn, avvis, fullfør, se resultatet i F1 og F2; deretter en egen runde med forkasting | Gjennomført uten mus; fokus alltid synlig og aldri tapt | B · 11.12 · 1492×834 vp | B · 11.12 · Chrome 159.0.8154.58, vp ikke registrert |
| V-17 | Som V-16 | UJ-2 (opprett, rediger, slett) og UJ-3 (år, måned, aktivitet) med bare tastatur | Som over; ingen nye hurtigtaster trengs | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-18 | E › Accessibility Floor (annonsering); Videreført (skjermleser) | UJ-1 med Narrator | Meldingsstripe, indikator, analysestatus, analyseresultat og slettebekreftelse (UJ-2) leses; flyten kan følges | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | – |
| V-19 | D › Typography; E › Responsive & Platform; Videreført (lesbarhet) | Vurder tekststørrelser, kontrast og kategorimerker på vanlig PC i alle flater | Lesbart; minst 16 px, og minst 18 px for status og handling | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |

### 5.1 `disabled` eller `aria-disabled` per komponent

Brukes `aria-disabled`, må aktivering faktisk hindres. Forklaringen må uansett være tilgjengelig med tastatur og skjermleser.

| ID | Kontroll | Venter på | Valg (`disabled`/`aria-disabled`) | Synlig årsak | Årsaken nås med tastatur | Årsaken leses av Narrator (Edge) | Enter, Space og klikk gjør ingenting | Edge | Chrome |
|---|---|---|---|---|---|---|---|---|---|
| V-05a | «Lagre» ved ukjent utfall (F4) | – |  |  |  |  |  | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-05b | «Slett aktiviteten»/«Prøv igjen» ved ukjent utfall (F5) | – |  |  |  |  |  | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-05c | «Analyser dokumentet» før fil er valgt (F6) | 3.3b |  |  |  |  |  | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-05d | «Godkjenn» med blokkerende feil (F7) | 3.5 |  |  |  |  |  | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-05e | «Last opp dokument» under aktiv gjennomgang (F1, F2) | 3.6 |  |  |  |  |  | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-05f | «Gå til oppsummering» (F7) | 3.7b |  |  |  |  |  | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |
| V-05g | «Fullfør og lagre» under kall og ved ukjent utfall (F8) | 3.7b |  |  |  |  |  | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 | IG · ikke prøvd i kontrollen 11.12; utelatt, se 1.7 |

Finner gjennomføringen andre utilgjengelige kontroller, føres de som V-05h og videre.

### 5.2 Dekningskontroll av [VALIDERES]

Søk etter `VALIDERES` i begge spinene 2026-12-05 (linjenumre ved commit `cbae060`). Søket gjentas før gjennomføringen; nye treff får punkt eller føres her.

| Treff | Hva linjen gjelder | Punkt, eller utenfor kjerneflyten med grunn |
|---|---|---|
| E 22 | Forklaring av statusmarkøren | Utenfor: definisjon, ikke noe å kontrollere |
| E 73 | Kategorimerker og tegnforklaring i F1 | V-01, V-02, V-03, P-02 |
| E 235 | Deaktivert kontroll med årsak | V-05, V-05a–g |
| E 263 | 20 aktiviteter i én måned | V-04 |
| E 327 | Hele «Accessibility Floor» | Punkt 01–10 per flate, V-16, V-17, V-18 |
| E 432 | Projektor og storskjerm | V-19, P-01–P-14 |
| E 473 | Innledningen til tabellen «Videreført etter Finalize» | Utenfor: forklaring; radene står under |
| E 481 | Klassifiseringstest (25–30 aktiviteter) | Utenfor: tester kategorilisten, ikke tastatur eller tilgjengelighet i kjerneflyten; supplerende testdybde i testplanen avsnitt 9 |
| E 482 | Kategorimerker, restindikator, tegnforklaring | V-01, V-02, V-03, P-02 |
| E 483 | Demping, rammer, demo-modus-merke, fremdriftsindikator | V-11, V-12, V-13, V-14 |
| E 484 | `disabled`/`aria-disabled` | V-05 |
| E 485 | Lesbarhet på PC og projektor | V-19, P-01–P-14 |
| E 486 | Fokusring mot deaktivert flate | V-06, P-13 |
| E 487 | Tastaturflyt og skjermleser | V-16, V-17, V-18 |
| E 488 | Valgt-markering mot «Må rettes»-ramme | V-07 |
| D 218 | Forklaring av statusmarkøren | Utenfor: definisjon |
| D 272 | Kontrasttabellens projektortall er anslag | Avsnitt 6 (måling på PC), P-01, P-05, P-09 (projektor) |
| D 287 | Fokus mot deaktivert flate | V-06, P-13 |
| D 293 | Tegnforklaringens størrelse og plassering på projektor | V-03, P-14 |
| D 318 | Tekststørrelser på projektor | V-19, P-01, P-05, P-09 |
| D 338 | Kolonnebredder i F7 | V-15 |
| D 351 | Demping bak modal | V-11 |
| D 378 | Valgt-markering mot «Må rettes» | V-07 |
| D 382 | Feiloppsummeringens ramme | V-08 |
| D 383 | Kanttype per kildeutdragsstatus | V-10 |
| D 384 (to treff) | Kategorimerkets utforming; bokstavstørrelse i hjulet | V-09; V-01, P-02 |
| D 389 | Årshjulsirkelens merker og tegnforklaring | V-01, V-02, V-03 |
| D 393 | Demo-modus-merke | V-13 |
| D 394 | Fremdriftsindikator | V-14 |

## 6. Kontrastmålinger (WCAG 2.1 1.4.3)

**Resultat (11.12.2026):** målt automatisk med axe-core 4.14.1 (regelen `color-contrast`, wcag2a/aa/21a/21aa) i Edge 158.0.4370.61 og Chrome 159.0.8154.58, 1920×1080 ved 100 %, 125 % og 200 %, på F1–F4 og F6–F8 og i tilleggskjøringen F3/F5 og forkastbekreftelsen: **0 kontrastbrudd** (se `agentprover-2026-12-11.md`). Lars godkjente resultatet som grunnlag 11.12. axe oppgir ikke forholdstall for bestått tekst, så tallene er ikke ført per par; kontroll mot gradienter, tekst i bilder og tilstander skriptet ikke nådde er ikke gjort (IG). TPGi Colour Contrast Analyser er ikke brukt.

Hver celle: målt forholdstall, resultat, dato og oppløsning, for eksempel `‹forhold›:1 B · 14.12 · 1920×1080 100 %`. Mål tekstparet slik det faktisk vises; legg til rader for tekstpar som mangler. Noter i cellen hvis TPGi Colour Contrast Analyser er brukt.

| ID | Flater | Tekst og bakgrunn | Krav | Edge | Chrome |
|---|---|---|---|---|---|
| K-01 | Alle | Brødtekst og overskrifter på sideflaten | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-02 | Alle | Tekst på panel | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-03 | Alle | Dempet tekst og metadata på bakgrunn | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-04 | Alle | Dempet tekst på panel | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-05 | Alle | Primærknapp | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-06 | Alle | Sekundærknapp og tekstlenke | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-07 | Alle | Utilgjengelig kontroll | unntatt; ønsket 4,5:1 | IG · unntatt fra kravet; ikke målt | IG · unntatt fra kravet; ikke målt |
| K-08 | Alle | Årsaksteksten ved utilgjengelig kontroll | 4,5:1 | IG · tilstanden ikke nådd av axe-kjøringen | IG · tilstanden ikke nådd av axe-kjøringen |
| K-09 | F1, F2 | Meldingsstripe og gjennomgangsindikator | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-10 | F1–F8 | Demo-modus-merket | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-11 | F1 | Månedsnavn, antall, år og «Ingen aktiviteter» i hjulet (også valgt måned) | 4,5:1 (stor tekst 3:1) | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-12 | F1 | Kategorimerker, restindikator, tegnforklaring, årvelger | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-13 | F2 | Aktivitetsblokk, ukenummer, ukedager, «+N flere» | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-14 | F2 | Dempet dato utenfor måneden på panel | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-15 | F2 | Dagsoversiktens overskrift og rader | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-16 | F3, F5 | Feltnavn, verdier og dialogtekst | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-17 | F4, F7 | Etiketter, feltverdier, tegnteller, datovelger | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-18 | F4, F7 | «! Må rettes:»-melding og feiloppsummering | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-19 | F7 | «? Kontroller:»-melding | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-20 | F7 | Forslagsoversikt, problemmerker, «Aktiv», teller | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-21 | F7 | Kildeutdragskort: status og utdrag i panelboks | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |
| K-22 | F4, F5, F6, F8 | Feilmeldinger om lagring og analyse | 4,5:1 | IG · tilstanden ikke nådd av axe-kjøringen | IG · tilstanden ikke nådd av axe-kjøringen |
| K-23 | F6, F8 | Øvrig tekst i dialog og oppsummering, statustekst under analyse | 4,5:1 | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par | AM · 11.12 · axe-core 4.14.1, 0 brudd; forholdstall ikke ført per par |

## 7. Projektor eller storskjerm

F1, F7 og F8 vises på projektor eller storskjerm (1920 × 1080; ekte projektor hvis tilgjengelig). Noter utstyret i avsnitt 2, vurder fra bakerste plass i rommet, og merk i cellen om det var projektor eller storskjerm. Uten tilgang føres hver rad som `IG` med begrunnelse, og her:

**Ikke gjennomført, begrunnelse (Lars 11.12.2026):** ingen projektor eller storskjerm er prøvd; ekte projektortest er utelatt som supplerende testdybde. Story 3.10 krever at det føres som ikke gjennomført med begrunnelse når tilgang mangler. Skjermbildene i `agentprover-2026-12-11.md` (1920 × 1080, 125 % og 200 %) er ikke en projektorvurdering og er ikke ført her.

**Avklaring 14.12.2026 (Lars):** den eksterne skjermen som er nevnt i SM-2 (P1, «Prøvd på ekstern skjerm, fungerer») var en vanlig PC-skjerm, ikke storskjerm eller projektor. Storskjerm- og projektorkontrollen er derfor fortsatt **ikke gjennomført**, og radene under står som `IG`.

| ID | Flate | Vurder | Edge | Chrome |
|---|---|---|---|---|
| P-01 | F1 | Tekst: månedsnavn, antall, år, toppfelt, forklaringer | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-02 | F1 | Kategorimerker, bokstavstørrelsen og restindikatoren | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-03 | F1 | Fokusring rundt sektor og knapper | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-04 | F1 | Statusmarkeringer: valgt år og måned, indikator, meldingsstripe, demo-modus-merke | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-05 | F7 | Tekst: felt, oversikt, teller, kildeutdrag | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-06 | F7 | Kategori (kode og fullt navn) | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-07 | F7 | Fokusring | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-08 | F7 | Statusmarkeringer: «! Må rettes», «? Kontroller», problemmerker, «Aktiv», kildeutdragets status | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-09 | F8 | Tekst i oppsummering og forkastingsdialog | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-10 | F8 | Kategorimerker: F8 viser ingen kategori etter spinen; noter om det stemmer | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-11 | F8 | Fokusring | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-12 | F8 | Statusmarkeringer: primær og sperret knapp, feilmelding, demping bak dialogen | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-13 | F7 | Fokusring mot deaktivert flate (V-06) | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |
| P-14 | F1 | Tegnforklaringens størrelse og plassering | IG · begrunnelse i avsnitt 7 | IG · begrunnelse i avsnitt 7 |

## 8. Stikkprøve i Firefox og Safari (AD-12)

Føres adskilt fra Edge og Chrome. Safari krever Mac; uten tilgang føres `IG` med begrunnelse.

**Firefox (11.12.2026, beslutning av Lars: automatiseres der det gir tilstrekkelig bevis):** S-01 til S-06 kjørt automatisk i Firefox 159.0 (Playwright, Windows 11, viewport 1536 × 864, demo-modus, bygg `59fe9a7`). Dette er en **agentprøve (AF), ikke menneskelig kontroll**; skript `firefox-s01-s06.mjs` og rådata `firefox\resultat.json` ligger i `C:\IBE160 - Programmering med KI\tilgjengelighet-skjermbilder-2026-12-11\`, skjermbilder i `firefox\`. Ingen sidefeil i konsollen. Resultat: S-01 tolv sektorer, tegnforklaring og piltaster/Home/End i hjulet virker, synlig oransje fokusring på sektoren; S-02 månedsvisning og aktivitetsdetaljer åpnes; S-03 redigering lagres («Endringene er lagret.»), slettedialogen vises og sletting lukker dialogen; S-04 opplasting, gjennomgang, fullføring og lagring virker («8 aktiviteter er lagret»); S-05 fokusring vises ved tastatur og vises ikke etter museklikk; S-06 datovelgeren blir stående åpen etter klikk på knappen. Ingen menneskelig kontroll nødvendig for å oppfylle NFR-8-stikkprøven; Lars kan se på `firefox\S-01.png` om han ønsker.

**Safari: ikke gjennomført.** Safari krever Mac, som ikke er tilgjengelig. Begrensningen er dokumentert her, i SM-2-krysslisten og i NFR-8-raden (Lars' beslutning 11.12.2026).

**Oppdatering 12.12.2026:** en delvis stikkprøve i Safari er senere gjort og ført i [safari-stikkprove-2026-12-12.md](../testplan/safari-stikkprove-2026-12-12.md). S-04 (hele dokumentflyten) er ikke prøvd der. Avsnittet over og tabellen under beskriver status 11.12.

**Oppdatering 14.12.2026:** Elias gjennomførte S-01–S-03, S-05 og S-06 den 12.12 (Safari 18.6). S-04 er akseptert som begrensning av Lars 13.12.

| Opplysning | Firefox | Safari |
|---|---|---|
| Versjon og operativsystem | 159.0, Windows 11 (Playwright) | Ikke tilgjengelig (krever Mac) |
| Utført av | Agentprøve (Claude Code), godkjent som metode av Lars | – |

| ID | Gjør | Forventet | Firefox | Safari |
|---|---|---|---|---|
| S-01 | F1: hjul, årvelger og tegnforklaring; tastatur i hjulet | Tegnet riktig; piltaster og synlig ring | AF · 11.12 · Firefox 159.0, agentprøve | IG · Mac mangler (avsnitt 8) |
| S-02 | F2 og F3: rutenett, dagsoversikt, detaljer | Riktig tegnet og brukbart med tastatur | AF · 11.12 · Firefox 159.0, agentprøve | IG · Mac mangler (avsnitt 8) |
| S-03 | F4 og F5: opprett, rediger og slett | Skjema, datovelger og dialoger virker | AF · 11.12 · Firefox 159.0, agentprøve | IG · Mac mangler (avsnitt 8) |
| S-04 | F6–F8 i demo-modus: last opp, gjennomgå, fullfør | Kjerneflyten kan gjennomføres | AF · 11.12 · Firefox 159.0, agentprøve | IG · Mac mangler (avsnitt 8) |
| S-05 | Fokusring ved tastatur og museklikk (merk: Safari kan kreve egen innstilling for Tab til knapper) | Synlig ved tastatur, ikke ved klikk | AF · 11.12 · Firefox 159.0, agentprøve | IG · Mac mangler (avsnitt 8) |
| S-06 | Utsatt funn: sett fokus i «Startdato», klikk datovelgerknappen med mus | Datovelgeren blir stående åpen. Lukkes den straks, bekreftes funnet | AF · 11.12 · Firefox 159.0, agentprøve | IG · Mac mangler (avsnitt 8) |

## 9. NFR-6: visningsbytte under 1 s

NFR-6 er ikke et akseptansekriterium i Story 3.10; resultatet føres her fordi testplanen angir denne filen. Metode og testmengde er vedtatt i testplanen v1.2 avsnitt 3.1 og 3.2 (PR #18), og testdatafilen `docs/testplan/planfiler/FIKTIV-nfr6-300-aktiviteter.json` ligger i PR #23. Begge er merget (#18, #23).

- Testmengde: 300 aktiviteter 2025–2027, ca. 150 i 2026.
- Start: `npm run build`, kopier testdatafilen, sett `$env:DATA_FILE` til kopien og kjør `npm start` (leser `.env` hvis den finnes).
- Mål i ytelsesfanen i DevTools: start opptak, utfør handlingen, stopp, og les tiden fra inndatahendelsen til siste ramme med det nye innholdet.
- 30 målinger: fem navigasjonstyper × tre målinger × Edge og Chrome. Alle føres, også den første etter sidelasting; ingen forkastes.
- **Resultat: alle 30 under 1 s (høyeste 88,6 ms).** Verktøyets tid, ikke DevTools-opptak; kjøringen og begrensningene står i `docs/testplan/nfr6-formell-maling-2026-12-11.md` (#62). Lars godkjente resultatet og begrensningene 12.12 (viewport mot fysisk skjerm, én maskin, manuell input delay ikke gjenskapt). `AM` i tabellen = verktøyets måling godkjent av Lars.
- Bestått når alle 30 er under 1 s. Høyeste verdi per navigasjonstype rapporteres, ikke gjennomsnitt.

| Testmiljø | Verdi |
|---|---|
| Dato og hvem som målte | 11.12.2026; Claude Code (verktøy) etter Lars' ordre; resultatet kontrollert og godkjent av Lars 12.12.2026 |
| PC-modell, prosessor, minne, operativsystem | Surface Book 2, Intel Core i7-8650U 1,9 GHz, 8 GB, Windows 11 Pro 10.0.26300 |
| Skjermoppløsning; på nettstrøm (ja/nei) | Fysisk 3000 × 2000 (200 %); viewport 1920 × 1080; ja |
| Edge- og Chrome-versjon | Edge 158.0.4370.61, Chrome 159.0.8154.58 |
| Node-versjon, commit og startmåte | 24.19.0; `daad55e`; `npm run build`, demo-modus, port 3101 |
| Testdatafil og antall aktiviteter | `FIKTIV-nfr6-300-aktiviteter.json`, 300 |
| CPU-struping (valgfri ekstra kjøring med ×4, ikke et krav) | Ikke gjort |

| ID | Type | Hva ble gjort (fra og til, hvilken aktivitet) | Edge, ms | Chrome, ms |
|---|---|---|---|---|
| N1-1 | Bytte kalenderår i F1 | Neste kalenderår → 2027 | 65.6 · AM | 50.2 · AM |
| N1-2 | Bytte kalenderår i F1 | Neste kalenderår → 2028 | 42 · AM | 39.3 · AM |
| N1-3 | Bytte kalenderår i F1 | Forrige kalenderår → 2027 | 41 · AM | 46.2 · AM |
| N2-1 | F1 til F2 | År 2026 → mars 2026 | 75.5 · AM | 88.6 · AM |
| N2-2 | F1 til F2 | År 2026 → juni 2026 | 74 · AM | 58.9 · AM |
| N2-3 | F1 til F2 | År 2026 → desember 2026 | 42 · AM | 26.2 · AM |
| N3-1 | F2 til F1 | Mars 2026 → årsvisning | 70.8 · AM | 59.3 · AM |
| N3-2 | F2 til F1 | Juni 2026 → årsvisning | 54.8 · AM | 41.6 · AM |
| N3-3 | F2 til F1 | Desember 2026 → årsvisning | 40.5 · AM | 53.8 · AM |
| N4-1 | Neste eller forrige måned, også over årsskiftet | Neste måned → januar 2027 | 45.5 · AM | 25.8 · AM |
| N4-2 | Neste eller forrige måned, også over årsskiftet | Forrige måned → desember 2026 | 40.8 · AM | 37.5 · AM |
| N4-3 | Neste eller forrige måned, også over årsskiftet | Forrige måned → november 2026 | 41.2 · AM | 26.3 · AM |
| N5-1 | Åpne en aktivitet | Åpne «FIKTIV øvelse 202 [Ø]» | 69.9 · AM | 73.9 · AM |
| N5-2 | Åpne en aktivitet | Åpne «FIKTIV materiellkontroll 203 [L]» | 40 · AM | 46.8 · AM |
| N5-3 | Åpne en aktivitet | Åpne «FIKTIV øvelse 204 [Ø]» | 42.9 · AM | 40.6 · AM |

| Oppsummering | N1 | N2 | N3 | N4 | N5 | Resultat, dato og oppløsning |
|---|---|---|---|---|---|---|
| Høyeste verdi, Edge | 65,6 | 75,5 | 70,8 | 45,5 | 69,9 | B · 11.12 · viewport 1920×1080; godkjent av Lars 12.12 |
| Høyeste verdi, Chrome | 50,2 | 88,6 | 59,3 | 37,5 | 73,9 | B · 11.12 · viewport 1920×1080; godkjent av Lars 12.12 |

### Formell måling 14.12.2026 på sluttkandidat `4087dc5`

30 av 30 under 1 s (høyeste 109,3 ms), godkjent av Lars 14.12.2026 med dokumenterte forbehold. Miljø, datasett, alle målinger og forbehold: `docs/testplan/nfr6-formell-maling-2026-12-14.md`.

## 10. Funnlogg

Hvert funn (`IB` eller vurdering som krever oppfølging) skal enten være rettet med henvisning til commit eller PR, eller registrert som åpent punkt med eier. Rettelser testes først der de kan automatiseres (G4), og punktet kontrolleres på nytt manuelt; det nye resultatet føres i cellen etter det gamle. Endrer en rettelse scope, krav eller en vedtatt beslutning, går den gjennom `bmad-correct-course`.

| Nr. | Punkt | Beskrivelse | Rettet (commit/PR) | Åpent punkt med eier |
|---|---|---|---|---|
| FU-01 | F3-10 | «Endringene er lagret.» ble ikke lest opp av Narrator etter redigering (Lars, Edge, 11.12). Mulig avvik fra Story 2.5-kriteriet (aria-live). Årsak ikke undersøkt; leses ved H11 del A | Ikke rettet (ingen kodeendring i v1) | **Kjent, dokumentert avvik i v1** (Lars 11.12.2026). Begrunnelse: ingen kodefeil funnet; samme kode ble lest opp 07.12; meldingen finnes i DOM og er aria-live; tekstbekreftelsen er synlig. Eier: Lars Tellef Risøy. Forslag til senere utbedring: sett meldingen først etter at fokus har landet på «Rediger» (`useEffect` etter `useLayoutEffect`), med reproduksjon i Narrator før og etter |
| FU-02 | F1/F2/F5-10 | Opprettings- og slettebekreftelse leses med forsinkelse (Narrator leser overskrift og innhold øverst først). Begrensning, ikke kravbrudd | Ingen kodeendring | Forbedringspunkt for senere versjon; eier Sebastian (UX) |
| FU-03 | F1 (axe) | `label-content-name-mismatch` på hjulets tolv sektorer (`agentprover-2026-12-11.md`) | Ingen kodeendring | Kjent, akseptert begrensning (Lars); eier Lars Tellef Risøy |
| FU-04 | F1, 200 % (960 × 540) | Vannrett rulling (`agentprover-2026-12-11.md`) | Ingen kodeendring | Kjent, akseptert begrensning (Lars); eier Lars Tellef Risøy |
| FU-05 | F2 | Tab mellom aktiviteter i månedsvisningen oppleves lite intuitivt (Kontroll B, 11.12). Forbedringspunkt, ikke kravbrudd | Ingen kodeendring | Senere versjon; foreslått eier Sebastian (UX), ikke bekreftet av Sebastian (14.12) |
