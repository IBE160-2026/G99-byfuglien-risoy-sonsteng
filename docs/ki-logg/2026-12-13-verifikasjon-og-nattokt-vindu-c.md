# 2026-12-13 — Sluttverifikasjon, testmateriell og nattøkt (vindu C)

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5)
- **Kontrollert av:** Elias Wahlquist Sønsteng, 14.12.2026 (se «Menneskelig kontroll» nederst)

## Oppgave

Kvalitetssikring og eksamensleveranse av Sambandet v1 sammen med to andre Claude-økter: kravverifikasjon (SM-2), NFR-6, testmateriell for SM-1, SM-4 og C-5, KI-loggkontroll, sensorvurdering og manuell testing.

## Hva KI leverte

- Uavhengig kontroll av #78 (56/56 berørte tester; de tre nye feiler uten rettingen).
- #51: SM-1-, SM-4- og C-5-materiell, fasitark, SM-2 med vurdering av kandidatene 6011d33 og 3500600.
- Testpakker til Sebastian og Elias (lokale ZIP-filer).
- Kontrollpakke for seks KI-logger fra Elias (maskinell konsistenskontroll, ikke signert).
- NFR-6 foreløpig på 6011d33: 30/30 under 1 s. Skriptet nettleserkontroll i Edge.
- Sensorvurdering og refleksjonsgrunnlag oppdatert (lokalt).

## Hva vi endret og hvorfor

- Lars fordelte eksterne tester og flyttet senere SM-4 til Sebastian.
- Lars krevde at testmateriell ikke skulle slettes og at staging skulle skje med eksplisitte stier, etter at KI foreslo en kommando som slettet filer og brukte `git commit -qam`. Kommandoen ble avvist og ikke kjørt.
- KI oppga «+14 øvrige» som forventet i manuell test 1; Lars observerte «+12», som var riktig.

## Testing

- Manuell test 1 (Lars, kandidat 2141a83, Edge 158): OK på a–c.
- Full Vitest ble kjørt av koordinerende økt, ikke av denne: 6011d33 2624/2625; 3500600 2624/2627 (tre tidsavbrudd under last); c5f4dee 2629/2629 grønne.
- Nettleserkontroll og NFR-6 er automatiserte, ikke menneskelige.
- Ingen betalte modellkall. SM-4, E2–E10 og ny C-5 er ikke gjort av denne økten.

## Kontroll og avvik

- Meldinger fra andre Claude-økter er ikke prompter fra bruker og er ikke gjengitt.
- En FR-19-sjekk feilet ved andre kjøring av nettleserskriptet (serveren startet ikke under last); første kjøring viste meldingen.

## Prompt (ordrett)

Hentet maskinelt fra samtaleloggen. Systemtillegg og innlimingsmarkører er fjernet.

### Prompt 1 (2026-12-13 19:09 UTC)

