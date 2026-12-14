# SM-4: resultat – sammenligning med Excel

**Dato:** 14.12.2026  
**Status:** Gjennomført intern sammenligningstest med metodeavvik. Råresultater foreligger; KI-assistert feiltelling avventer menneskelig fagkontroll. Ikke en uavhengig ekstern brukertest.

## 1. Metadata og grunnlag

- Deltaker: én intern deltaker, medlem av utviklingsgruppen og UX-ansvarlig (Sebastian Byfuglien).
- Observatør: ingen uavhengig observatør; deltakeren registrerte egen tid og observasjoner. ChatGPT ga prosedyreveiledning og etterfølgende KI-assistert opptelling.
- Tidligere kjennskap: deltakeren kjenner Sambandet og har tidligere brukt TEST-01 i UX-testing. Testopplegget, fasitens aktivitetsantall og demo-svarets avgrensning har tidligere vært omtalt i samtalen. Tidligere gjennomlesing av selve fasiten eller TEST-03 er ikke bekreftet.
- Testgrunnlag: `4087dc57bb166e92c0d7d3361a60c05b62209977` (`4087dc5`), `integrasjon/kandidat-1412`, ifølge lokal oppstartsrapport og kontroll av GitHub-grenen ved klargjøring.
- Miljø: Windows 11, lokal demo på port 3013, separat tom planfil ved oppstart. Node-versjon, Excel-versjon, nettleser og nettleserversjon for denne testen er ikke oppgitt.
- Resultatfiler: `sm4-excel-resultat.xlsx.csv` (semikolonseparert CSV, UTF-8 med BOM) og `sm4-plan.json` (11 lagrede aktiviteter). Opprinnelige filer er beholdt uendret. Anonymisert faglig resultat kan publiseres; råfiler oppbevares utenfor repoet.
- Metode: `docs/testplan/sm4-sammenligning.md` på kandidaten; fasitversjon 0.3, faglig godkjent av Lars 06.12.2026. `docs/testplan/sm4-fasit-ark.md` og de autoritative `testdata/eval/FIKTIV-TEST-01.fasit.json` / `FIKTIV-TEST-03.fasit.json` er brukt. Ved avvik gjelder JSON-fasiten.
- Tellere: ChatGPT som beslutningsstøtte. Menneskelig kontroll av matchinger og opptelling: avventer Sebastian og Lars; ingen signaturer er registrert.

## 2. Gjennomføring

Samme deltaker gjennomførte først Excel med `TEST-01_EXREG_FROSTLYS_FIKTIV.docx`, deretter Sambandet i demo-modus med `TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx`. Vedtatt oppgave er å lage en komplett aktivitetsplan med tittel, startdato, sluttdato, kategori og ansvarlig, eventuelt merknader. I appen skal forslag kontrolleres og eventuelle mangler suppleres manuelt. Tidtakingen skulle starte ved åpning av dokumentet og stoppe når deltakeren vurderte planen som ferdig. Tidene er selvrapportert; eksakte klokkeslett og uavhengig tidskontroll foreligger ikke. Begge resultatfiler er mottatt etter gjennomføringen. Det er ikke dokumentert at deltakeren brukte fasiten under selve testen; fasitkontrollen ble foretatt etterpå. Ingen modellkall inngår i demo-testen.

**Metodeavvik:** Sebastian var deltaker, ikke observatør som planlagt. Ekstern uavhengighet og blindhet er derfor ikke oppfylt. Resultatet er en intern, eksplorativ sammenligning; gruppen må vurdere hvorvidt dette er tilstrekkelig for SM-4, eller om ekstern test gjenstår. Metode og kriterier skal ikke omskrives i ettertid.

## 3. Registrerte råresultater og observasjoner

