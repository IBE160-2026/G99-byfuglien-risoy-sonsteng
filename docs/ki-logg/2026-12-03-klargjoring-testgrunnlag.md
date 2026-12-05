# 2026-12-03 — Teknisk klargjøring av testgrunnlag

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5). Testdokumentene er utarbeidet på forhånd av Lars med ChatGPT som faglig sparringspartner.
- **Kontrollert av:** Lars Tellef Risøy, 2026-12-03 (avsluttende visuell kontroll og godkjenning)

## Oppgave

Klargjøre fire godkjente, fiktive testdokumenter teknisk, kontrollere dem mot kravene, lage supplerende testgrunnlag og dekningsmatrise, uten å videreutvikle applikasjonen.

## Prompt (ordrett)

### Prompt 1 (limt inn)

> # Teknisk klargjøring av testgrunnlag – Sambandet
>
> ## 1. Kontekst og oppdrag
>
> Dette er en separat arbeidsøkt for klargjøring av testgrunnlaget til Sambandet i IBE160. Arbeidet gjennomføres parallelt med pågående implementering.
>
> Jeg er eier av testplanen og har nå utarbeidet og godkjent fire realistiske, fiktive testdokumenter med bistand fra ChatGPT. Dokumentenes innhold og layout er ferdigstilt.
>
> Oppgaven din er å klargjøre dokumentene teknisk, kontrollere dem mot prosjektkravene, etablere nødvendig supplerende testgrunnlag og dokumentere arbeidet.
>
> Dette er ikke en arbeidsøkt for videre implementering av applikasjonen.
>
> ## 2. Oppstart, Git og kontekstkontroll
>
> Følg etablerte prosjektinstrukser i CLAUDE.md og AGENTS.md.
>
> Jeg befinner meg ved oppstart i:
>
> `C:\IBE160 - Programmering med KI\g99-byfuglien-risoy-sonsteng`
>
> Gjeldende branch ved oppstart er `feat/1-5-opprette-aktivitet`.
>
> Denne branchen benyttes til implementeringsarbeid og skal ikke benyttes til klargjøring av testgrunnlaget.
>
> Før du endrer noen filer:
>
> - Kontroller Git-status, gjeldende branch og eksisterende worktrees.
> - Undersøk om det allerede finnes en separat worktree og branch for mitt testplanarbeid, herunder `C:\IBE160-testplan` og `planning/lars-testplan`.
> - Undersøk om denne fortsatt er egnet for oppgaven, eller om det er behov for en ny separat branch eller worktree.
> - Kontroller forholdet til origin/main og pågående implementeringsarbeid.
> - Presenter kort anbefalt arbeidsområde før eventuelle endringer i branch eller worktree.
>
> Ikke bytt branch i et arbeidsområde som benyttes av en annen aktiv sesjon. Ikke overskriv, stash, slett eller endre andres pågående arbeid.
>
> Les deretter gjeldende versjoner av relevante prosjektdokumenter, særlig:
>
> - Product Brief
> - PRD, herunder FR-17, FR-18, FR-19, FR-28, FR-30, C-1, SM-3 og NFR-10
> - EXPERIENCE.md
> - ARCHITECTURE-SPINE.md, særlig AD-11
> - epics.md
> - testplan.md
> - Gjeldende story-filer for Story 3.1, 3.3a, 4.3 og 4.4, dersom de finnes
> - Relevante beslutningslogger og sprintplan
> - Eksisterende testdata og testdokumentasjon
>
> Bruk gjeldende repository som autoritativ kilde. Identifiser eventuelle avvik mellom instruksene nedenfor og nyere prosjektbeslutninger.
>
> Kontroller hva som allerede er gjennomført før du oppretter nye filer. Unngå dobbeltarbeid.
>
> ## 3. Godkjente testdokumenter
>
> De fire godkjente dokumentene ligger i følgende lokale mappe utenfor repositoryet:
>
> `C:\IBE160 - Programmering med KI\Testdokumenter`
>
> Dokumentene har følgende godkjente filnavn:
>
> | Dokument | Hovedformål | Filnavn |
> |---|---|---|
> | TEST-01 | Kompleks øvingsordre, militær terminologi, informasjonsuttrekk og usikker informasjon | TEST-01_EXREG_FROSTLYS_FIKTIV.docx |
> | TEST-02 | Kontekstforståelse, relative datoer, fasebasert informasjon og årsskifte | TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf |
> | TEST-03 | Tabellarisk informasjon, aktivitetsgranularitet, frister og sammenstilling av hovedtekst og vedlegg | TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx |
> | TEST-04 | Administrativ planlegging, differensierte oppdrag til tropper, frister og likelydende aktiviteter | TEST-04_ADM_Materiellkontroll_mai_2027_FIKTIV.pdf |
>
> Dokumentene har allerede fått sine endelige filnavn. Det er bevisst variasjon i bruken av årstall, ukeangivelse og måned for å gjenspeile naturlig variasjon i navngivning av militære ordre.
>
> Kontroller det faktiske filformatet, ikke bare filendelsen. Dersom dokumentene med .pdf-endelse egentlig er Word-dokumenter som kun har fått endret filendelse, skal de konverteres korrekt til tekstbasert PDF.
>
> Ikke erstatt dokumentene med nye KI-genererte dokumenter.
>
> Behold originalfilene i den lokale mappen uendret. Utfør eventuell konvertering og metadatarensing på kopier.
>
> ## 4. Beslutninger om dokumentutforming
>
> Følgende beslutninger er tatt og skal respekteres:
>
> - Dokumentene skal først og fremst være realistiske arbeidsdokumenter, og deretter fungere som testgrunnlag.
> - Dokumentenes naturlige bruksområde, militære ordlyd, forkortelser, struktur og detaljeringsnivå er bevisst bevart.
> - Ordrene er tilpasset kompaninivå med direkte oppdrag til tropper, fordi troppssjefen er applikasjonens primærbruker.
> - Variasjon i layout er bevisst. Tre tekstspalter i TEST-02 og TEST-03 skal beholdes.
> - Tabellarisk dagsprogram i TEST-03 skal beholdes.
> - Naturlige gjentakelser, uoverensstemmelser, relative datoer og tvetydigheter skal ikke korrigeres automatisk.
> - Dokumentene skal ikke tilpasses mer enn nødvendig for å dekke testkravene.
> - Alle dokumenter inneholder fiktivt innhold og er merket «INGEN – FIKTIVT TESTDOKUMENT».
> - De fire dokumentene skal brukes som realistisk evalueringsgrunnlag for SM-3, samtidig som de kan benyttes i demo-modus og brukertesting.
>
> Innhold og layout er godkjent. Ikke endre disse uten min eksplisitte godkjenning.
>
> ## 5. Teknisk klargjøring
>
> Gjennomfør følgende:
>
> 1. Klargjør dokumentene i riktig mappe i repositoryet, iht. gjeldende arkitektur og story.
> 2. Behold de vedtatte filnavnene.
> 3. Behold TEST-01 og TEST-03 som DOCX.
> 4. Kontroller at TEST-02 og TEST-04 er gyldige tekstbaserte PDF-dokumenter. Konverter dem ved behov. Bevar layout, sidestruktur og lesbarhet.
> 5. Rens og kontroller dokumentmetadata, herunder forfatter, siste redaktør, personlige identifikatorer, kommentarer, sporede endringer, skjult innhold og eventuelle andre identifiserende opplysninger.
> 6. Kontroller at dokumentene er tydelig merket som fiktive i både filnavn og dokumentinnhold.
> 7. Kontroller at de ferdige dokumentene kan leses, og at tekstuttrekk fungerer, fortrinnsvis med prosjektets eksisterende tekstuttrekksmekanismer dersom disse er implementert.
> 8. Kontroller særlig tekstuttrekk fra dokumenter med tre spalter og fra tabellen i TEST-03.
> 9. Kontroller at konverteringen og metadatarensingen ikke har fjernet eller endret planleggingsrelevant informasjon.
> 10. Kontroller dokumentenes visuelle utforming etter eventuell konvertering.
>
> Behold originalfilene lokalt. Unngå unødvendige duplikater i repositoryet.
>
> Dersom nødvendige konverteringsverktøy mangler, eller tekstuttrekket gir vesentlige problemer, rapporter dette. Ikke endre godkjent layout for å omgå problemer uten min godkjenning.
>
> ## 6. Supplerende tekniske testdokumenter
>
> Kontroller hva som allerede finnes, og klargjør følgende dersom det mangler:
>
> - Én skannet PDF uten uttrekkbar tekst.
> - Ett fiktivt dokument uten aktiviteter.
>
> Dokumentet uten aktiviteter skal være et lesbart dokument med naturlig innhold, men uten planleggingsrelevante aktiviteter. Det skal ikke bare være en tom fil.
>
> Disse er separate tekniske testdokumenter og skal ikke inngå blant de fire realistiske SM-3-dokumentene.
>
> Dokumentet for prompt injection håndteres i Story 4.3. Skadede og for store dokumenter håndteres gjennom eksisterende føringer for automatiserte tester. Ikke overta dette implementeringsarbeidet i denne økten.
>
> ## 7. Dekningsmatrise
>
> Utarbeid eller oppdater dekningsmatrisen i `testdata/README.md` mot samtlige 15 demo-kanttilfeller i Story 3.1.
>
> Skill tydelig mellom:
>
> - Testtilfeller som faktisk finnes i dokumentteksten.
> - Testtilfeller som dokumentene gir grunnlag for.
> - Bevisste kanttilfeller som håndteres gjennom demo-svar.
> - Testtilfeller som fortsatt mangler.
>
> Følgende beslutninger er allerede tatt:
>
> - TEST-04 inneholder én bevisst, realistisk datofeil der sluttdato er før startdato: rydd og vask av arbeidsrom 02.–01.06.2027.
> - TEST-01 inneholder et eksempel på manglende sluttdato ved individuell oppfølging av rekrutter.
> - TEST-01 inneholder et eksempel på usikker sluttdato ved oppfølgende materiellgjennomgang.
> - TEST-01 inneholder en faglig erfaringsutveksling med potensielt tvetydig kategorisering.
> - Aktiviteten over årsskiftet i TEST-02 er 28.12.2026–08.01.2027. Denne perioden beholdes selv om epics.md angir et annet konkret datointervall. Identifiser eventuelle konsekvenser for akseptansekriteriet, men ikke endre dokumentet eller kravet på eget initiativ.
> - Merknad over 5 000 tegn håndteres gjennom demo-svar, ikke ved å utvide ordrene kunstig.
> - Det er ikke konstruert en egen aktivitet bare for å dekke kategorien «Annet».
> - Naturlige uoverensstemmelser mellom hovedtekst og vedlegg i TEST-03 beholdes.
>
> Kontroller disse opplysningene mot de faktiske dokumentene.
>
> Ikke marker et demo-kanttilfelle som ferdig verifisert bare fordi dokumentet gir grunnlag for å teste det. Skill mellom dokumentdekning, implementert demo-svar og faktisk gjennomført test.
>
> ## 8. Eval-fasit og brukerkontekst
>
> Demo-svar og eval-fasit skal holdes adskilt iht. AD-11 og testplanen.
>
> Elias har ansvar for demo-svarene. Jeg har ansvar for den faglige eval-fasiten.
>
> Jeg har besluttet å beholde dagens MVP-avgrensning uten brukerprofil, registrering av egen tropp eller automatisk filtrering etter brukerens avdeling.
>
> Eval-fasiten skal derfor omfatte alle planleggingsrelevante aktiviteter i dokumentet, ikke bare aktiviteter for én bestemt tropp.
>
> Brukeren avgjør selv hvilke forslag som skal godkjennes eller avvises. Ansvarsområde og relevans for brukeren er forskjellige forhold.
>
> Ved senere brukertesting og Excel-sammenligning kan deltakeren tildeles rollen som troppssjef for en bestemt tropp.
>
> Valgfri brukerkontekst ved dokumentopplasting kan vurderes som fremtidig videreutvikling, men inngår ikke i MVP. Erfaringer fra SM-3 og SM-4 kan gi et empirisk grunnlag for å vurdere nytten av denne funksjonaliteten.
>
> Undersøk om formatet for eval-fasit er definert i gjeldende Story 4.4 eller avklart med Elias. Presenter formatet og et kort skjematisk eksempel dersom formatet er kjent.
>
> Dersom formatet ikke er avklart, identifiser hva som må koordineres med Elias. Ikke fastsett formatet ensidig.
>
> Ikke utarbeid de faglige eval-fasitene eller gjennomfør KI-evaluering i denne arbeidsøkten.
>
> ## 9. Prosessdokumentasjon og faglig begrunnelse
>
> Dokumenter arbeidet iht. prosjektets etablerte KI-logg og beslutningslogger.
>
> Bevar særlig følgende metodiske begrunnelser:
>
> ### Representativitet og realisme
>
> - Fire ulike ordretyper er valgt for å representere ulike planleggingsbehov i troppssjefens arbeidshverdag.
> - Kompaninivå med direkte oppdrag til tropper er valgt for å sikre relevans for primærbrukeren.
> - Variasjon i layout, tekstspalter, tabeller, nummerering og filnavn er beholdt for å representere naturlig variasjon i dokumenter.
> - Variasjon i layout utfordrer også applikasjonens tekstuttrekk.
> - Militært fagspråk, forkortelser og naturlige gjentakelser er bevart for å teste domeneforståelse.
> - Naturlige uklarheter er beholdt for å evaluere håndtering av usikker informasjon.
>
> ### Testmetodikk
>
> - Kun et begrenset antall kanttilfeller er bevisst introdusert for å balansere testdekning mot realisme.
> - Dokumentene inneholder ulike datoformater, relative datoer, frister, ukenumre, flerdagsaktiviteter og aktiviteter over årsskiftet.
> - Realistiske evalueringsdokumenter er adskilt fra konstruerte tekniske testdokumenter og demo-kanttilfeller.
> - Dokumentene er ikke ytterligere tilpasset bare for å sikre dekning av samtlige kategorier.
> - Eval-fasiten skal godkjennes før KI-evaluering for å redusere risikoen for at fasiten påvirkes av modellens resultater.
>
> ### Arbeidsmetode og KI-bruk
>
> - Testgrunnlaget er utarbeidet av meg med ChatGPT som faglig sparringspartner og dokumentstøtte, adskilt fra implementeringsarbeidet i Claude Code.
> - Jeg har styrt utformingen, vurdert dokumentenes realisme og tatt de faglige beslutningene.
> - Claude Code benyttes til teknisk klargjøring, kravkontroll, integrasjon og teknisk testarbeid.
> - Denne arbeidsdelingen skal bevare et faglig forankret testgrunnlag og redusere risikoen for at dokumentene tilpasses den tekniske implementeringen.
>
> Dokumenter faktiske beslutninger og gjennomført arbeid, ikke bare generelle intensjoner. Unngå dobbeltlogging og unødvendig omfattende dokumentasjon.
>
> Dokumentasjonen skal kunne benyttes som grunnlag for refleksjonsrapporten senere i prosjektet.
>
> ## 10. Avgrensning
>
> Du skal ikke:
>
> - Endre godkjent innhold eller layout i de fire ordrene.
> - Endre originalfilene i den lokale dokumentmappen.
> - Endre PRD, UX-spesifikasjon, arkitektur eller akseptansekriterier uten godkjenning.
> - Implementere nye applikasjonsfunksjoner.
> - Overta Elias sitt pågående implementeringsarbeid eller ansvar for demo-svar.
> - Utarbeide faglige eval-fasiter.
> - Gjennomføre analyse med ekstern språkmodell.
> - Ferdigstille øvrige åpne beslutninger i testplanen på eget initiativ.
> - Committe eller pushe uten min godkjenning.
>
> Bruk kontrollert selvstendighet og gjennomfør ordinær teknisk klargjøring uten unødvendige stopp etter at arbeidsområde og branch er avklart.
>
> Stopp ved vesentlige kravkonflikter eller risiko for å overskrive pågående arbeid.
>
> Prioriter effektiv ressursbruk. Bruk underagenter bare når det gir en konkret fremdriftsgevinst. Unngå omfattende parallelle analyser av de samme dokumentene.
>
> ## 11. Sluttleveranse
>
> Presenter en konsis, etterprøvbar oppsummering av:
>
> 1. Gjeldende arbeidsområde, branch og Git-status.
> 2. Filer som er opprettet eller endret.
> 3. Endelige testdokumenter og verifiserte filformater.
> 4. Resultat av metadata- og tekstuttrekkskontroll.
> 5. Resultat av visuell kontroll.
> 6. Dekningsmatrisen mot de 15 kanttilfellene.
> 7. Eventuelle mangler, avvik og nødvendige beslutninger.
> 8. Hvor metodiske valg og KI-bruk er dokumentert.
> 9. Gjeldende format for eval-fasit, dersom det er avklart.
> 10. Hva som gjenstår før jeg kan utarbeide fasitene.
> 11. Hvilke endringer som anbefales committet.
>
> Avslutt med relevant kontrollstatus iht. prosjektets etablerte arbeidsmodell.
>
> Prioriter faktisk klargjøring av testgrunnlaget fremfor ytterligere planleggingsdokumenter.