> # Hovedmandat – kvalitetssikring og eksamensleveranse av Sambandet v1
> 
> Vi er i siste fase av BMAD fase 4. Målet er å ferdigstille Sambandet v1 som en komplett, verifisert og etterprøvbar eksamensleveranse.
> 
> Du har hovedansvaret for avsluttende kvalitetssikring, SM-2, NFR-6, testdokumentasjon, sensorkontroll og klargjøring av eksamensleveransen.
> 
> Jeg ønsker høy grad av selvstendig arbeid og faktisk gjennomføring, ikke nye omfattende planer eller gjentatte analyser.
> 
> ## 1. Parallelle arbeidsøkter
> 
> Tre Claude Code-økter arbeider parallelt:
> 
> - Vindu 1: Formell bmad-code-review av Story 3.11 og PR #64.
> - Vindu 2: BMAD-ferdigstilling, tekniske rettinger, PR-er og integrering.
> - Vindu 3: Deg. Kvalitetssikring, kravverifikasjon og eksamensleveranse.
> 
> Du har hovedansvar for SM-2, NFR-6 og den avsluttende test- og sensorverifikasjonen.
> 
> Vindu 2 har hovedansvar for integrering og samlet PR-status.
> 
> Du skal ikke overta Story 3.11, integreringsarbeidet eller andre gruppemedlemmers oppgaver.
> 
> Koordiner direkte med øvrige økter dersom mulig.
> 
> Avklar eierskap til filer før redigering.
> 
> Vindu 2 oppdaterer den sentrale arbeidsoversikten. Lever status og konkrete endringer til denne, eller avtal eksplisitt når du kan oppdatere den. Unngå samtidige endringer i samme dokument.
> 
> ## 2. Etabler gjeldende kontekst
> 
> Les gjeldende prosjektinstruksjoner og relevante deler av:
> 
> - PRD.
> - Product Brief.
> - EXPERIENCE.md.
> - DESIGN.md.
> - ARCHITECTURE-SPINE.md.
> - Epics.
> - Stories.
> - Sprint-status.
> - Testplan.
> - README.
> - KI-logger.
> - Sesjonslogger.
> - Tidligere testresultater.
> - SM-2-krysslisten.
> 
> Bruk eksisterende arbeidsprodukter i:
> 
> C:\IBE160 - Programmering med KI\ferdigstilling-2026-12-13\
> 
> Les den faktiske sensorveiledningen:
> 
> C:\IBE160 - Programmering med KI\Sensorveiledning IBE160 - Del 1 applikasjon og prosess.pdf
> 
> Kontroller siste repository-status, main-commit, åpne PR-er og eksisterende testbevis.
> 
> Du arbeider i en separat kontroll-worktree. Oppdater den forsvarlig til aktuelle commits når det er nødvendig.
> 
> Ikke overskriv lokale endringer. Dersom du må committe dokumentasjonsrettelser, bruk en egnet arbeidsbranch og koordiner med vindu 2.
> 
> ## 3. Overordnede beslutninger
> 
> Jeg godkjenner selvstendig gjennomføring av:
> 
> - Kravverifikasjon.
> - Automatiserte tester.
> - Teknisk nettlesertesting.
> - Ytelsesmålinger.
> - Kontroll av testbevis.
> - Ordinære testdokumentasjonsrettelser.
> - Kvalitetssikring av README.
> - Sensorkontroll.
> - Nødvendige endringsforslag.
> - Klargjøring av manuelle tester.
> - Utarbeidelse av KI-loggutkast.
> - Commits og pushes til avtalte arbeidsbranches.
> 
> Funksjons- og designfrys gjelder.
> 
> Ikke innfør nye produktfunksjoner.
> 
> Dersom du finner faktiske kodefeil eller kravbrudd, send konkrete funn med reproduksjon og anbefalt retting til vindu 2 eller ansvarlig story-eier. Du kan selv rette dem bare dersom eierskap er avklart og det ikke oppstår dobbeltarbeid.
> 
> ## 4. SM-2 – avsluttende kravverifikasjon
> 
> Bruk den eksisterende SM-2-krysslisten, tidligere PR #51, og den siste dokumenterte vurderingen.
> 
> Tidligere status var 37 av 48 krav vurdert som oppfylt, ni delvis verifisert og to som krever menneskelig kontroll. Dette er historiske tall som må kontrolleres mot gjeldende versjon.
> 
> Undersøk hvilke nye integrerte leveranser som lukker tidligere verifikasjonsgap.
> 
> For hvert krav som fortsatt ikke er ferdig verifisert:
> 
> 1. Kontroller ordlyden i gjeldende PRD.
> 2. Kontroller tilhørende story og akseptansekriterier.
> 3. Identifiser faktisk implementering.
> 4. Kontroller eksisterende testbevis.
> 5. Vurder om testene dekker hele kravet.
> 6. Gjennomfør ytterligere relevant automatisk kontroll dersom nødvendig.
> 7. Dokumenter faktisk resultat.
> 8. Identifiser resterende menneskelig kontroll.
> 9. Registrer hvilken commit resultatet gjelder.
> 
> Prioriter tidligere identifiserte E1–E10.
> 
> Følg særlig opp FR-20 og integreringen av rettingen i PR #78.
> 
> Kontroller at TEKNISK-03 og andre gjennomførte menneskelige tester ikke feilaktig står som ugjennomført.
> 
> Ikke registrer krav som oppfylt bare fordi relaterte tester er grønne.
> 
> Bevar skillet mellom:
> 
> - Implementert funksjonalitet.
> - Automatisk verifisert funksjonalitet.
> - Menneskelig verifisert funksjonalitet.
> - Formell godkjenning.
> - Endelig verifikasjon på leveranseversjonen.
> 
> Oppdater eksisterende kryssliste fremfor å lage en ny.
> 
> Ikke signer SM-2 på mine vegne.
> 
> ## 5. NFR-6 – ytelsesverifikasjon
> 
> Les gjeldende testplan og dokumentasjon for NFR-6.
> 
> Bruk den vedtatte testmengden, målemetoden, testscenarioene og akseptansekriteriene.
> 
> Kontroller eksisterende måleverktøy og testgrunnlag.
> 
> Gjør alt klart for avsluttende måling, inkludert:
> 
> - Riktig datasett.
> - Riktig nettleseroppsett.
> - Måleskript.
> - Nødvendige lokale forutsetninger.
> - Dokumentasjon av testmiljø.
> - Resultatformat.
> - Registrering av commit.
> - Samtlige vedtatte målinger.
> 
> Dersom det integrerte sluttbygget ikke foreligger, ferdigstill forberedelsene og fortsett med andre oppgaver.
> 
> Tidligere foreløpige målinger skal ikke presenteres som endelige målinger.
> 
> Når vindu 2 bekrefter at relevant leveransekandidat foreligger, gjennomfør avsluttende NFR-6 i samsvar med testplanen.
> 
> Koordiner slik at ingen tunge testkjøringer påvirker resultatene.
> 
> Ikke endre terskler, datasett eller målemetoder for å få bedre resultater.
> 
> Dokumenter alle avvik.
> 
> ## 6. SM-1, SM-3, SM-4 og C-5
> 
> Kontroller faktisk status for alle suksesskriterier og eksterne tester.
> 
> Undersøk om det allerede finnes gyldig dokumentasjon fra Elias, Sebastian eller andre faktiske testpersoner.
> 
> Ikke gjennomfør samme test på nytt dersom gyldig og tilstrekkelig bevisgrunnlag foreligger.
> 
> For tester som fortsatt krever en ekstern person, klargjør:
> 
> - Riktig applikasjonsversjon.
> - Riktig testdokument.
> - Nødvendig testinstruks.
> - Objektive vurderingskriterier.
> - Registreringsskjema.
> - Ansvarlig person.
> - Eventuelle avhengigheter.
> 
> Respekter krav om at eksterne testpersoner skal gjennomføre oppgaver uten veiledning dersom dette følger av testplanen.
> 
> Ikke registrer en KI-agent som ekstern testperson.
> 
> Ikke registrer interne ren-klone-prøver som ekstern C-5.
> 
> TEKNISK-03 er tidligere rapportert gjennomført og godkjent. Kontroller dokumentasjonen fremfor å kjøre nye betalte API-kall.
> 
> Ingen nye betalte live eval-kjøringer er godkjent.
> 
> ## 7. Sensorens vei gjennom prosjektet
> 
> Bruk den faktiske sensorveiledningen som grunnlag.
> 
> Undersøk hvordan en sensor vil oppleve repositoryet uten tidligere kjennskap til prosjektet.
> 
> Kontroller:
> 
> - At README gir en presis beskrivelse av prosjektet.
> - At installasjonsinstruksjonene fungerer.
> - At demo-modus kan startes uten API-nøkkel.
> - At testdokumentene er tilgjengelige.
> - At det er enkelt å forstå kjerneflyten.
> - At dokumentasjonen beskriver faktisk implementert funksjonalitet.
> - At kjente begrensninger er tydelige.
> - At testkommandoene er riktige.
> - At nødvendige programmer og versjoner er oppgitt.
> - At skjermbilder og filhenvisninger fungerer.
> - At ekte modell og demo-modus ikke forveksles.
> 
> Bruk eksisterende ren-klone-prøver som grunnlag når de gjelder samme relevante versjon.
> 
> Gjennomfør ny ren-klone-prøve når det integrerte sluttbygget og endelig README foreligger, eller tidligere dersom det gir konkret ny verifikasjonsverdi.
> 
> Ikke dupliser Elias' README-arbeid. Send konkrete funn til riktig ansvarlig.
> 
> ## 8. Systematisk kontroll mot sensorveiledningen
> 
> Gjennomfør avsluttende vurdering mot alle sju kriterier:
> 
> - Prosess og KI-styring – 30 %.
> - Funksjonalitet og omfang – 20 %.
> - Kvalitetssikring og testing – 15 %.
> - Design og brukeropplevelse – 10 %.
> - Kodekvalitet og arkitektur – 10 %.
> - README og kjørbarhet – 10 %.
> - Ryddighet i repositoryet – 5 %.
> 
> Bruk kriterienes fullstendige beskrivelser i sensorveiledningen.
> 
> Kontroller særlig om dokumentasjonen og bevisgrunnlaget faktisk finnes i repositoryet som sensor får tilgang til.
> 
> Arbeidsprodukter som bare ligger lokalt, skal ikke regnes som tilgjengelige for sensor.
> 
> Skill mellom personlig refleksjonsgrunnlag, som skal forbli lokalt, og nødvendig leveransedokumentasjon, som må integreres på riktig måte.
> 
> Identifiser reelle forhold som kan føre til trekk.
> 
> Prioriter etter forventet betydning for eksamensleveransen.
> 
> Gjennomfør nødvendige forbedringer innenfor mitt ansvarsområde.
> 
> Send kode- og integreringsrelaterte funn til vindu 2.
> 
> Ikke bruk tid på å estimere en karakter uten tilstrekkelig bevisgrunnlag. Formålet er å identifisere og lukke konkrete mangler.
> 
> Oppdater eksisterende sensorvurdering.
> 
> ## 9. Sporbarhet og testdokumentasjon
> 
> Kontroller at relevante krav kan spores fra:
> 
> PRD → Story → Akseptansekriterium → Implementering → Test → Resultat.
> 
> Bruk eksisterende sporbarhetsdokumentasjon.
> 
> Rett feilaktige testhenvisninger og utdaterte resultatreferanser.
> 
> Dokumenter faktiske mangler der sporbarheten ikke er fullstendig.
> 
> Kontroller særlig:
> 
> - At automatiserte tester faktisk dekker forventet atferd.
> - At manuelle tester har dokumenterte resultater.
> - At testresultatene gjelder riktig commit.
> - At tidligere feil og regresjoner ikke er skjult.
> - At prosessavvik er korrekt dokumentert.
> - At endringer etter Story 3.11 er innarbeidet.
> - At FR-20 og øvrige sluttjusteringer er verifisert.
> 
> Ikke skriv om eksisterende dokumentasjon uten konkret grunn.
> 
> ## 10. Manuelle kontroller
> 
> Samordne alle resterende menneskelige tester med eksisterende testprotokoller.
> 
> Unngå at jeg må gjennomføre samme brukerreise flere ganger.
> 
> Identifiser hvilke testtilfeller som kan kombineres.
> 
> Prioriter nødvendige kontroller av:
> 
> - Kjerneflyten.
> - Lesbarhet av årshjulet.
> - Mange aktiviteter i samme måned.
> - Tastaturnavigering.
> - Synlig fokus.
> - Skjermleser.
> - Kontrast.
> - Projektor og relevante skjermstørrelser.
> - Blokkerende feil.
> - Alle forslag avvist.
> - Eksplisitt lagring.
> - Relevante feilscenarioer.
> - Eventuelle resterende E1–E10.
> 
> Ikke overta den pågående manuelle testforberedelsen for Story 3.11 fra vindu 1.
> 
> Samordne den med samlet kravverifikasjon når vindu 1 har overlevert storyen.
> 
> Bruk eksisterende testprotokoller fremfor å opprette konkurrerende dokumenter.
> 
> ## 11. Endelig sluttregresjon
> 
> Når vindu 2 bekrefter at relevant sluttbyggegrunnlag foreligger, gjennomfør avsluttende teknisk verifikasjon.
> 
> Noter eksakt commit.
> 
> Gjennomfør etter vedtatt testplan og prosjektinstruksjoner:
> 
> - Ren installasjon.
> - Typecheck.
> - Build.
> - Full testsuite.
> - Demo-oppstart.
> - Relevante nettlesertester.
> - Kjerneflyt.
> - Relevante feilscenarioer.
> - NFR-6.
> - Repositoryhygiene.
> - Kontroll av CI på samme commit.
> 
> Bruk et eksklusivt testvindu.
> 
> Ikke endre testkonfigurasjon eller tidsgrenser.
> 
> Dersom tester feiler, undersøk den konkrete årsaken målrettet. Registrer den fullstendige kjøringen som mislykket dersom den faktisk var det.
> 
> Ikke presenter en grønn målrettet ny kjøring som en grønn full testsuite.
> 
> Dersom ytterligere kodeendringer integreres etter verifikasjonen, vurder hvilke tester som må gjennomføres på nytt.
> 
> Skill mellom foreløpig verifikasjon og endelig verifikasjon av faktisk leveransecommit.
> 
> ## 12. Endelig repositorykontroll
> 
> Kontroller at repositoryet:
> 
> - Ikke inneholder API-nøkler eller hemmeligheter.
> - Ikke inneholder reelle sensitive dokumenter.
> - Bruker fiktive testdokumenter.
> - Har korrekt .gitignore.
> - Ikke har utilsiktede byggeartefakter.
> - Ikke har utilsiktede lokale data.
> - Har forståelig dokumentstruktur.
> - Har fungerende filhenvisninger.
> - Har oppdatert dokumentasjon.
> - Kan kjøres fra en ren klone.
> 
> Ikke gjennomfør destruktive endringer i Git-historikken.
> 
> Ikke bruk tid på mindre kosmetiske forbedringer som ikke påvirker krav eller leveranse.
> 
> ## 13. Individuelt refleksjonsgrunnlag
> 
> Bruk det eksisterende, kildekontrollerte refleksjonsgrunnlaget:
> 
> C:\IBE160 - Programmering med KI\ferdigstilling-2026-12-13\08-refleksjonsgrunnlag.md
> 
> Oppdater det med vesentlige dokumenterte hendelser fra sluttfasen dersom disse ikke allerede er dekket.
> 
> Særlig relevante hendelser er:
> 
> - Retrospektiv BMAD-behandling.
> - Checkpoint 1 og lengdegrensen.
> - Uavhengige reviews.
> - Nye feil avdekket etter omfattende testing.
> - FR-20-kravbruddet.
> - Belastningsavhengige tester.
> - Parallelle Claude Code-økter.
> - Menneskelige godkjenninger.
> - Koordinering av integrering.
> - Balansen mellom KI-autonomi og menneskelig styring.
> 
> Skill faktiske hendelser fra mulige faglige refleksjoner.
> 
> Ikke konstruer personlige erfaringer eller læringsutbytte.
> 
> Ikke skriv refleksjonsrapporten på mine vegne.
> 
> Behold personlig refleksjonsmateriale lokalt.
> 
> ## 14. Avsluttende leveransestatus
> 
> Kontroller at eksisterende leveransesjekkliste dekker alle faktiske krav.
> 
> Skill mellom:
> 
> A. Forhold som må være oppfylt før innlevering.
> 
> B. Forhold som bør være oppfylt.
> 
> C. Mindre dokumenterte begrensninger som er forenlige med vedtatte krav.
> 
> D. Forhold som krever menneskelig beslutning.
> 
> E. Forhold som venter på integrering.
> 
> Avklar hvilke gjenstående oppgaver som faktisk er nødvendige for eksamensleveransen.
> 
> Ikke la ønskelige forbedringer blokkere levering dersom alle obligatoriske krav er oppfylt.
> 
> Ikke aksepter faktiske kravbrudd på mine vegne.
> 
> Dersom innleveringsfristen finnes i tilgjengelig, pålitelig prosjektmateriale, ta hensyn til den. Ikke konstruer en frist dersom den ikke kan bekreftes.
> 
> ## 15. KI-logging og ressursstyring
> 
> Utarbeid nødvendige KI-loggutkast med komplette, ordrette prompter fra faktisk samtalehistorikk.
> 
> Registrer faktiske testresultater og handlinger.
> 
> Ikke godkjenn logger på mine vegne.
> 
> Før sesjonslogger i samsvar med prosjektreglene.
> 
> Koordiner tunge testkjøringer med de andre aktive øktene.
> 
> Bruk parallelle underagenter der det gir konkret verdi uten ressurskonkurranse.
> 
> Ingen nye betalte API-kall.
> 
> Bevar mandat, fremdrift og gjenstående oppgaver ved kontekstkomprimering.
> 
> ## 16. Arbeid kontinuerlig frem mot ferdig leveranse
> 
> Ikke stopp hele økten dersom sluttbygget ikke foreligger.
> 
> Gjennomfør i mellomtiden alle relevante uavhengige kontroller, dokumentasjonsrettelser, testforberedelser og verifikasjoner som faktisk er mulige.
> 
> Følg opp nye integrerte leveranser når det er relevant.
> 
> Ikke gjenta allerede dokumenterte kontroller uten konkret grunn.
> 
> Ikke bruk tiden på passiv venting eller unødvendig rapportproduksjon.
> 
> Dersom en oppgave krever menneskelig involvering, dokumenterer du dette og fortsetter med neste tilgjengelige oppgave.
> 
> Når sluttbygget foreligger, skal du være klar til å gjennomføre avsluttende verifikasjon uten ny omfattende planleggingsfase.
> 
> ## 17. Absolutte begrensninger
> 
> - Ingen merge til main.
> - Ingen menneskelige godkjenninger på vegne av andre.
> - Ingen konstruerte testresultater.
> - Ingen svekkelse av krav eller tester.
> - Ingen manuell BMAD-statusendring.
> - Ingen skjuling av feil eller prosessavvik.
> - Ingen scope-utvidelse.
> - Ingen nye produktfunksjoner.
> - Ingen ekstra betalt KI-bruk.
> - Ingen bruk av reelle sensitive dokumenter.
> - Ingen overskriving av andre økters arbeid.
> 
> ## 18. Avslutningskriterier
> 
> Avslutt først når alt tilgjengelig selvstendig arbeid innenfor mandatet er gjennomført.
> 
> Før avslutning skal du kontrollere om nye leveranser eller endret repository-status gjør tidligere blokkerte oppgaver tilgjengelige.
> 
> Presenter én samlet rapport med:
> 
> 1. Gjennomførte kontroller.
> 2. Faktiske testresultater og tilhørende commits.
> 3. Oppdatert SM-2-status.
> 4. NFR-6-status.
> 5. Status for SM-1, SM-3, SM-4 og C-5.
> 6. Status mot sensorveiledningen.
> 7. Identifiserte og rettede mangler.
> 8. Eventuelle kravbrudd.
> 9. Leveranseblokkerende forhold.
> 10. Restrisiko.
> 11. Menneskelige tester og beslutninger som gjenstår.
> 12. En prioritert og samordnet prosedyre for min neste arbeidsøkt.
> 13. Fullstendig KI-loggutkast når menneskelig kontroll er nødvendig.
> 
> Oppgi tydelig om sluttversjonen er klar for levering, eller hva som konkret hindrer dette.
> 
> Start nå. Prioriter faktisk ferdigstilling fremfor ytterligere planlegging.