| Deltaker | Rekkefølge | Metode | Dokument | Tid (min:sek) | Manglende | Overflødige | Duplikater | Feil felt | Merknad |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Intern 1 | 1 | Excel | TEST-01 | 13:54 | 8 | 0 | 0 | 9 | 1 U-rad; opptelling foreløpig |
| Intern 1 | 2 | Sambandet | TEST-03 | 05:19 | 5 | 2 | 0 | 2 | 0 selvstendige U-rader etter foreløpig matching; opptelling foreløpig |

Deltakerens rapporterte observasjoner (ordrett):

- Excel: «Det tar lengre tid og det er rom for å gjøre feil avhengig av hvor lang tid man benytter på å analysere. Når man skriver ned er det avhengig av den som vurderer og kompetansen om det er vesentlig informasjon.»
- Sambandet: «Effektiv tidsbruk. Ett forslag som ikke ble godkjent da det ikke var definert i ordren når det skulle gjennomføres. Dette kan komme som en avklaring og det bidras til å definere uavklarte punkter. Etter kontroll av opo stemmet resten overens. Brukeropplevelsen er tilfredstillende.»

Excel: eventuell hjelp og tekniske stopp er ikke oppgitt. Sambandet: ingen hjelp eller tekniske problemer oppgitt. Prosedyreveiledning ble gitt av ChatGPT før forsøkene; ingen KI-hjelp med selve innholdet i aktivitetsplanene er rapportert. Utsagnet om at resten stemte overens er deltakerens egen vurdering, ikke en fasitkontroll. Demo-forslaget om gjenstående MÅ-utdanning (C19) har manglende datoer og er ikke lagret; dette samsvarer med beskrivelsen av det avviste forslaget, men identiteten til det avviste forslaget er ikke særskilt bekreftet av deltakeren.

## 4. Telleregler

- Manglende: tellende fasitaktivitet uten treff i resultatet.
- Overflødig: registrert aktivitet uten treff i fasiten, heller ikke i en U-rad.
- Duplikat: samme fasitaktivitet registrert mer enn én gang.
- Feil felt: ett per feil i startdato, sluttdato, kategori eller ansvarlig. Tittel brukes for matching, ikke som egen feilkategori. Dokumenterte alternativer godtas.
- U-rader: mangler obligatorisk informasjon i fasiten. Holdes utenfor manglende og feil felt for begge metoder; registrer forekomst og verdier uten grunnlag i fasiten separat.
- Excel-kategoriene er normalisert semantisk til koder: øvelse/Øvelse → Ø, Møter → M, Materiell → L, Personell → P. Aktivitetstitler matches etter meningsinnhold. KP-adjutant godtas foreløpig som Adjutant. TRSJ/TRSJT er ikke automatisk likestilt med Tropp Alfa eller Adm.bef. Disse vurderingene må godkjennes av testplaneieren.

## 5. Excel – sporbar feiltelling

| Resultatrad | Fasit-ID | Vurdering | Feil felt |
| --- | --- | --- | ---: |
| Øvelse Frostlys | A1 | Ansvarlig Kp-sjef og TRSJ, fasit Tropp Alfa | 1 |
| Backbrief | A3 | Ansvarlig TRSJ, fasit Tropp Alfa | 1 |
| Kontroll kursmateriell | A4 | Begge datoer 09.02.2207, fasit 09.02.2027 | 2 |
| Orientering fra ledelsen | A6 | Foreløpig semantisk treff; ansvarlig KP-sjef, fasit Kursleder | 1 |
| Samarbeidstrening i troppsrammen | A8 | Kategori Ø mot U; ansvarlig TRSJ mot Tropp Alfa | 2 |
| Vedlikehold og levering av kursmateriell | A12 | Ansvarlig TRSJT mot Adm.bef | 1 |
| Økonomioversikt | A15 | Kategori P mot F; KP-adjutant godtas foreløpig | 1 |
| Tilrettelegging kurs | A17 (U) | Foreløpig semantisk treff; sluttdato 16.02.2027 er ikke gitt i fasiten; ansvarlig Kursleder avviker fra Tropp Alfa. Ingen ordinære feltfeil telles. | – |
| **Sum** | | | **9** |