### Svar på to spørsmål fra KI (valg blant forslag)

- Arbeidsområde: «Ny branch fra main (Recommended)»
- Fiktiv-merke i TEST-01 og TEST-03: «Én linje i brødteksten (Recommended)»

### Prompt 2 (etter at Lars avviste en kommando)

> Fortsett arbeidet, men erstatt sletteoperasjonen `rm ny/*` med opprettelse av en ny, unik midlertidig mappe. Bevar eksisterende filer. Gjennomfør deretter resterende teknisk klargjøring som planlagt.

### Prompt 3 (limt inn, etter sluttleveransen)

> Jeg er i hovedsak fornøyd med leveransen og har følgende beslutninger og merknader:
>
> 1. Behold de seks testdokumentene og dekningsmatrisen slik de nå foreligger. Jeg skal selv gjennomføre en siste visuell kontroll av dokumentene.
>
> 2. Funnet om manuelle linjeskift i DOCX er viktig. Dokumenter dette som en teknisk svakhet i tekstuttrekket som Elias må vurdere før manifestets hasher og eval-fasitens kildeankre låses. Ikke endre ordrene eller applikasjonskoden i denne arbeidsøkten.
>
> 3. Årsskifteperioden 28.12.2026–08.01.2027 beholdes. Min anbefaling til gruppen er å presisere akseptansekriteriet i Story 3.1 slik at det samsvarer med perioden i dokumentet. Det sentrale er å teste en aktivitet over årsskiftet.
>
> 4. Min faglige vurdering er at aktiviteten med sluttdato før startdato i TEST-04 bør inngå i eval-fasiten. Vi må skille mellom kunstige feil som introduseres i demo-svaret, og feil som faktisk finnes i kildedokumentet. Sistnevnte er relevant for evalueringen av KI-uttrekket. Dette avklares med Elias før fasitformatet låses.
>
> 5. Dokumenter tekstuttrekksproblemet som et konkret læringspunkt til refleksjonsrapporten. Bruken av realistiske dokumenter med naturlig layout har avdekket en teknisk svakhet som enklere testdokumenter potensielt ikke ville avdekket.
>
> 6. Kontroller om endringene i issues.md kan skape merge-konflikter med planning/lars-testplan eller det parallelle implementeringsarbeidet. Foreslå en enkel løsning dersom det er nødvendig.
>
> 7. KI-loggen skal vises i sin helhet, med de faktiske promptene ordrett, uten forkortelser eller [...]. Behold også de faktiske beslutningene, testresultatene, avvikene og begrensningene.
>
> 8. Utarbeid en kort overleveringsmelding til Elias med de konkrete avklaringene han må bidra til:
>    - Manuelle linjeskift i DOCX-uttrekket.
>    - Registrering av dokumentene i manifest og demo-svar.
>    - Årsskifteperioden i Story 3.1.
>    - Datofeilen i eval-fasiten.
>    - Endelig fasitformat, granularitet og matching.
>
> Ikke start ytterligere implementeringsarbeid. De åpne avklaringene med Elias skal ikke unødvendig forsinke overleveringen av selve testdokumentene.
>
> Presenter hele KI-loggen for endelig godkjenning før commit og push.