### Prompt 2 (2026-12-13 19:12 UTC)

> Prioriter klargjøring av SM-1, SM-4 og C-5.
> 
> Kontroller først om noen av testene allerede er gjennomført og dokumentert.
> 
> For de testene som gjenstår, ferdigstill alt nødvendig testmateriell:
> 
> - Instruks til testpersonen.
> - Instruks til observatøren.
> - Fiktive testdokumenter.
> - Oppgavetekster.
> - Excel-mal og fasit for SM-4.
> - Registreringsskjema.
> - Forventede resultater og vurderingskriterier.
> - Nødvendig applikasjonsversjon.
> - Nøyaktig gjennomføringsrekkefølge.
> 
> Følg vedtatt testplan. Utarbeid både anbefalt gjennomføring med to eksterne testpersoner og alternativ gjennomføring med én.
> 
> Bruk eksisterende testmateriell og dokumentasjon fremfor å lage duplikater.
> 
> Målet er at gruppen skal kunne gjennomføre testene direkte uten ytterligere forberedelser.
> 
> Presenter nøyaktig hvilke filer vi skal bruke, hvordan testene gjennomføres, og hva vi må dokumentere.
> 
> Ikke registrer testene som gjennomført før faktiske resultater foreligger.
> 
> Fortsett deretter med øvrige oppgaver under eksisterende mandat.

