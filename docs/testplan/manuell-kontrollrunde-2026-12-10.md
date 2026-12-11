# Manuell kontrollrunde 10.12.2026 på #58-bygget (e2ae060)

Utført av Sebastian Byfuglien (resultatene er hans egne observasjoner, innlimt uendret fra hans kontrollpakke). Registrert i repoet av Lars Tellef Risøy 2026-12-10 uten endring av resultatene. M1–M6 bestått; M7 delvis bestått med A1 som eneste registrerte avvik. A1 (Narrator annonserte ikke «Lagrer …») er ikke bekreftet eller avvist: Lars' målrettede verifikasjon med treg nettverksforbindelse gjenstår, og Sebastians endelige UX-godkjenning av #58 avventer den. Punkt 3 (UX-gjennomgang) er et statisk utkast til godkjenning, ikke en godkjenning.

## 1. Samlet manuell kontrollrunde – ÉN økt på #58-bygget (`integrasjon/3-7b-kobling`, commit `e2ae060c756850c52ae4899004b20cd5a0cd005a`, `npm run demo` på 127.0.0.1:3000, 10.12.2026)

Gjenbrukt: 2501 tester, 27/27 nettleserkontroller i Edge og Chrome, ingen axe-brudd i F7/F8 (Lars, #58). Det under er bare det som ikke er dekket. Fyll inn resultat og dato; skriv «avvik» med beskrivelse.

Forutsetning: kjør `npm run demo`, notér commit-hash (`git rev-parse HEAD`) og nettleserversjon øverst i resultatet.

| # | Kontroll | Story | Resultat |
|---|---|---|---|
| M1 | Edge + Chrome, 1366 og 1920 px: hjulet overlapper ikke «Gjennomgang pågår»-indikatoren; tabulatorrekkefølge toppfelt → indikator → innhold | 3.6 | **OK** (Sebastian, 10.12.2026, Edge og Chrome, 1366 og 1920 CSS-px; rapportert som «alle åtte kontrollpunkter bestått») |
| M2 | F7 under aktiv gjennomgang: «Last opp dokument» er synlig, utilgjengelig, årsaken står som synlig tekst og er knyttet med `aria-describedby`; kan ikke aktiveres med mus eller Enter/mellomrom (**D3-retting**) | 3.6 / 3.3b | **OK** (Sebastian, 10.12.2026, e2ae060) |
| M3 | Narrator: indikatoren annonserer ny N når antall gjenstående endres; årsaken ved «Last opp dokument» leses opp (D3) | 3.6 | **OK** (Sebastian, 10.12.2026, e2ae060) |
| M4 | Edge + Chrome, 1366 og 1920 px: skjemaet i midtsonen uten horisontal rulling; «Kan ikke godkjennes ennå: …» synlig ved knappen; fokusring på lenkene i oppsummeringen; fokus på «Aktivt forslag N av M» etter valg | 3.5 | **OK** (Sebastian, 10.12.2026, e2ae060) |
| M5 | Narrator: «Forslag N er godkjent.», årsaken ved sperret «Godkjenn» og «? Kontroller» leses opp | 3.5 | **OK** (Sebastian, 10.12.2026, e2ae060; alle tre delpunkter bestått) |
| M6 | Datotekst (korrigert instruks, 10.12): skriv «24.03.2026» → godtas, KI-status går til redigert; ugyldig tekst («i morgen») → feltfeil, teksten beholdes ved bytte av forslag; KI-ugyldig dato → «Godkjenn» sperret; skriv KI-teksten tilbake → KI-status og «? Kontroller» kommer tilbake. Ingen «Tilbakestill»-knapp finnes; spec 3.5 beskriver tilbakestilling som å skrive KI-teksten tilbake. | 3.5 | **OK** (Sebastian, 10.12.2026, e2ae060; alle fem punkter bestått). Intern ISO-verdi er ikke observert manuelt; dokumenteres av automatiserte tester. |
| M7 | Narrator: forkastdialogen (spørsmål, startfokus «Fortsett gjennomgangen»), F8 åpner med fokus på overskriften, «Fullfør og lagre» → F1 med melding | 3.7b/3.8 | **Delvis OK** (Sebastian, 10.12.2026, e2ae060): alt bestått unntatt at Narrator ikke annonserte «Lagrer …». Lagringen fungerte, F1 med lagringsmelding. Se avvik A1. |

M6 gjelder avklaringene med Elias (se pkt. 4).

## 2. UX-gjennomgang av #58 (statisk, Sebastian, UX-ansvarlig) – utkast til godkjenning

Lest: `Oppsummering.tsx`, `ForkastGjennomgang.tsx`, `lagringsutfall.ts`, mot EXPERIENCE.md (flater F7/F8, handlinger, forklaringsmønster, primærknapp-regelen). Ikke gjort: visuell kontroll i nettleser, skjermleser (dekkes av M7).

Samsvar:
- Handlingsord er de vedtatte («Fullfør og lagre», «Forkast gjennomgang», «Fortsett gjennomgangen», «Forkast uten å lagre», «Tilbake til gjennomgangen»).
- Dialogtekst er ordrett lik EXPERIENCE.md: «Forkaste gjennomgangen? Forslagene og endringene du har gjort i gjennomgangen, går tapt. Ingen nye aktiviteter lagres.»
- Trygt valg er primærknapp og startfokus i forkastdialogen («Fortsett gjennomgangen»). Én primærknapp per flate i F8.
- «Fullfør og lagre» er utilgjengelig med synlig årsak (`aria-disabled` + `aria-describedby`), ikke grå uten forklaring.
- Lagringsutfall skiller lagret, bekreftet feil og usikkert utfall; usikkert utfall krever at planen hentes på nytt og at brukeren bekrefter før nytt forsøk (ingen dobbeltlagring).
- Overskriften i F8 får fokus ved inngang; `role="status"`/`role="alert"` finnes i DOM-en før teksten fylles.

Forslag (ikke blokkerende, ingen redesign):
1. Bekreft i nettleser at «Lagrer …» (`role="status"`) faktisk annonseres (M7).
2. De [FORELØPIG]-markerte tekstene i `Oppsummering.tsx` bør enten bekreftes eller får beholde merket; ingen endring nå.

Vurdering: **ingen konkrete rettelser kreves for UX-godkjenning, forutsatt at M7 er OK.** Godkjenning er Sebastians; dette er utkastet.

## 3. Avvik A1 (M7): «Lagrer …» ble ikke annonsert av Narrator – til Lars (eier av 3.7b)

**Observasjon (Sebastian):** I demo-modus leste ikke Narrator «Lagrer …» etter «Fullfør og lagre». Lagringen lyktes og F1 viste lagringsmelding.

**Analyse av koden (statisk, ingen kode endret, ingen nye tester kjørt)**, `client/src/fullforing/Oppsummering.tsx` i e2ae060:
- `<p role="status">` er alltid i DOM og får teksten «Lagrer …» mens fasen er `sender`. Mønsteret er riktig for en live region.
- `fullfor()` setter `sender`, kaller serveren, og kaller deretter `hentPlan()` og `onFullfort`, som forlater F8. I demo-modus tar dette millisekunder, og regionen avmonteres nesten umiddelbart. Narrator rekker da trolig ikke å lese en tekst som bare står noen titalls ms.
- Eksisterende testbevis (`tests/client/fullforing/oppsummering.test.tsx:284`) viser at teksten rendres, ikke at den annonseres. Annonsering lar seg ikke bevise i jsdom.
- «Lagrer …» er ikke et eget akseptansekriterium i epics eller EXPERIENCE.md (funnet ingen treff); den ble lagt til som review-patch («Ingen «Lagrer …»-tekst», spec 3.7b) og er [FORELØPIG].
- Utfallet annonseres uansett via lagringsmeldingen i F1 (Sebastian bekrefter at den vistes; om Narrator leste den opp er ikke registrert).

**Vurdering (utkast):** Mest sannsynlig en tidsartefakt ved rask lagring, ikke en brudd på akseptansekriterium. Ikke bevist; for å skille må Lars eller Sebastian teste med forsinket server, f.eks. via nettleserens nettverksbegrensning (Edge DevTools → Network → Slow 3G) og se om Narrator da leser «Lagrer …» mens F8 står.

**Forslag til Lars (hans avgjørelse):** (a) godta som kjent begrensning ved rask lagring, notert i testprotokollen, eller (b) bare om test med treg server også feiler: undersøk live-regionen. Ingen kodeendring foreslås før det er avklart. Sebastians endelige UX-godkjenning av #58 avventer dette.

**Åpent:** Leste Narrator lagringsmeldingen i F1? (Sebastian svarer.)

**Status A1 (10.12.2026, Sebastian):** Analysen er akseptert som foreløpig vurdering. Overføres til Lars via denne pakken for målrettet verifikasjon med treg nettverksforbindelse (Edge DevTools → Network → Slow 3G). Ingen kunstig forsinkelse i produksjonskoden uten faglig begrunnelse. M1–M6 godkjent; M7 delvis godkjent med A1 som eneste registrerte avvik. Sebastians endelige UX-godkjenning av #58 avventer A1.

**Verifikasjon A1 (11.12.2026, Lars Tellef Risøy):** Utført på integrasjonsbygget `184691b` (#58) i Edge med Narrator og nettverksprofilen 3G (`npm run demo`, port 3010). Observasjon (Lars' egen): Narrator annonserte lagring ved fullføring og leste opp «6 aktiviteter lagret» etter gjennomført lagring. Teksten «Lagrer …» er ikke registrert som separat observert.
- **Vurdering (Lars):** A1 bestått under forsinket lagring. Resultatet underbygger hypotesen om at den manglende annonseringen ved normal hastighet skyldes rask lagring, men årsaken er ikke endelig bevist.
- **Anbefaling (Lars):** A1 lukkes uten kodeendring, forutsatt Sebastians endelige UX-godkjenning.
- **Beslutning (Lars Tellef Risøy, 11.12.2026):** Sebastian Byfuglien (UX-ansvarlig) delegerte muntlig 11.12.2026 beslutningen om endelig UX-godkjenning av #58 til Lars. Delegasjonen er muntlig og ikke skriftlig bekreftet av Sebastian. På grunnlag av Sebastians manuelle kontroller M1–M7 (10.12.2026) og Lars' egen verifikasjon av A1 (11.12.2026) besluttet Lars:
  - A1 lukkes uten kodeendring.
  - M7 godkjennes med den dokumenterte begrensningen ved rask lagring (Narrator annonserte ikke «Lagrer …» ved normal hastighet; årsaken er ikke endelig bevist).
  - Lars gir endelig UX-godkjenning av #58 etter muntlig delegasjon fra Sebastian.
- **Hvem gjorde hva:** Sebastian gjennomførte M1–M7 og analysen av A1. Lars gjennomførte verifikasjonen av A1 og tok beslutningen. Sebastian har ikke selv gjennomført A1 eller gitt den endelige UX-godkjenningen.
- **Status:** Uavhengig Approve (Elias) på endelig head mangler. #58 er ikke merget.

## 4. Ikke lokalisert (ikke konstruert)

- **B2 fra #13:** Ikke dokumentert og ikke bekreftet gjennomført. Registreres ikke som bestått.
- **KI-logg fra byggeøkten 06.12:** Ikke lokalisert. Ingen retrospektiv logg er laget uten kildegrunnlag. (Merget, kontrollert logg for en annen 06.12-økt: `docs/ki-logg/2026-12-06-manuell-kontroll-pr13-14-17.md`, Lars.)

