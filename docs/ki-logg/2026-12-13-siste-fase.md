# 2026-12-13 — Siste fase: andrekontroll, SM-2, PR-klargjøring og Checkpoint-grunnlag

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5) med fire underagenter. En annen Claude-økt arbeidet parallelt for Lars.
- **Kontrollert av:** Sebastian Byfuglien, 14.12.2026 (se «Menneskelig kontroll» nederst)

## Oppgave
Kvalitetssikre arbeidsproduktene, klargjøre PR-ene og forberede menneskelig godkjenning. D8–D11.

## Prompt (ordrett)

> Takk for rapporten. Dette er en tilfredsstillende gjennomføring av det utvidede mandatet.
>
> Vi går nå inn i siste fase av ferdigstillingen. Målet er å få Sambandet v1 klart for menneskelig godkjenning, integrering og eksamenslevering.
>
> Tidligere mandat D1–D7 og begrensninger gjelder fortsatt.
>
> ## 1. Nye beslutninger
>
> D8 – Story 3.11
>
> Jeg ønsker å gå videre med alternativ A, der P01–P08 innarbeides i Story 3.11.
>
> Jeg godkjenner alternativ A som retning for videre behandling, men dette er ikke en formell godkjenning av Checkpoint 1 eller den konkrete reviderte spesifikasjonen.
>
> Forbudet mot endringer i månedsnavigeringen skal presiseres slik at det tillater de konkrete endringene i P01–P03, men fortsatt avgrenser mot andre endringer i navigasjonsfunksjonaliteten.
>
> Utarbeid den konkrete teksten som skal godkjennes.
>
> Bevar opprinnelig beslutningshistorikk og dokumenter at endringen skjer etter implementering.
>
> Avklar hvilke deler som krever UX-godkjenning fra Sebastian eller gruppevedtak.
>
> D9 – Horisontal rulling
>
> Jeg aksepterer foreløpig den dokumenterte begrensningen ved vindusbredde under cirka 1100 piksler, forutsatt at den ikke bryter med PRD eller vedtatt UX.
>
> Ingen responsiv redesign.
>
> D10 – Repository-ryddighet
>
> Ikke gjennomfør ytterligere endringer knyttet til FIKTIV-merking, .gitattributes eller date-fns uten at det foreligger en konkret faglig grunn.
>
> D11 – Sluttprioritering
>
> Funksjons- og designfrys opprettholdes. Prioriter ferdigstilling, verifikasjon, dokumentasjon, review og integrering.
>
> ## 2. Oppdatert status og koordinering
>
> Start med å kontrollere siste repository-status.
>
> Kartlegg:
>
> - Alle åpne PR-er.
> - Nye merges til main.
> - Eierskap og ansvar.
> - Godkjenninger.
> - CI-status.
> - Draft-status.
> - Merge-konflikter.
> - Avhengigheter.
> - Nye commits siden siste rapport.
> - Eventuelle pågående parallelle Claude-økter.
>
> Kontroller særlig hvilke endringer den andre økten under mitt navn har gjennomført.
>
> Avklar eventuelle overlapp før du redigerer filer. Ikke overskriv arbeid fra andre økter eller gruppemedlemmer.
>
> Oppdater eksisterende arbeidsoversikt fremfor å opprette enda et parallelt styringsdokument.
>
> ## 3. Kvalitetssikre de elleve arbeidsproduktene
>
> Gjennomfør en kritisk andre gjennomgang av arbeidsproduktene fra forrige økt.
>
> Bruk gjerne uavhengige subagents med fersk kontekst.
>
> Kontroller:
>
> - Faktisk samsvar med kildene.
> - Feilaktige konklusjoner.
> - Manglende dokumentasjon.
> - Utdaterte henvisninger.
> - Motsetninger mellom dokumentene.
> - Overdreven sikkerhet i vurderingene.
> - Skillet mellom KI-verifikasjon og menneskelig godkjenning.
> - Skillet mellom lokal integreringsversjon og main.
>
> Prioriter at dokumentene er korrekte og anvendelige fremfor at de er omfattende.
>
> Rett identifiserte feil innenfor mandatet.
>
> ## 4. SM-2 – uavhengig kontroll
>
> Gjennomfør en kritisk andre vurdering av SM-2-krysslisten.
>
> Undersøk særlig de 38 kravene som er vurdert som oppfylt.
>
> Kontroller at konklusjonene bygger på tilstrekkelig og relevant bevisgrunnlag.
>
> For de åtte delvis verifiserte kravene skal du:
>
> - Identifisere nøyaktig hva som mangler.
> - Avklare om ytterligere automatisk kontroll er mulig.
> - Gjennomføre denne kontrollen dersom den omfattes av mandatet.
> - Utarbeide konkrete manuelle testtilfeller der det er nødvendig.
> - Identifisere hvilken menneskelig godkjenning som eventuelt kreves.
>
> Gjør tilsvarende for de to kravene som krever menneskelig kontroll.
>
> Samordne de resterende testtilfellene med eksisterende manuell testprotokoll.
>
> Ikke signer SM-2 på mine vegne.
>
> ## 5. Klargjør mine åpne PR-er
>
> Gjennomgå samtlige PR-er som tilhører meg.
>
> For hver PR skal du fastslå:
>
> 1. Hva PR-en leverer.
> 2. Om endringene fortsatt er nødvendige.
> 3. Om den inneholder utilsiktede endringer.
> 4. Om dokumentasjonen er korrekt.
> 5. Om CI er grønn.
> 6. Om det foreligger merge-konflikter.
> 7. Om nødvendige reviews er gjennomført.
> 8. Om nyere commits medfører behov for ny review.
> 9. Om nødvendige KI-logger er kontrollert.
> 10. Hva som konkret hindrer merge.
>
> Rett rutinemessige feil og konflikter på egne branches dersom dette ikke bryter prosjektreglene eller undergraver tidligere godkjenninger.
>
> Bevar korrekt BMAD-status ved konflikter i sprint-status.yaml.
>
> Ikke endre andre gruppemedlemmers branches uten avklaring.
>
> Ikke merge til main.
>
> Undersøk særlig om PR #74 og #75 gir den mest hensiktsmessige strukturen, eller om de skaper unødvendig integreringsarbeid.
>
> Ikke opprett flere PR-er uten at dette gir en konkret fordel.
>
> ## 6. Gjennomgang av README og sensorens vei
>
> Kontroller den oppdaterte README-en på nytt som om du var sensor.
>
> Bruk en ren klone eller isolert arbeidskopi der det gir ny verdi.
>
> Følg bare de instruksjonene som faktisk står i README.
>
> Kontroller at alle kommandoer fungerer, at filhenvisningene er korrekte, og at demo-modus kan brukes uten API-nøkkel.
>
> Gjennomfør sentrale brukerreiser i den grad dette ikke allerede er verifisert for samme versjon.
>
> Dokumenter eventuelle mangler som ville hindret sensor i å forstå eller kjøre applikasjonen.
>
> Skill dette fra ekstern C-5.
>
> ## 7. BMAD og Checkpoint 1
>
> Utarbeid den konkrete reviderte frosne spesifikasjonen for Story 3.11.
>
> Vis gammel og foreslått ny ordlyd for relevante avsnitt.
>
> Kontroller at P01–P08 er tilstrekkelig dekket av akseptansekriteriene.
>
> Undersøk om bmad-correct-course er nødvendig, og hva som må utføres i en fersk økt.
>
> Forbered alt slik at jeg kan gjennomføre den formelle godkjenningen med minst mulig administrativt arbeid.
>
> Ikke passér obligatoriske menneskelige kontrollpunkter på mine vegne.
>
> ## 8. Oppfølging av sensorvurderingen
>
> Kontroller om den faktiske sensorveiledningen er tilgjengelig i godkjent lokalt prosjektmateriale.
>
> Hvis den er tilgjengelig, oppdater den interne sensorvurderingen mot kriterienes fullstendige beskrivelser.
>
> Hvis den ikke er tilgjengelig, behold vurderingen som foreløpig og dokumenter begrensningen.
>
> Gjennomgå særlig:
>
> - KI-styring og prosess.
> - Sporbarhet.
> - Testkvalitet.
> - Kodegjennomgang.
> - Kjørbarhet.
> - Repositoryets forståelighet for sensor.
> - Dokumenterte begrensninger.
>
> Prioriter og gjennomfør relevante forbedringer innenfor mandatet.
>
> Ikke produser dokumentasjon bare for å øke dokumentmengden.
>
> ## 9. Refleksjonsgrunnlaget
>
> Gjennomfør en kildekritisk kontroll av det individuelle refleksjonsgrunnlaget.
>
> Verifiser særlig:
>
> - Antall commits.
> - Beregningsmetoden for KI-medforfatterskap.
> - Antall KI-logger.
> - Antall kontrollerte og ukontrollerte logger.
> - Mine faktiske bidrag.
> - Tidspunkter og rekkefølge for vesentlige beslutninger.
> - Dokumenterte BMAD-avvik.
>
> Ikke bruk KI-medforfatterskap som mål på hvor stor andel av utviklingsarbeidet KI har utført.
>
> Identifiser de mest faglig interessante eksemplene som kan brukes i min individuelle refleksjonsrapport.
>
> Behold dokumentet lokalt og adskilt fra gruppens repository.
>
> Ikke skriv refleksjonsrapporten på mine vegne.
>
> ## 10. KI-logger
>
> Kontroller de komplette KI-loggutkastene fra 12. og 13. desember mot faktisk samtalehistorikk.
>
> Undersøk hvilke andre KI-logger innenfor mitt ansvarsområde som mangler menneskelig kontroll.
>
> Lag en samlet kontrolloversikt med filnavn, arbeidsøkt, tilhørende PR og hva som må godkjennes.
>
> Ikke omskriv godkjente logger uten grunn.
>
> Ikke godkjenn logger på mine vegne.
>
> ## 11. Forbered endelig integrering
>
> Oppdater integreringsrekkefølgen basert på faktisk repository-status.
>
> Dersom main eller relevante PR-er har endret seg vesentlig siden den foreløpige integrasjonsverifikasjonen, vurder om det er nødvendig med en ny lokal integreringsprøve.
>
> Ikke gjenta omfattende tester dersom de relevante forutsetningene er uendret.
>
> Forbered en effektiv prosedyre for endelig regresjonstesting etter at nødvendige PR-er er merget.
>
> Ta med hvilke tester som må kjøres, hvilke manuelle kontroller som kreves, og hvordan resultatene skal dokumenteres.
>
> ## 12. Forbered min neste arbeidsøkt
>
> Samle alle forhold som krever min personlige involvering i én prioritert arbeidsrekkefølge.
>
> Jeg ønsker en konkret oppskrift som viser:
>
> - Hva jeg skal gjøre.
> - Hvor jeg skal gjøre det.
> - Hvilken fil, branch eller PR jeg skal åpne.
> - Hvilken beslutning jeg må ta.
> - Hvilken test jeg må gjennomføre.
> - Hva forventet resultat er.
> - Hvordan resultatet skal registreres.
> - Hva som kan ferdigstilles etterpå.
>
> Samordne manuell testing, BMAD-godkjenning, KI-loggkontroll, SM-2 og PR-oppfølging slik at unødvendig dobbeltarbeid unngås.
>
> ## 13. Selvstendig gjennomføring
>
> Arbeid gjennom hele mandatet.
>
> Bruk uavhengige agenter der dette gir bedre kvalitet eller effektivitet, men unngå samtidige tunge testkjøringer og redigering av samme filer.
>
> Gå videre til neste oppgave dersom en deloppgave er blokkert.
>
> Ikke stopp ved ordinære beslutninger som allerede omfattes av mandatet.
>
> Følg med på endringer i repositoryet mens arbeidet pågår, og vurder om tidligere blokkerte oppgaver er blitt tilgjengelige.
>
> Ingen ekstra betalt KI-bruk eller live eval er godkjent.
>
> Ikke omgå menneskelige kontrollpunkter.
>
> Ikke merge til main.
>
> Ikke konstruer unødvendige oppgaver for å holde arbeidsøkten i gang.
>
> ## 14. Sluttrapport
>
> Avslutt med én samlet rapport som viser:
>
> - Hva som er gjennomført.
> - Nye funn og rettinger.
> - Oppdatert PR-status.
> - Oppdatert kravverifikasjon.
> - Testresultater.
> - Gjenstående reelle blockers.
> - Nødvendige beslutninger.
> - Anbefalt integreringsrekkefølge.
> - En konkret arbeidsrekkefølge for meg.
>
> Vis også det faktiske beslutningsgrunnlaget for Checkpoint 1, slik at jeg kan ta stilling til det.
>
> Start arbeidet nå.