### Prompt 3 (2026-12-13 19:13 UTC)

> Prioriter KI-logger som blokkerer ferdigstilling eller integrering av PR-er.
> 
> Identifiser samtlige ukontrollerte KI-logger innenfor mitt ansvarsområde.
> 
> Sorter dem etter hvilke PR-er de blokkerer og betydningen for eksamensleveransen.
> 
> Kontroller på forhånd at:
> 
> - Samtlige relevante prompter er gjengitt ordrett.
> - Faktiske handlinger og resultater er korrekt beskrevet.
> - Testresultater er korrekte og knyttet til riktig commit.
> - Menneskelige beslutninger er korrekt gjengitt.
> - Prosessavvik og feil er dokumentert.
> - Arbeid fra forskjellige økter ikke blandes sammen på en misvisende måte.
> 
> Rett dokumenterte feil i utkastene før du presenterer dem.
> 
> Presenter deretter de fullstendige KI-loggene, én om gangen, i prioritert rekkefølge, slik at jeg kan kontrollere og godkjenne dem.
> 
> Ikke registrer godkjenninger på mine vegne. Etter min uttrykkelige godkjenning kan du lagre, committe og pushe den aktuelle loggen.
> 
> Fortsett med øvrig tilgjengelig arbeid dersom du venter på kontroll av en logg.

