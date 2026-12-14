# Klargjøring 14.12: Safari-retest og ny ekstern C-5

**Status: klargjort, ikke gjennomført.** Dette dokumentet inneholder instruksjoner og tomme resultattabeller. Ingen resultat er ført. Resultater føres bare av den som faktisk utfører testen. Skrevet av en KI-økt (Claude Code) for Elias, 2026-12-14. Funksjonsfrys gjelder.

**Kandidat:** `origin/integrasjon/kandidat-1412`, commit `4087dc5` (Lars' bekreftede kandidat: 2657/2657 tester, typecheck og build grønne, sensorprøve 16/16, oppdatert README; rapportert av Lars, ikke kjørt på nytt her). Den inneholder `0a29262` (CSS-retting av pilotavvikene) og V2 (`71c1650`). Fanetittelen er fortsatt «Årshjul (arbeidstittel)» siden #88 ikke er besluttet.

## Del 1: Safari-retest (Elias, menneskelig)

### Oppsett (utført av KI-økten, bekreftet 14.12)

Separat worktree `~/G99-wt-kandidat-1412` på `4087dc5` (detached). `npm ci` og `vite build` gikk grønt på Node v24.22.3; demoserveren startet og svarte HTTP 200 på en testport. Ingen tester kjørt.

Start slik (eget vindu, la det stå åpent; egen port og egen planfil, så `data/plan.json` ikke røres):

```bash
cd ~/G99-wt-kandidat-1412
rm -f /tmp/safari-retest-plan.json
DATA_FILE=/tmp/safari-retest-plan.json PORT=3066 npm run demo
```

Åpne <http://127.0.0.1:3066> i **Safari**. Åpne F7 slik: opplast TEST-01, velg et forslag. Noter Safari-versjon (Safari › Om Safari) og vindusbredde før du begynner. Stopp med Ctrl+C. Rydd etterpå: `rm -f /tmp/safari-retest-plan.json`.

### S1–S3 (fra Sebastians retestpakke 14.12, «Safari-retest (Elias), macOS, på `4087dc5`»)

Last opp `testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx`, gå til gjennomgangen (F7) og velg et forslag.

| ID | Gjør | Forventet |
| --- | --- | --- |
| S1 | F7: åpne datovelgeren for sluttdato ved ca. 1440 px | Begge navigasjonspilene synlige og betjenbare |
| S2 | Skriv en ugyldig dato i sluttdatofeltet | Hele feilmeldingen leselig, ikke klippet |
| S3 | Se på kategorifeltet med «U – Utdanning og trening» | Hele teksten synlig |

Kjent og utsatt: kategorivalget kan fortsatt kuttes ved ca. 800 px (ikke en feil å melde som ny).

### Resultat (rapportert av Elias 14.12.2026, ført av KI-økten)

Resultatene er Elias' egne observasjoner, rapportert muntlig i chat. Ingen skjermbilder er lagret. Miljøopplysningene er oppgitt av Elias.

| Felt | Verdi |
| --- | --- |
| Testet commit | `4087dc5` (bekreftet mot worktreen `~/G99-wt-kandidat-1412`: `git rev-parse` viser `4087dc5`, arbeidstreet rent) |
| Tester | Elias Wahlquist Sønsteng |
| Safari | 18.6 (18621.3.11.19.1, 18621) |
| macOS | 13.7.8 (22H730) |
| Skjerm | 13,3 tommer, 2560 × 1600 |
| Viewport | **1441 × 772 CSS-piksler**, målt direkte i Sambandet med nettinspektøren i separat vindu. Erstatter en tidligere oppgitt måling på 1441 × 272 px, som var feil |
| S1 – navigasjonspiler i sluttdato-datovelgeren | Bestått, ingen observerte avvik |
| S2 – feilmelding ved ugyldig sluttdato | Bestått, ingen observerte avvik |
| S3 – «U – Utdanning og trening» i kategorifeltet | Bestått, ingen observerte avvik |
| Kjent og utsatt begrensning | Kategorivalget kan fortsatt kuttes ved ca. 800 px; ikke testet i denne kjøringen |
| Skjermbilder | Ingen lagret |
| Leveranseblokkerende feil | Nei, ingen observert |

**Dekning:** testen dekker S1–S3 fra Sebastians retestpakke på ett viewport (1441 × 772). Den dekker ikke smalere viewport, og at redigering og lagring fortsatt fungerer er ikke ført som testet her. Pilotavvikene P-1 og P-2 (intern pilot 13.12) kan dermed føres som **rettet i Safari ved ca. 1440 px på `4087dc5`**, ikke ved 800 px.

Ved leveranseblokkerende feil: meld til Sebastian og Lars' vindu A. Ingen parallell CSS-implementering.

## Del 2: Ny ekstern C-5 (observatør: Elias; deltaker: ny person utenfor gruppen)

### Kloning og avvik (avklart med Lars 14.12)

Lars har godkjent kandidat `4087dc5` til ny ekstern C-5 (`c5-sm4-okt-4087dc5.md`, kommentar på #30). Deltakeren bruker en **ren klone** og bytter deretter gren:

```bash
git clone https://github.com/IBE160-2026/G99-byfuglien-risoy-sonsteng.git
cd G99-byfuglien-risoy-sonsteng
git switch integrasjon/kandidat-1412
git log -1   # skal vise 4087dc5
```

**Dette føres som avvik fra en vanlig klone av `main`:** README beskriver kloning av `main`, så branchbyttet er en muntlig/skriftlig tilleggsinstruks. Testen skiller derfor mellom (a) selvstendig gjennomføring etter at testversjonen er klargjort og (b) full oppfyllelse av det opprinnelige README-kriteriet (ren klone av `main`, bare README). Testen må ikke presenteres som ordinær oppstart fra `main`. Lars vurderer formell kravoppfyllelse.

Det opprinnelige C-5-forsøket (13.12, `c5-resultat-2026-12-13.md`) er **ikke bestått** for selvstendig oppsett og beholdes uendret; dette er et nytt forsøk i tillegg.

Andre forutsetninger: C-5-skjemaet `docs/etterproving/c5-demo-fra-ren-klone.md` ligger i #30 (ikke på `main`); bekreft at deltakerens maskin ikke har `.env` eller `ANTHROPIC_API_KEY`; ingen resultater føres før en faktisk ekstern deltaker har gjennomført testen.

### Observatørinstruks

Deltakeren leser bare README og gjør oppgavene selv. Observatøren sier ingenting om terminal eller teknikk før deltakeren har sittet fast; all veiledning føres med klokkeslett. Ni steg, med resultat per steg (OK / OK med hjelp / stopp):

1. Klone repoet. 2. `npm ci`. 3. Starte demomodus (`npm run demo`). 4. Åpne appen. 5. Laste opp `testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx`. 6. Gjennomgå forslag. 7. Godkjenne minst ett. 8. Fullføre. 9. Se aktiviteten i årshjulet.

### Registrering (fylles ut under og etter testen)

| Felt | Verdi |
| --- | --- |
| Testperson (rolle, utenfor gruppen ja/nei) | |
| OS / Node-versjon | |
| Nettleser og versjon | |
| Eksakt commit (`git rev-parse HEAD` etter kloning) | |
| Ren klone (ja/nei) | |
| Maskin uten gruppens nøkler (ja/nei) | |
| Tid fra kloning til første sidevisning | |
| Total tidsbruk | |
| Steg 1–9 (resultat) | |
| Veiledning gitt (tidspunkt og innhold) | |
| Faktiske stopp og feil | |

Rapporter resultatet umiddelbart til Lars' vindu C (SM-2). Teknisk sensorprøve 16/16 erstatter ikke denne testen.
