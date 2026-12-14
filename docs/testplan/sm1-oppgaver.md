# SM-1: hele arbeidsflyten uten veiledning

Testplanen avsnitt 5. **Klart til bruk; ikke gjennomført.** KI-assistert materiell; testplaneieren (Lars) godkjenner før første økt. Rekkefølge, versjon og oppsett står i [fasilitatorguiden](ekstern-brukertest-fasilitatorguide.md).

## Til observatøren (vises ikke deltakeren)

- Start appen på forhånd i demo-modus mot en tom planfil (PowerShell, fra repo-roten):
  `Remove-Item "$env:TEMP\sm1.json" -ErrorAction SilentlyContinue; $env:DATA_FILE="$env:TEMP\sm1.json"; npm run demo`
- Legg `testdata/TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf` på skrivebordet. TEST-01 og TEST-03 spares til SM-4.
- Gi ingen hjelp. Be deltakeren si høyt hva de leter etter. Skriv ikke navn; bruk «Deltaker 1» eller «Deltaker 2».
- Skriv det du ser, ikke hva du tror deltakeren tenkte.

### Forventet resultat per oppgave (observatørens fasit)

| Oppgave | Fullført uten hjelp når … |
| --- | --- |
| 1 (UJ-1) | Dokumentet er lastet opp, hvert forslag er godkjent eller avvist, minst ett avvist, fullføringen er gjennomført, og de godkjente aktivitetene vises i årshjulet. Noter om deltakeren så på kildeutdraget, og hva de gjorde med forslag som manglet en dato eller var merket usikre. Demo-svaret har 12 forslag; noen kan ikke godkjennes uten at feltene fylles ut. |
| 2 (UJ-2) | «Skyteøvelse» er lagret som én aktivitet over to dager med merknad, flyttet en uke, og til slutt slettet etter bekreftelse. En aktivitet som kom fra dokumentet er redigert. |
| 3 (UJ-3) | Riktig måned er funnet (tell i appen etterpå: måneden med flest aktiviteter i 2026 etter deltakerens godkjenninger), neste år og tilbake, inn i måneden og videre til neste uten å gå om årsvisningen, en aktivitet åpnet med riktig ansvarlig, og tilbake til årsvisningen. |

**SM-1 er bestått bare når alle tre er fullført uten veiledning.** Etter ca. 5 minutter fast på ett punkt: gi minst mulig hint og før oppgaven som «ikke fullført uten hjelp».

## Oppgaver til deltakeren

Du er troppssjef og bruker et årshjul til å holde oversikt over troppens aktiviteter. Alt innholdet er oppdiktet.

### Oppgave 1: fra ordre til årshjul

Du har fått en ordre som ligger på skrivebordet. Få aktivitetene fra ordren inn i årshjulet. Kontroller forslagene mot det som står i ordren før du godtar dem. Minst ett forslag skal inn i planen, og minst ett skal ikke inn.

### Oppgave 2: endringer etter et møte

1. Legg inn «Skyteøvelse» 9.–10. november 2026. Velg kategori selv, sett ansvaret til «Troppssjefen» og noter at ammunisjon må bestilles.
2. En av aktivitetene fra ordren er flyttet én uke fram i tid. Velg en av dem, flytt den og skriv hvorfor.
3. Skyteøvelsen er flyttet til 16.–17. november. Oppdater planen.
4. Skyteøvelsen er avlyst. Fjern den fra planen.

### Oppgave 3: planleggingsmøte

1. Hvilken måned i 2026 har flest aktiviteter?
2. Sjekk om det er lagt inn noe i januar 2027, og gå tilbake til 2026.
3. Åpne måneden fra spørsmål 1. Åpne én aktivitet og si hvem som har ansvaret og når den er.
4. Gå videre til måneden etter, og deretter tilbake til oversikten over hele året.

## Registrering

| Felt | Verdi |
| --- | --- |
| Dato og klokkeslett | |
| Deltaker (rolle) | |
| Har vært med på utviklingen (ja/nei) | |
| Observatør | |
| Commit (`git rev-parse --short HEAD`) | |
| Node, operativsystem, nettleser med versjon | |
| Har deltakeren gjort C-5 eller SM-4 først (læringseffekt) | |

| Oppgave | Fullført uten hjelp (ja/nei) | Tid | Hvor deltakeren stoppet opp, feil og avvik |
| --- | --- | --- | --- |
| 1 (UJ-1) | | | |
| 2 (UJ-2) | | | |
| 3 (UJ-3) | | | |

**Samlet resultat (bestått / ikke bestått):**