### Prompt 4 (limt inn, etter den visuelle kontrollen)

> Under den visuelle kontrollen har jeg identifisert én endring jeg ønsker å gjennomføre før endelig godkjenning.
> Jeg beslutter at følgende standard skal gjelde for samtlige seks testdokumenter:
>     • «INGEN – FIKTIVT TESTDOKUMENT» skal stå i gjennomgående topptekst på hver side. For den skannede PDF-en skal merkingen være synlig øverst i selve bildet.
>     • _FIKTIV beholdes i filnavnet.
>     • Fjern øvrig fiktiv-merking fra brødtekst, titler og undertitler.
>     • Fjern unødvendige formuleringer som «oppdiktet bygg», «fiktiv avdeling» og «kun til testing», slik at dokumentene fremstår som naturlige arbeidsdokumenter.
>     • Behold øvrig innhold, layout, struktur, datoer og testtilfeller uendret.
> Dette erstatter min tidligere godkjenning av fiktiv-merking i brødteksten.
> Begrunnelsen er at testdokumentene skal representere realistiske dokumenter fra primærbrukerens arbeidshverdag. Gjentatte henvisninger til at innholdet er fiktivt, kan redusere realismen og potensielt påvirke språkmodellens tolkning.
> Jeg er kjent med at Mammoth ikke leser topptekst i DOCX, og at manifesttesten derfor kan avvise dokumentene. Dokumenter dette som et avklaringspunkt med Elias. Vurder om kontrollen av fiktiv-merking kan utføres separat fra applikasjonens ordinære tekstuttrekk, uten å svekke sikkerhetskravene i C-1.
> Ikke endre applikasjonskode, manifesttest eller akseptansekriterier i denne økten.
> Gjennomfør endringene på repositoryets kopier, behold originalene uendret, og gjenta relevante kontroller av layout, metadata og tekstuttrekk. Dokumenter beslutningen og oppdater README, KI-logg og overleveringsmeldingen til Elias.
> Presenter resultatet før endelig godkjenning, commit og push.