### Prompt 4 (2026-12-13 19:26 UTC)

> Fortsett kvalitetssikring og eksamensferdigstilling under eksisterende mandat.
> 
> Prioriter konkret arbeid som reduserer antallet gjenstående menneskelige kontroller og leveranseblokkeringer.
> 
> ## 1. KI-logger
> 
> Fortsett gjennom hele KI-loggkøen.
> 
> Forbered og kvalitetssikre så mange logger som mulig i denne økten.
> 
> Presenter gjerne flere ferdig kontrollerte logger samlet, men med fullstendig innhold og separat godkjenningsmulighet for hver logg.
> 
> Prioriter logger som blokkerer #61, #67 og #70.
> 
> Ikke registrer menneskelig godkjenning uten min uttrykkelige beslutning.
> 
> ## 2. Samlet manuell testprosedyre
> 
> Ferdigstill én samordnet gjennomføringsprosedyre for resterende manuelle kontroller av:
> 
> - Story 1.4.
> - Story 2.1–2.4.
> - Story 2.6.
> - Story 3.10.
> - Story 3.11.
> - Story 4.3 AC7.
> - Resterende manuelle SM-2-krav.
> 
> Målet er at jeg kan gjennomføre flest mulig tester i én sammenhengende arbeidsøkt.
> 
> For hvert steg skal du angi:
> 
> - Hva jeg åpner.
> - Hvilken versjon jeg bruker.
> - Hva jeg trykker på.
> - Hvilket resultat jeg skal se.
> - Hva jeg skal registrere.
> - Hvilke krav og akseptansekriterier testen dekker.
> 
> Skill mellom tester som kan gjennomføres allerede nå, og tester som må vente på en senere versjon.
> 
> ## 3. Eksterne tester
> 
> Ferdigstill individuelle testpakker for:
> 
> - Sebastian: SM-1.
> - Lars: SM-4.
> - Elias: C-5.
> 
> Dette er foreslått ansvarsfordeling inntil gruppen har bekreftet den.
> 
> Kontroller om en egnet, ren testversjon kan klargjøres før endelig main foreligger, i samsvar med testplanen.
> 
> Ikke presenter foreløpige tester som endelig leveranseverifikasjon.
> 
> ## 4. SM-2
> 
> Fortsett å lukke alle verifikasjonsgap som ikke er avhengige av utestående PR-er.
> 
> Kontroller hvilke krav som allerede kan dokumenteres som oppfylt på en identifiserbar commit.
> 
> Undersøk faktiske testhull. Gjennomfør målrettede verifikasjoner der dette gir ny verdi.
> 
> Dersom du finner konkrete kodefeil, overlever dem til vindu 2 med reproduksjon og anbefalt retting.
> 
> ## 5. NFR-6
> 
> Klargjør hele måleoppsettet, datasettet, kommandoene og dokumentasjonen.
> 
> Sørg for at avsluttende ytelsesmåling kan startes direkte når riktig leveranseversjon foreligger.
> 
> ## 6. Sensor og eksamen
> 
> Fjern alle tilgjengelige dokumentasjons- og sporbarhetsmangler innenfor mitt ansvarsområde.
> 
> Kontroller at nødvendige leveransebevis faktisk vil være tilgjengelige for sensor.
> 
> Oppdater det eksisterende refleksjonsgrunnlaget med faktiske hendelser fra sluttfasen, uten å skrive refleksjonsrapporten på mine vegne.
> 
> ## Avslutning
> 
> Ikke stopp fordi sluttbygget mangler.
> 
> Gjennomfør alt øvrig tilgjengelig selvstendig arbeid først.
> 
> Ikke gjenta tidligere analyser uten konkret grunn.
> 
> Ingen ekstra betalte API-kall, konstruerte testresultater eller godkjenninger.
> 
> Koordiner med vindu 1 og 2.
> 
> Presenter én samlet rapport over hva som er ferdig, hva jeg kan teste allerede nå, hvilke KI-logger jeg kan godkjenne, og hva som faktisk må vente på integrering.

