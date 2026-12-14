# Klargjøring 14.12: Safari-retest og ny ekstern C-5

**Status: klargjort, ikke gjennomført.** Dette dokumentet inneholder instruksjoner og tomme resultattabeller. Ingen resultat er ført. Resultater føres bare av den som faktisk utfører testen. Skrevet av en KI-økt (Claude Code) for Elias, 2026-12-14. Funksjonsfrys gjelder.

**Kandidat:** `origin/integrasjon/kandidat-1412`, commit `4087dc5` (Lars' rapporterte integreringskandidat; ikke kontrollert mot nyere status av KI-økten utover at grenen fortsatt står på `4087dc5` 14.12). Den inneholder `0a29262` (CSS-retting av pilotavvikene) og V2 (`71c1650`). Fanetittelen er fortsatt «Årshjul (arbeidstittel)» siden #88 ikke er besluttet.

## Del 1: Safari-retest (Elias, menneskelig)

### Oppsett (utført av KI-økten, bekreftet 14.12)

Separat worktree `~/G99-wt-kandidat-1412` på `4087dc5` (detached). `npm ci` og `vite build` gikk grønt på Node v24.22.3; demoserveren startet og svarte HTTP 200 på en testport. Ingen tester kjørt.

Start slik (eget vindu, la det stå åpent; egen port og egen planfil, så `data/plan.json` ikke røres):

```bash
cd ~/G99-wt-kandidat-1412
rm -f /tmp/safari-retest-plan.json
DATA_FILE=/tmp/safari-retest-plan.json PORT=3066 npm run demo
```

Åpne <http://127.0.0.1:3066> i **Safari**. Noter Safari-versjon (Safari › Om Safari) og vindusbredde før du begynner. Stopp med Ctrl+C. Rydd etterpå: `rm -f /tmp/safari-retest-plan.json`.

### S1–S3 (KI-økten har satt navnene; kontroller at de samsvarer med Lars' S1–S3 hvis han har egne)

Forslag fra mandatet. Last opp `testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx`, og åpne gjennomgangen (F7) med et forslag valgt.

**S1 – Kalender-popover (P-1).** Åpne kalenderen under *Sluttdato*. Kontroller: hele kalenderen er synlig, ikke klippet mot høyre; neste-måned-pilen er synlig og kan klikkes; sett sluttdato før startdato og kontroller at feilmeldingen «sluttdato er før startdato» er helt synlig.

**S2 – Start- og sluttdato ved ca. 1440 px.** Vindusbredde ca. 1440 px: startdato og sluttdato står side om side uten klipping eller overlapp (jf. commit `b7e8186`).

**S3 – Kategorifelt (P-2) og smalere visning.** Velg «U – Utdanning og trening»: hele teksten er synlig i det lukkede feltet. Gjenta S1 og S3 ved en smalere bredde (f.eks. 1024 og 800 px). Ved 800 px er det tidligere målt (Edge, ikke Safari) at det lukkede kategorivalget kan kuttes; noter faktisk resultat. Kontroller til slutt at redigering og lagring fungerer: rediger et forslag, godkjenn, fullfør og lagre, og se aktiviteten i årshjulet.

### Resultat (fylles ut av Elias)

| Felt | Verdi |
| --- | --- |
| Testet commit | `4087dc5` (bekreft) |
| Safari-versjon | |
| macOS-versjon | |
| S1 resultat / viewport | |
| S2 resultat / viewport | |
| S3 resultat / viewporter | |
| Redigering og lagring fungerer | |
| Skjermbilder (filnavn) | |
| Leveranseblokkerende feil (ja/nei, beskrivelse) | |

Ved leveranseblokkerende feil: meld til Sebastian og Lars' vindu A. Ingen parallell CSS-implementering.

## Del 2: Ny ekstern C-5 (observatør: Elias; deltaker: ny person utenfor gruppen)

### Avvik som må avklares før testen

1. **README kloner `main`.** README (kandidaten, linje 60) sier `git clone https://github.com/IBE160-2026/G99-byfuglien-risoy-sonsteng.git`, som gir `main`, ikke integreringskandidaten. En deltaker som følger README selvstendig får altså `main` til kandidaten er merget. Enten testes `main` etter Lars' integrering (anbefalt, det er det sensor får), eller deltakeren får beskjed om å kjøre `git checkout integrasjon/kandidat-1412` etter kloningen; da er det ikke lenger ren «bare README», og avviket må føres.
2. **Oppdatert README:** Lars må bekrefte at README på testversjonen er den oppdaterte (kandidaten har README-commits fra #74/review 4.2; #30 og #74 er ikke merget).
3. **C-5-skjemaet** `docs/etterproving/c5-demo-fra-ren-klone.md` ligger i #30 (ikke på `main`); fyll det ut ved siden av dette dokumentet. Tidligere C-5 (13.12) står uendret i `c5-resultat-2026-12-13.md` og er formelt ikke oppfylt for selvstendig oppsett.
4. **Maskin uten gruppens nøkler:** bekreft at det ikke finnes `.env` eller `ANTHROPIC_API_KEY` på deltakerens maskin.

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