### Prompt 5 (limt inn, endelig godkjenning)

> Jeg har gjennomført den avsluttende visuelle kontrollen og godkjenner de seks testdokumentene, dekningsmatrisen, merkestandarden og KI-loggen.
>
> Jeg støtter forslaget om separat kontroll av fiktiv-merking, men dette skal avklares med Elias og ikke implementeres i denne arbeidsøkten.
>
> Jeg godkjenner foreslått håndtering av brancher og logger.
>
> Gjennomfør følgende:
>
> 1. Lagre den godkjente KI-loggen med meg som kontrollør. Dokumenter den avsluttende menneskelige kontrollen og godkjenningen.
> 2. Commit testdata og KI-loggen på planning/lars-testdata.
> 3. Overfør sesjonsloggen og de nye punktene i issues.md til planning/lars-testplan uten å overskrive eksisterende arbeid.
> 4. Commit loggendringene på planning/lars-testplan.
> 5. Push begge branchene.
> 6. Opprett PR fra planning/lars-testdata mot main, med Elias som reviewer.
> 7. Kontroller at PR-en er avgrenset til testgrunnlaget og tilhørende KI-logg.
> 8. Kontroller at ingen pågående implementeringsbrancher er påvirket.
>
> Ikke merge PR-en selv.
>
> Håndter de ukommitterte kopiene av sesjonsloggen og issues.md i testdata-worktreet etter at korrekt overføring og commit er verifisert. Ikke slett annet arbeid.
>
> Behold samtlige åpne avklaringer med Elias som oppfølgingspunkter.
>
> Presenter commit-ID-er, push-resultater, PR-lenke, endelig Git-status for begge worktrees og den oppdaterte overleveringsmeldingen til Elias.
>
> Ikke start ytterligere implementeringsarbeid. Denne arbeidsøkten avsluttes etter gjennomført overlevering.