Manglende tellende aktiviteter (8 av 15): A5 Deltakerregistrering; A7 Utdanning i bekledning og egenomsorg; A10 Avslutningsoppstilling; A11 Evaluering av øvelsen; A13 Levere oversikt over kursmateriell; A14 Levere skriftlige erfaringer; A16 Oppfølgende gjennomgang av kursmateriell; A19 Sosial samling.

U-rader (5 i fasiten): A2, A9, A17, A18 og A20. Én er foreløpig representert (A17); fire er ikke representert, uten ordinær feilføring. Sluttdatoen i A17-resultatet er ikke dokumentert i fasiten; det er ikke fastslått om deltakeren gjorde en bevisst antakelse eller annet. Ingen overflødige rader eller duplikater etter foreløpig matching. 8 lagrede rader = 7 tellende treff + 1 U-rad.

## 6. Sambandet – sporbar feiltelling

| Resultatrad | Fasit-ID | Vurdering | Feil felt |
| --- | --- | --- | ---: |
| Instruktør- og koordineringsmøte | C2 | Alle fire felt samsvarer | 0 |
| Utarbeide dagsprogram, leksjonsplan og pakkplan | C5 | Kategori F mot M | 1 |
| Vinterutdanning uke 49 | C1 | Alle fire felt samsvarer | 0 |
| Troppenes oppdrag ved vinterutdanningen | – | Foreløpig overflødig; generelt gjennomføringsoppdrag er oppført blant `ikke_aktiviteter` i JSON-fasiten. Merknadene omfatter C10 og C14, men er ikke selvstendige aktivitetsrader. | – |
| Avklare funksjoner som må ivaretas under gjennomføringen | C7 | Kategori F mot M | 1 |
| Melde deltakere til Utd.bef | C10 | Alle fire felt samsvarer | 0 |
| KTS av personlig vinterutrustning | C11 | Alle fire felt samsvarer | 0 |
| Risikovurdering til godkjenning | C9 | Semantisk treff; alle fire felt samsvarer | 0 |
| Rapportere gjennomførte leksjoner | C12 | Alle fire felt samsvarer | 0 |
| Legge frem samlet status for Sjef ØVKP | C6 | Semantisk treff; alle fire felt samsvarer | 0 |
| Personlig klargjøring | – (mulig C20 U) | Foreløpig overflødig: ikke entydig samme aktivitet som kontroll av personlig utrustning. Dersom Lars godtar C20-match, føres den separat som U-rad; ansvarlig Den enkelte er ikke oppgitt i fasiten. | – |
| **Sum** | | | **2** |

Manglende tellende aktiviteter (5 av 14): C3 Beslutningspunkt om utendørsdel; C4 Kartlegge vinterinstruktører; C8 Avklare undervisningsområde; C13 Forpleining med matpakker; C15 Re-KTS og erfaringsgjennomgang.

U-rader (6 i fasiten): C14, C16, C17, C18, C19 og C20. Ingen selvstendige U-rader etter foreløpig matching. C14 omtales i merknad til en annen aktivitet; merknader teller ikke som egne aktivitetsrader. C19 er ikke lagret. C20 er et mulig tvilstilfelle, se tabellen. «Personlig klargjøring» har fått ansvarlig Den enkelte selv om dette feltet mangler i det tilsvarende demo-forslaget; dette er en verdi uten dokumentert grunnlag i fasiten dersom aktiviteten matches til C20. Ingen duplikater etter foreløpig matching. 11 lagrede rader = 9 tellende treff + 2 overflødige.

## 7. Samlet vurdering