### Prompt 5 (2026-12-13 19:27 UTC)

> Jeg er tilgjengelig for manuell testing nå. Gi meg nøyaktige oppstartskommandoer og veiled meg steg for steg gjennom alle tester som kan gjennomføres på gjeldende versjon. Registrer mine faktiske observasjoner underveis.Men hold testene til det minimale og så effektive som mulig

### Prompt 6 (2026-12-13 19:31 UTC)

> Jeg beslutter følgende arbeidsfordeling for eksterne tester:
> 
> - Sebastian: SM-1.
> - Lars: SM-4.
> - Elias: C-5.
> 
> Klargjør separate testpakker til hver ansvarlig.
> 
> Sebastian og jeg har også godkjent alternativ A for skjermleserkunngjøringer i Story 3.11. Vindu 1 håndterer implementeringen.
> 
> Fortsett med KI-loggkontroll, samlet manuell testprosedyre og øvrige tilgjengelige oppgaver under eksisterende mandat.
> 
> 
> 
> 
> Gjennomfør de resterende manuelle testene med meg så effektivt som mulig.
> 
> - Kombiner tester der samme handling dekker flere akseptansekriterier.
> - Still korte, konkrete spørsmål.
> - Gjenbruk tidligere gyldige testresultater.
> - Test bare det som faktisk mangler menneskelig verifikasjon.
> - Registrer resultatene fortløpende.
> - Ikke reduser obligatoriske testkrav.
> - Dokumenter hvilken commit hvert resultat gjelder.
> - Etter sluttintegrering gjentas bare kontroller som må gjennomføres på nytt etter relevante endringer.
> 
> Fortsett direkte til neste test etter hvert svar.

### Prompt 7 (2026-12-13 19:34 UTC)

> Ikke slett eksisterende testmateriell. Opprett eller oppdater de tre separate testpakkene uten destruktive kommandoer.
> 
> Kontroller at alle kildefiler finnes, særlig C-5-skjemaet, og at ZIP-filene inneholder komplett og korrekt testmateriell.
> 
> Bruk eksplisitte filstier ved staging fremfor git commit -qam.
> 
> Du har mandat til å gjennomføre dette selvstendig, committe relevante endringer og pushe til egen branch.
> 
> Fortsett deretter under eksisterende mandat.

### Prompt 8 (2026-12-13 20:45 UTC)