## Menneskelig kontroll og godkjenning

- Lars gjennomførte en visuell kontroll av dokumentene, som førte til endringen av merkestandarden (prompt 4).
- Etter endringen gjennomførte Lars en avsluttende visuell kontroll og godkjente de seks testdokumentene, dekningsmatrisen, merkestandarden og KI-loggen (prompt 5, 2026-12-03).
- Etter godkjenningen er loggen supplert med kontrollør, prompt 5, dette avsnittet og de to beslutningene fra prompt 5; linjen om at den avsluttende kontrollen gjensto, er fjernet. Resten er som godkjent.
- Commit, push og pull request utføres av KI etter denne godkjenningen.

## Hva KI leverte

- Ny branch `planning/lars-testdata` fra `origin/main` i worktree `C:\IBE160-testdata`.
- `testdata/`: TEST-01–TEST-04 (to DOCX, to PDF eksportert med Microsoft Word), TEKNISK-01 (skannet PDF) og TEKNISK-02 (dokument uten aktiviteter). De to tekniske dokumentene er laget av KI.
- Metadatarensing på kopier, kontroll av tekstuttrekk og layout, og `testdata/README.md` med dekningsmatrise mot de 15 kanttilfellene, avvik, beslutningsbegrunnelser og et læringspunkt til refleksjonsrapporten.
- Sesjonslogg og åpne punkter i `.logs/lars-tellef-risoy/`.
- Kontroll av konfliktrisiko i `issues.md`, forslag til løsning og utkast til overleveringsmelding til Elias.
- Etter prompt 4: ny merkestandard gjennomført på repokopiene, nye kontroller, forslag til separat merkekontroll og oppdatert README og overleveringsmelding.