### Oppfølging (ordrett)

> fortsett der du slapp

## Hva KI leverte
- Uavhengig andrekontroll av SM-2: FR-13 ned til Delvis; 37 oppfylt (36 automatisk + 1 auto og menneske), 9 delvis, 2 krever menneske; gjenstående tester E1–E10 (#51).
- Faktakontroll av ferdigstillingsdokumentene og rettelser i testprotokoll og gjennomføringsdokument (#64).
- Revidert frosset ordlyd for Story 3.11 som forslag (ikke påført specen).
- Konflikt i #30 løst og pushet; en utdatert setning i C-5-skjemaet rettet.
- Live eval-klargjøringen oppdatert (#75).
- Kildekontroll av det individuelle refleksjonsgrunnlaget (holdes utenfor repoet).
- Kontrolloversikt for KI-logger og arbeidsrekkefølge for Lars.

## Hva vi endret og hvorfor
Lars valgte alternativ A som retning for 3.11 (D8), aksepterte rulling under ca. 1100 px (D9) og avviste flere ryddeendringer (D10).

## Testing
Ingen ny testsuite på integreringen; koden er uendret siden `1f4ba84` (kontrollert med prøvesammenslåing og diff). SM-2-kontrollen gjorde egne målrettede kontroller; skript og skjermbilder er ikke bevart. README-prøve: se under.

## Kontroll og avvik
- Ingen menneskelig kontroll er gjort. Ingen status er satt for hånd, ingenting er merget til `main`.
- En PR-kommentar på #30 påsto først at README var uendret; rettet minutter senere etter kontroll av diffen.
- Underagentenes prompter er ikke gjengitt her; de ligger i øktens samtalehistorikk.

README-prøve i ren klone (underagent, ikke ekstern C-5): installasjon, demo, typecheck, build, oppstartsvarianter og sentrale brukerreiser virket. Full `npm test` ga 11 tidsavbrudd av 2600 på en maskin som sto i hvilemodus under kjøringen; de fire berørte filene ga 170/170 ved ny kjøring.

## Del 3 (13.12 ettermiddag)
### Prompt (ordrett)

> Takk for rapporten. Jeg er tilfreds med gjennomføringen og ønsker nå å gå videre til formell ferdigstilling av prosjektet.
>
> Tidligere mandat D1–D11 og begrensninger gjelder fortsatt.
>
> ## 1. Checkpoint 1
>
> Jeg godkjenner den foreslåtte nye ordlyden i §3 i story-3-11-checkpoint1-grunnlag.md som grunnlag for den formelle behandlingen ved Checkpoint 1, med følgende presisering:
>
> Tastaturbetjeningen skal være uendret utover den eksplisitt beskrevne fokusendringen i P03.
>
> Alle tidligere krav om individuell godkjenning, validering, kildeverifisering og eksplisitt fullføring og lagring gjelder uendret.
>
> Jeg ønsker alternativ A, der P01–P08 innarbeides i Story 3.11.
>
> Dette skal dokumenteres som en etterfølgende endring av intensjonen. Ikke fremstille spesifikasjonen som godkjent før implementering.
>
> Bruk eksisterende correct-course-dokumentasjon dersom denne faktisk dekker endringene. Opprett ikke et nytt endringsforslag dersom eksisterende dokumentasjon kan oppdateres på en korrekt og sporbar måte.
>
> Forbered den ferske BMAD-økten og presenter det nødvendige menneskelige kontrollpunktet. Ikke registrer formell godkjenning som gjennomført før den faktisk er gitt i samsvar med workflowen.
>
> Sebastians UX-godkjenning og nødvendige gruppevedtak gjenstår.
>
> ## 2. FR-20 – mulig kravbrudd
>
> Jeg har kontrollert FR-20 mot PRD.
>
> Kravet sier at dersom språkmodellen ikke er tilgjengelig, analysen feiler eller språkmodellen returnerer et ugyldig svar, skal brukeren få en forståelig feilmelding og informasjon om at demo-modus finnes for støttede testdokumenter.
>
> Dette er et funksjonelt krav, ikke bare et spørsmål om UX.
>
> Undersøk derfor følgende:
>
> - Hvilke feilmeldinger omfattes av FR-20?
> - Hvilke av disse mangler informasjon om demo-modus?
> - Finnes informasjonen allerede et annet sted i den aktuelle brukerflaten?
> - Oppfyller den samlede presentasjonen kravet?
> - Hvilken story og hvilket ansvarsområde gjelder dette?
>
> Dersom det foreligger et faktisk kravbrudd, skal dette ikke avskrives som et valgfritt UX-spørsmål.
>
> Forbered eller gjennomfør den minste nødvendige rettingen innenfor vedtatt UX og arkitektur, i koordinering med ansvarlig story-eier.
>
> Bruk eksisterende testpraksis og TDD der det er relevant.
>
> Funksjonsfrysen hindrer ikke retting av faktiske kravbrudd.
>
> Ikke svekk eller endre PRD for å tilpasse kravet til implementeringen.
>
> ## 3. Sensorveiledningen
>
> Undersøk om følgende fil nå finnes lokalt:
>
> C:\IBE160 - Programmering med KI\Sensorveiledning IBE160 - Del 1 applikasjon og prosess.pdf
>
> Dersom den finnes, les hele dokumentet og oppdater 07-sensorvurdering.md.
>
> Vurder prosjektet mot kriterienes faktiske beskrivelser, kjennetegn på måloppnåelse og sensors fremgangsmåte.
>
> Identifiser særlig:
>
> - Forhold som kan begrense karakteren.
> - Manglende etterprøvbarhet.
> - Manglende dokumentasjon.
> - Vesentlige prosessavvik.
> - Risiko knyttet til kjørbarhet.
> - Forhold som må ferdigstilles før innlevering.
> - Forhold som allerede er godt dokumentert.
>
> Gjennomfør relevante forbedringer innenfor mandatet.
>
> Prioriter reelle mangler fremfor ytterligere dokumentproduksjon.
>
> Dersom filen fortsatt ikke finnes, fortsetter du med resten av mandatet.
>
> ## 4. Undersøk de gjenstående SM-2-kravene
>
> Bruk eksisterende E1–E10 og den oppdaterte krysslisten.
>
> Gjennomgå de ni delvis verifiserte kravene og de to som krever menneskelig kontroll.
>
> Kontroller om det fortsatt finnes relevante tekniske kontroller som kan gjennomføres uten menneskelig involvering.
>
> Gjennomfør disse dersom de ikke dupliserer allerede dokumentert arbeid.
>
> Samordne resten med den manuelle testprotokollen.
>
> Kontroller spesielt at FR-20 vurderes korrekt etter undersøkelsen ovenfor.
>
> Ikke marker krav som oppfylt uten tilstrekkelig bevisgrunnlag.
>
> ## 5. Teststabilitet og sluttregresjon
>
> Den interne ren-klone-prøven ga elleve tidsavbrudd, og de fire berørte testfilene bestod ved ny kjøring.
>
> Behold dagens testkonfigurasjon.
>
> Registrer korrekt at den aktuelle fulle testkjøringen ikke var grønn, selv om de berørte testfilene senere bestod.
>
> Ikke gjennomfør ytterligere omfattende belastningstesting.
>
> Dersom det er nødvendig for å dokumentere en bestemt leveranseversjon, gjennomfør én ordinær komplett testkjøring under stabile forhold.
>
> Kontroller også at eventuelle gjenværende shell-prosesser fra tidligere økter er identifisert. Avslutt bare egne prosesser som ikke lenger er nødvendige.
>
> ## 6. PR #19
>
> Jeg støtter anbefalingen om å lukke PR #19 dersom den er fullstendig erstattet av nyere dokumenterte beslutninger.
>
> Kontroller først at ingen unike, relevante beslutninger eller endringer går tapt.
>
> Hvis dette er bekreftet, dokumenter hvorfor PR-en er foreldet og lukk den.
>
> Hvis den inneholder relevante forhold som ikke er ivaretatt andre steder, presenter disse før lukking.
>
> ## 7. Oppdatert integrering og PR-status
>
> Kontroller gjeldende status for alle åpne PR-er.
>
> Undersøk om tidligere blockers er fjernet, og om nye endringer er kommet til.
>
> Fortsett med rutinemessig klargjøring av mine branches der det er nødvendig.
>
> Kontroller særlig:
>
> - Merge-konflikter.
> - CI på faktisk head.
> - Om tidligere godkjenninger fortsatt gjelder.
> - Korrekt sprint-status.
> - KI-logger.
> - Avhengigheter.
> - At PR #74 kommer etter Story 3.11.
> - At sluttregresjon og kravverifikasjon gjennomføres på riktig versjon.
>
> Ingen merge til main.
>
> ## 8. Menneskelige kontrollpunkter
>
> Kontroller at eksisterende arbeidsoversikt gir meg en effektiv og samlet prosedyre for:
>
> - KI-loggkontroll.
> - Checkpoint 1.
> - Manuell test A–D.
> - SM-2-kontroll E1–E10.
> - Formell BMAD-code-review.
> - UX-godkjenning.
> - Gruppevedtak.
> - PR-review.
> - Endelig integrering.
> - Eksterne brukertester.
>
> Jeg ønsker ikke flere parallelle sjekklister. Oppdater eksisterende arbeidsoversikt og testprotokoll ved behov.
>
> Kontroller også at de eksterne testene SM-1, SM-4 og C-5 ikke blir glemt i den endelige leveranseplanen.
>
> ## 9. Videre selvstendig arbeid
>
> Arbeid videre med alle relevante oppgaver som faktisk kan ferdigstilles innenfor mandatet.
>
> Bruk uavhengige agenter der det gir konkret verdi.
>
> Dersom en oppgave krever menneskelig involvering, dokumenterer du kontrollpunktet og fortsetter med andre tilgjengelige oppgaver.
>
> Ikke gjenta tidligere analyser uten en konkret grunn.
>
> Ikke produser nye dokumenter dersom eksisterende dokumenter kan oppdateres.
>
> Ingen nye produktfunksjoner, ingen ekstra betalt KI-bruk, ingen omgåelse av menneskelige kontrollpunkter og ingen merge til main.
>
> Når alle gjenværende selvstendige oppgaver er gjennomført, ønsker jeg at du går over til å veilede meg gjennom de menneskelige kontrollpunktene, ett om gangen.
>
> Begynn da med det kontrollpunktet som mest effektivt åpner for videre ferdigstilling.
>
> Start arbeidet nå.

Levert: FR-20-retting med test først (#78); SM-2 satt til avvik for FR-20; Checkpoint-grunnlag og tillegg i endringsforslaget (#64); sensorvurdering mot veiledningen; skjermbilder i README (#74); vurdering av #19; main merget inn i #64.
Testing: #78 2526/2528 lokalt (to tidsavbrudd), CI grønn; #64 CI grønn etter merge av main.

## Tillegg 14.12.2026

Elias har senere kjørt testene for #78 med 2528 av 2528 bestått (gjengitt av Lars 14.12; ikke kjørt av forfatteren av denne loggen). Tallet 2526/2528 over er den lokale kjøringen i økten.

## Egen innholdskontroll 14.12.2026

Lars Tellef Risøy har godkjent innholdet som deltaker og oppdragsgiver. Dette er egen innholdskontroll, ikke uavhengig menneskelig kontroll. Uavhengig kontroll: Sebastian, utført 14.12.2026 (se under).

## Menneskelig kontroll 14.12.2026

Sebastian Byfuglien har personlig kontrollert loggen, med KI-assistert beslutningsstøtte fra ChatGPT. Godkjent. FR-20-rettingen og rapporterte testresultater, inkludert Elias' 2528/2528, er gjennomgått.

- Originalprompter er ikke uavhengig kontrollert.
- Underagentenes prompter og deler av SM-2-testbeviset mangler.
- Dette er en ny kontroll, ikke en gjenoppretting av en tidligere signatur, og ingen formell PR-godkjenning.
- Ført inn av KI-agent etter instruks fra Lars, med Sebastians skrivetillatelse meddelt av Lars.