> # NATTØKT 13.–14.12.2026 – VINDU C
> 
> ## 1. Intensjon
> 
> Du skal fortsette eksisterende arbeid og ferdigstille mest mulig av kvalitetssikringen og det etterprøvbare leveransegrunnlaget for Sambandet v1.
> 
> Tidligere mandater, prosjektinstruksjoner og beslutninger gjelder fortsatt, med oppdateringene nedenfor.
> 
> Prioriter faktisk verifikasjon, dokumentasjon, feilidentifisering og ferdigstilling av åpne oppgaver fremfor gjentatte analyser.
> 
> Vindu B er hovedkoordinator for integrering. Vindu A ferdigstiller Story 3.11.
> 
> ## 2. Oppdaterte beslutninger
> 
> Jeg beslutter følgende:
> 
> - Funksjons- og designfrysen opprettholdes.
> - Story 3.11, UX-01–UX-09 og P01–P08 er godkjent av gruppen.
> - UX-08 beholdes.
> - Skjermleseralternativ A er godkjent av Sebastian og meg.
> - Sebastian overtar SM-4, inkludert praktisk gjennomføring og dokumentasjon.
> - SM-4-metoden og eksisterende testrekkefølge godkjennes, forutsatt kontroll av materiellet.
> - Elias dokumenterer SM-1, C-5 og intern pilot.
> - En ny C-5 prioriteres etter ferdigstilling av README og relevant sluttbygg.
> - Sebastian vurderer observerte CSS-avvik mot eksisterende krav.
> - #78 prioriteres før ferdigstilling av Story 3.3b.
> - Tidligere tilbaketrukne KI-loggsignaturer gjenopprettes ikke uten faktisk menneskelig kontroll.
> - Jeg godkjenner dokumentasjon av mine faktiske KI-loggkontroller på Elias' branches. Elias må bekrefte skrivefullmakten før endringene gjennomføres.
> - Ingen nye betalte API-kall. SM-3 og TEKNISK-03 er gjennomført.
> 
> ## 3. Oppstart
> 
> Gjenoppta eksisterende arbeid uten å nullstille konteksten.
> 
> Kontroller siste GitHub-status, #51, relevante PR-er, arbeidsoversikten, testplan, sesjonslogger og oppdateringer fra A og B.
> 
> Presenter samlet KI-logger, beslutninger, testmateriell og andre obligatoriske kontrollpunkter jeg faktisk kan kontrollere og godkjenne før nattøkten.
> 
> Prioriter godkjenninger som frigjør flest PR-er.
> 
> Ikke presenter allerede gyldige godkjenninger på nytt uten konkret grunn.
> 
> ## 4. Manuell test 1 – faktisk gjennomført
> 
> Jeg har gjennomført manuell test 1 på integreringskandidaten som tidligere ble klargjort, rapportert som commit 2141a83.
> 
> Faktiske resultater:
> 
> - a: Ja. Tall, kategorimerker og tekst var leselige uten overlapping.
> - b: Ja. Det var tydelig at måneden inneholdt flere aktiviteter enn dem som ble vist.
> - c: Ja. Begge aktivitetene ble åpnet korrekt, både direkte fra rutenettet og via «+N flere».
> - Mars inneholdt 20 aktiviteter.
> - Årshjulet viste kategorimerkene U4 og M4 og «+12 øvrige aktiviteter». Dette er korrekt.
> - Microsoft Edge 158.0.4370.61, 64-bit.
> - Windows 11, versjon 26H2.
> - Testdato 13.12.2026.
> - Testperson: Lars Tellef Risøy.
> 
> Dokumenter dette som faktisk menneskelig testresultat. Kontroller testmiljø og commit mot tilgjengelig lokal dokumentasjon.
> 
> Resultatet gjelder den testede kandidaten, ikke automatisk senere sluttbygg.
> 
> Identifiser nødvendige retester etter integrering.
> 
> Klargjør øvrige manuelle tester så effektivt som mulig. Ikke registrer dem som menneskelig gjennomført før jeg faktisk har utført dem.
> 
> ## 5. Nye testresultater fra Elias
> 
> SM-1:
> - Ekstern deltaker, macOS/Safari, 13.12.2026.
> - 8 minutter.
> - Ingen hjelp fra fasilitator eller KI.
> - Ingen observerte feil eller tekniske stopp.
> - UJ-1: Import og gjennomgang av TEST-01.
> - UJ-2: Opprettet Troppsmøte 15.03.2027, flyttet til 22.03.2027 og slettet aktiviteten.
> - UJ-3: Identifiserte februar 2027 som måneden med flest aktiviteter, 8, og åpnet månedsvisningen.
> - TEST-01 ble brukt fremfor TEST-02. Vurder avviket mot testplanen.
> - Eksakt testet commit må avklares.
> 
> C-5:
> - En annen ekstern deltaker.
> - Windows 11, Node v26.7.0 og Chrome.
> - Testen ble gjennomført på et gruppemedlems PC.
> - Total tidsbruk 20 minutter.
> - TEST-01, 12 forslag, 2 godkjent og 10 avvist.
> - Fullføring og kontroll i årshjulet gjennomført.
> - Demoflyten fungerte uten behov for API-nøkkel.
> - Deltakeren trengte hjelp til teknisk installasjon, filstier, terminal og korrekt oppstart.
> - Selve brukerflyten ble gjennomført selvstendig etter oppsett.
> - Formelt C-5-kriterium om selvstendig installasjon fra README ble ikke oppfylt.
> - Ren klone, eksakt commit, Chrome-versjon og fravær av gruppens API-nøkler på maskinen er ikke endelig bekreftet.
> 
> Intern pilot:
> - Elias, macOS/Safari, under 10 minutter med KI-støtte.
> - Ingen tekniske stopp.
> - Tastaturaktivering av opplastingsknappene verifisert.
> - Kalender-popoveren for sluttdato klipper navigasjonspil og feilmelding.
> - Kategorifeltet klipper kategorinavnet.
> 
> Elias eier detaljdokumentasjonen av disse testene. Bruk resultatene i SM-2 og samlet vurdering, men koordiner slik at det ikke oppstår konkurrerende dokumentasjon.
> 
> ## 6. Ferdigstill SM-2 og PR #51
> 
> Gjennomfør en fullstendig og systematisk kravverifikasjon mot gjeldende PRD, testplan, akseptansekriterier og faktisk implementasjon.
> 
> Bruk den eksisterende kravmatrisen. Ikke start på nytt.
> 
> For hvert krav:
> 
> - Kontroller faktisk implementasjon.
> - Identifiser relevante automatiske og manuelle tester.
> - Kontroller om testbeviset gjelder riktig versjon.
> - Dokumenter eventuelle avvik og begrensninger.
> - Skill mellom oppfylt, delvis oppfylt, ikke oppfylt og avventer menneskelig verifikasjon.
> 
> Oppdater SM-2 basert på faktiske integrerte endringer.
> 
> Ikke marker krav som oppfylt utelukkende fordi kode eller tester finnes.
> 
> Ferdigstill testmateriellet i #51, inkludert SM-4-protokoll, fasit, Excel-mal og telleregler.
> 
> Kontroller at Sebastians testpakke samsvarer med siste gyldige materiell. Ikke overta praktisk SM-4 eller konstruer resultater.
> 
> Klargjør #51 for integrering i koordinering med B.
> 
> ## 7. Avsluttende NFR-6-verifikasjon
> 
> Følg tidligere vedtatt testmetode og gjeldende testplan.
> 
> Kontroller blant annet:
> 
> - 300 aktiviteter fordelt på 2025–2027.
> - Omtrent 150 aktiviteter i 2026.
> - Navigasjonshandlingene N1–N5.
> - 30 målinger i Chrome og Edge etter vedtatt protokoll.
> - Ytelseskravet på under ett sekund.
> - Eksakt testmiljø og testet commit.
> 
> Bruk eksisterende testverktøy og datasett.
> 
> Gjennomfør det som faktisk kan automatiseres og dokumenteres gyldig.
> 
> Ikke erstatt obligatoriske menneskelige målinger med en annen metode uten godkjenning.
> 
> Koordiner målingene med B slik at omfattende parallelle prosesser ikke forstyrrer resultatene.
> 
> Dersom sluttbygget ikke er klart, gjennomfør relevant klargjøring og foreløpig verifikasjon, og dokumenter nødvendig sluttkjøring.
> 
> ## 8. KI-loggkontroll
> 
> Fortsett fra eksisterende kontrollkø.
> 
> Prioriter logger som blokkerer #61, #67 og #70.
> 
> For KI-loggen 07.12 foreligger følgende tidligere kontrollfunn:
> 
> - Formuleringen «Ingen PR merget» bør presiseres til «Ingen PR merget av KI-en».
> - Ordrett gjengivelse av prompt er ikke kontrollert mot Elias' originale samtalehistorikk.
> - Historisk CI og enkelte testresultater er ikke uavhengig verifisert.
> - Det er anbefalt godkjenning med dokumenterte presiseringer og forbehold.
> 
> Presenter denne og øvrige relevante logger for min faktiske kontroll og endelige godkjenning.
> 
> Ikke behandle en KI-anbefaling som min signatur.
> 
> Kontroller de øvrige loggene mot tilgjengelige:
> 
> - Sesjonslogger.
> - Commits og diffs.
> - PR-historikk.
> - Testresultater.
> - Faktiske beslutninger.
> - Prosjektets KI-loggmal.
> 
> Skill klart mellom maskinell konsistenskontroll og menneskelig kontroll.
> 
> Gjenopprett ikke de tre tidligere tilbaketrukne november-signaturene uten faktisk kontrollgrunnlag.
> 
> Når jeg har godkjent konkrete logger, og nødvendig skrivefullmakt foreligger, kan godkjenningene dokumenteres og committes på avtalt branch.
> 
> Dersom jeg ikke er tilgjengelig, klargjør komplette kontrollgrunnlag slik at jeg kan gjennomføre godkjenningene effektivt i morgen.
> 
> Fortsett med andre oppgaver mens godkjenning avventes.
> 
> ## 9. Samlet sensor- og kvalitetskontroll
> 
> Oppdater eksisterende sensorvurdering, avviksmatrise og verifikasjonsgrunnlag.
> 
> Gjennomgå særlig:
> 
> - Kravoppfyllelse.
> - Funksjonalitet.
> - Automatiske og manuelle tester.
> - Feilhåndtering.
> - Tilgjengelighet.
> - Repoorden.
> - README og kjørbarhet.
> - BMAD-prosess og menneskelig styring.
> - KI-loggenes kvalitet og sporbarhet.
> - Gjenværende restrisiko.
> 
> Prioriter faktiske mangler som kan påvirke vurderingen av eksamensleveransen.
> 
> Identifiser konkrete feil til ansvarlig vindu eller gruppemedlem.
> 
> Ikke opprett nye funksjoner, nye krav eller konkurrerende produktimplementasjoner.
> 
> ## 10. Autonomimandat og arbeidsform
> 
> Jeg delegerer ordinære tekniske beslutninger innenfor kvalitetssikring og testarbeid.
> 
> Dette omfatter:
> 
> - Automatisk kravverifikasjon.
> - Testutvikling innenfor eksisterende krav.
> - Analyse av testfeil.
> - Dokumentasjonsrettelser.
> - Klargjøring av testbevis.
> - KI-loggkontroller og kontrollgrunnlag.
> - Commits, pushes og PR-oppdateringer på egne avtalte branches.
> - Bruk av underagenter når det gir konkret verdi.
> 
> Vindu B koordinerer omfattende testkjøringer og merges.
> 
> Ikke merge main selv. Ikke endre andres branches uten avtale.
> 
> Ikke konstruer menneskelige godkjenninger, brukertestresultater eller testbevis.
> 
> Arbeid selvstendig og kontinuerlig. Ved blokkering skal oppgaven klargjøres, blokkeringen dokumenteres og neste tilgjengelige oppgave påbegynnes.
> 
> Bevar kontekst, beslutninger og fremdrift ved kontekstkomprimering.
> 
> Oppdater eksisterende arbeidsdokumenter fremfor å opprette unødvendige parallelle rapporter.
> 
> Ved brukskvotebegrensning skal arbeidet kunne gjenopptas uten ekstra kostnader.
> 
> ## 11. Sluttleveranse
> 
> Fortsett til alle relevante selvstendig løselige kvalitetssikringsoppgaver er uttømt.
> 
> Avslutt med én samlet rapport til meg og vindu B med:
> 
> - Oppdatert SM-2-resultat.
> - NFR-6-resultater og status.
> - Status for #51.
> - Gjennomførte automatiske og manuelle tester.
> - Identifiserte feil og avvik.
> - KI-logger ferdigstilt og kontrollert.
> - KI-logger som avventer menneskelig kontroll.
> - Oppdatert sensorvurdering.
> - Gjenværende restrisiko.
> - Faktiske commits og testversjoner.
> - En prioritert, konkret liste over menneskelige oppgaver for 14.12.
> 
> Gjør de gjenstående menneskelige oppgavene så enkle og effektive som mulig.
> 
> Ikke avslutt tidlig med bare en plan eller rapport.
> 
> Start nå.