## Beslutninger

- Egen branch fra `main`, for en liten pull request til Story 3.1 (Lars).
- Først: merkelinjen «INGEN – FIKTIVT TESTDOKUMENT» på forsiden i TEST-01 og TEST-03, fordi manifesttesten krever merket i uttrukket tekst (Lars). **Erstattet** av merkestandarden under.
- Merkestandard for alle seks dokumentene (Lars, etter visuell kontroll): merkingen bare i gjennomgående topptekst på hver side (øverst i bildet for den skannede PDF-en), `_FIKTIV` i filnavnet, ingen annen fiktiv-merking eller formuleringer som «oppdiktet» og «kun til testing». Begrunnelse: realistiske arbeidsdokumenter, og gjentatt fiktiv-merking kan påvirke språkmodellens tolkning. Lars er kjent med at manifesttesten kan avvise .docx-filene.
- Applikasjonskode, manifesttest og akseptansekriterier endres ikke; merkekontrollen avklares med Elias (Lars).
- De seks dokumentene og dekningsmatrisen beholdes (Lars, før beslutningen om merkestandard).
- Linjeskiftsvakheten dokumenteres og vurderes av Elias før hasher og kildeankre låses; verken ordrene eller applikasjonskoden endres i denne økten (Lars).
- Årsskifteperioden 28.12.2026–08.01.2027 beholdes. Lars anbefaler gruppen å presisere akseptansekriteriet i Story 3.1. Ikke vedtatt.
- Lars' faglige vurdering: aktiviteten med sluttdato før startdato i TEST-04 bør inngå i eval-fasiten. Avklares med Elias.
- De åpne avklaringene skal ikke unødvendig forsinke overleveringen av testdokumentene (Lars).
- Lars støtter forslaget om separat kontroll av fiktiv-merkingen. Det avklares med Elias og implementeres ikke i denne økten.
- Lars godkjenner håndteringen av brancher og logger: testgrunnlag og KI-logg i egen PR fra `planning/lars-testdata`, sesjonslogg og `issues.md` på `planning/lars-testplan`. KI merger ikke PR-en.