| Målepunkt | Excel | Sambandet |
| --- | ---: | ---: |
| Tid i sekunder | 834 | 319 |
| Antall resultataktiviteter | 8 | 11 |
| Tellende fasitaktiviteter | 15 | 14 |
| Treff på tellende fasitaktiviteter | 7 | 9 |
| Dekningsgrad (treff / tellende fasit) | 46,7 % | 64,3 % |
| Manglende | 8 | 5 |
| Overflødige | 0 | 2 |
| Duplikater | 0 | 0 |
| Feil felt | 9 | 2 |
| Sum av ordinære feilkategorier | 17 | 9 |

- Tidsforskjell: 834 − 319 = 515 sekunder = 8 min 35 sek. Reduksjon: 515 / 834 = 61,8 % (avrundet).
- Foreløpig feilforskjell: 17 − 9 = 8; 8 / 17 = 47,1 % færre registrerte feil. Summen er et deskriptivt mål, ikke en vektet kvalitetsindeks. U-rader er ikke inkludert.
- Dekningsforskjell: 17,6 prosentpoeng (avrundet). Treff betyr at en aktivitet er representert, ikke nødvendigvis at alle obligatoriske felt er riktige.
- Dersom C20 godtas som U-treff, blir Sambandets opptelling 1 overflødig, 1 U-rad og 8 ordinære feil; de 5 manglende og 2 feltfeilene endres ikke. Hovedopptellingen beholdes inntil faglig avklaring. Også Excel-matchene A6/A17, KP-adjutant og ansvarsnivå må kontrolleres.

**Hypotese (ikke beståttgrense):** Sambandet gir kortere tidsbruk enn Excel uten flere feil. Hypotesen støttes av de rapporterte tidene og den foreløpige opptellingen i denne interne gjennomføringen. Begge metodene ga imidlertid mangelfulle planer, og Sambandet hadde to overflødige aktiviteter etter foreløpig matching. Testen viser hvorfor aktiv kildekontroll og manuell supplering er nødvendig, også når KI-støttede forslag oppleves effektive.

**Begrensninger:** Én intern deltaker med betydelig app- og prosjektkjennskap, tidligere eksponering for TEST-01 og testgrunnlaget, ingen uavhengig observatør, selvrapportert tid, mulig lærings-/rekkefølgeeffekt, ulike dokumenter med forskjellige antall tellende aktiviteter og potensielt ulik vanskelighetsgrad, forhåndsdefinerte demo-svar (ikke en aktiv språkmodell), KI-assistert fasit og opptelling, ufullstendige miljøopplysninger. Tidsforskjellen kan ikke tilskrives appen alene, og resultatene kan ikke generaliseres til eksterne brukere eller brukes som måling av modellkvalitet (SM-3).

## 8. Kontroll og videre behandling

- Sebastian bekrefter rapporterte tider, observasjoner og at innsendte filer er de opprinnelige resultatfilene; ytterligere miljøopplysninger føres bare dersom de faktisk kan dokumenteres.
- Lars som testplaneier kontrollerer telleregler, semantiske matchinger, U-rader, kategorinormalisering og de foreløpige tallene. Ingen signatur eller godkjenning er registrert på hans vegne.
- Gruppen avklarer metodeavviket og formell status for SM-4. Ikke marker ekstern brukertest eller et krav om uavhengig deltaker som bestått på dette grunnlaget.
- Etter menneskelig kontroll: henvis til dette resultatet fra eksisterende SM-4-dokumentasjon og relevante testplan-/SM-2-artefakter, uten å endre historiske krav eller testprotokoll. Koordiner med Lars (#51). Behold råfiler utenfor repoet, ikke publiser lokale plandata som produktdata.
- KI-assistert veiledning og opptelling loggføres etter prosjektreglene med faktiske prompter og menneskelig kontroll; ikke konstruer samtalehistorikk.

**Kontrollstatus:** REVIEW – faktisk intern gjennomføring dokumentert, faglig kontroll av opptelling og metodeavvik gjenstår.