### Prompt 9 (2026-12-13 21:13 UTC)

> **Tilleggsmandat – brukskvote og automatisk gjenopptakelse**
> 
> Dersom du når grensen for den løpende femtimerskvoten, skal du velge automatisk gjenopptakelse ved neste kvotenullstilling dersom dette alternativet er tilgjengelig.
> 
> - Gjenoppta arbeidet uten å avvente ny bekreftelse fra meg.
> - Bevar kontekst, mandat, beslutninger, arbeidskø og fremdrift.
> - Fortsett fra siste uferdige oppgave, uten å gjenta allerede gjennomført arbeid.
> - Kontroller relevante endringer i GitHub og parallelle arbeidsøkter etter gjenopptakelse.
> - Gjenta denne fremgangsmåten ved eventuelle nye kvotebegrensninger.
> - Ikke aktiver ekstra betalt bruk eller kjøp ytterligere kapasitet.
> 
> Kvotebegrensning skal behandles som et midlertidig avbrudd, ikke som avslutning av oppdraget.
> 
> Alle tidligere mandater, ansvarsgrenser og obligatoriske menneskelige kontrollpunkter gjelder fortsatt.
> 
> Fortsett til alle relevante selvstendig gjennomførbare oppgaver er uttømt.

## Menneskelig kontroll 14.12.2026

Elias Wahlquist Sønsteng har selv lest loggen, med støtte fra Claude og ChatGPT. Godkjent med forbehold om lokale kandidater og historiske testresultater som Elias ikke selv har etterprøvd.

- Commitene `2141a83`, `6011d33` og `c5f4dee` finnes bare lokalt og er ikke pushet.
- Kontrollen gjelder KI-loggen. Den er ingen PR-godkjenning, godkjenner ikke prosessavvik og er ingen teknisk testverifikasjon.
- Ført inn av KI-agent etter instruks fra Lars, med Elias' skrivetillatelse meddelt av Lars.