## Hva vi endret og hvorfor

- Lars avviste en kommando som slettet filer i en midlertidig mappe; KI fortsatte i nye, unike mapper og bevarte eksisterende filer.
- Etter gjennomgangen ble README utvidet med Lars' anbefaling, faglige vurdering og læringspunktet.
- Etter den visuelle kontrollen: merkelinjen i TEST-01 og TEST-03 er fjernet, og de to tekniske dokumentene er laget på nytt uten fiktiv-merking utenom toppteksten (øverst i bildet for TEKNISK-01) og filnavnet. «(fiktiv)» er fjernet fra dokumenttittelen i TEKNISK-02. TEST-02 og TEST-04 er uendret. Plassholderne «TEST-TLF-01», «TEST-INO-001» og «TEST-KOST-01» i TEST-01 er beholdt som ordreinnhold. Forrige versjoner er bevart i en midlertidig mappe.
- Eval-fasit, demo-svar, applikasjonskode, PRD, arkitektur, `epics.md` og `testplan.md` er ikke laget eller endret.

## Testing

Alt kjørt 2026-12-03, på kopier utenfor repoet der appkode var involvert.

### Første runde (med merkelinje i brødteksten i TEST-01 og TEST-03)

- Tekstuttrekk og analysepipeline fra `origin/feat/3-3a-analyse-api` på alle seks filene: tekstdokumentene leses og er under tegngrensen (5 384, 5 744, 8 744, 7 787 og 1 191 tegn), TEKNISK-01 gir `NO_TEXT`. De andre gir `DEMO_UNKNOWN_DOCUMENT`, som ventet med tomt manifest.
- `tests/server/demo-manifest.test.ts` samme sted: 9 grønne, 1 rød. Den røde er ventet, fordi dokumentene ikke er i manifestet eller `UNNTAK`.
- `main` med de nye dokumentene: `npm test` 177/177 (13 testfiler), `npm run typecheck` og `npm run build` grønne.
- Word-XML sammenlignet før og etter metadatarensing; uttrukket tekst i TEST-01 og TEST-03 avviker fra originalen bare med merkelinjen. Originalfilene har uendrede sjekksummer.
- Sider sammenlignet piksel for piksel før og etter rensing: like, bortsett fra posisjonsavvik under 0,1 pt på side 1 i TEST-03 (samme tekst). Visuell kontroll av oversiktsbilder av sidene, gjort av KI.
- Søk i de ferdige filene etter personnavn, forfatterfelt, kommentarer, sporede endringer og skjult tekst: ingen treff.
- Fletting av `issues.md` simulert med `git merge-file` mot ni brancher: én konfliktblokk mot `planning/lars-testplan`, `feat/1-5-opprette-aktivitet`, `feat/1-6-feltvalidering`, `feat/2-1-manedsvisning` og `feat/3-7a-atomisk-fullforing`.
- Ikke kjørt: CI, test med demo-svar, manuell test i appen, analyse med språkmodell. Testene er ikke kjørt på nytt etter de siste tekstendringene i README og loggene.

### Andre runde (gjeldende filer, ny merkestandard)

- Words eksport og PDF-ene: merkingen står én gang øverst på hver side og ingen andre steder i TEST-01–TEST-04 og TEKNISK-02. TEKNISK-01 er kontrollert visuelt av KI.
- Søk etter «fiktiv», «oppdikt», «kun til testing», «testdokument», «syntetisk» og «virkelig avdeling» i .docx-XML (uten stilfilen), PDF-tekst og PDF-metadata: treff bare i toppteksten.
- TEST-01 og TEST-03: uttrukket tekst identisk med originalene; sider sammenlignet piksel for piksel med eksport av originalene er like, bortsett fra et ubetydelig avvik på side 1 i TEST-03. TEST-02 og TEST-04 er byte-like forrige versjon. Originalfilene har uendrede sjekksummer.
- Metadata og personnavn i de ferdige filene: ingen forfatter eller redaktør, ingen treff på navnesøk, kommentarer, sporede endringer, skjult tekst eller `rsid`.
- Uttrekk og pipeline fra `origin/feat/3-3a-analyse-api`: 5 354, 5 744, 8 714, 7 787 og 1 115 tegn (TEST-01–04 og TEKNISK-02), TEKNISK-01 gir `NO_TEXT`.
- `kontrollerOppforing` per dokument med tomt demo-svar: TEST-02 og TEST-04 består; TEST-01, TEST-03, TEKNISK-01 og TEKNISK-02 avvises på fiktiv-merkingen.
- `tests/server/demo-manifest.test.ts` med tomt manifest: 9 grønne, 1 rød (som ventet).
- Prototype av separat merkekontroll: de fem dokumentene med tekst godkjent; TEKNISK-01 og et .docx uten topptekst avvist. Første kjøring stoppet med en feil i prototypen på den negative kontrollen; rettet og kjørt på nytt.
- `main` med de gjeldende dokumentene: `npm test` 177/177 (13 testfiler), `npm run typecheck` og `npm run build` grønne.
- Ikke kjørt: CI, test med demo-svar, manuell test i appen, analyse med språkmodell.

## Kontroll og avvik

- Tekstuttrekket (`mammoth.extractRawText`) fjerner manuelle linjeskift i DOCX (34 i TEST-01, 3 i TEST-03) og leser ikke topptekst.
- Med merkestandarden avviser manifestkontrollen TEST-01, TEST-03 og TEKNISK-02. Om topptekst oppfyller «merket som fiktivt … i selve teksten» i Story 3.1, må avklares med Elias.
- Språkmodellen vil se merkingen på hver side i PDF-ene, men ikke i .docx-filene.
- Story 3.1 oppgir 30.12.2026–02.01.2027; TEST-02 har 28.12.2026–08.01.2027.
- Story 3.1 holder *ugyldig*-kanttilfellene utenfor eval-fasiten; TEST-04 har en slik aktivitet i selve dokumentet.
- Formatet for eval-fasit er ikke avtalt, så vidt repoet viser.
- Den første skannede PDF-en viste tankestrek feil; rettet og kontrollert på nytt.
- En Word-automasjonsprosess som KI startet, ble hengende etter første eksport og ble avsluttet av KI.

## Begrensninger

- Ingen av de 15 kanttilfellene har demo-svar eller er testet med demo-svar.
- Virkningen av linjeskiftsvakheten på språkmodellens resultater er ikke målt.
- Prototypen av merkekontrollen sjekker ikke at hver seksjon og sidetype i et .docx viser en merket topptekst, og bruker `jszip`, som bare er installert som avhengighet av `mammoth`.
- Sidetall og visuell kontroll bygger på Words eksport på én maskin.
