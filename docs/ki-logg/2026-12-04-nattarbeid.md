# 2026-12-04 — Nattarbeid: godkjenninger, implementering av 1.4, 2.1 og 3.7a, og klargjøring

- **Deltakere:** Lars Tellef Risøy (til stede fra ca. kl. 23.00 til ca. kl. 23.26 4.12; deretter arbeidet KI uten oppfølging)
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5) med `bmad-build`, `bmad-correct-course` og underagenter på samme modell. Lars opplyser i prompt 1 at han på forhånd har brukt ChatGPT som beslutningsstøtte; det skjedde utenfor denne økten.
- **Kontrollert av:** Lars Tellef Risøy (godkjent 2026-12-05)

## Oppgave

Størst mulig selvstendig implementeringsfremdrift fram til 5.12 kl. 09.00, innenfor vedtatte krav og kvalitetsporter, med egne brancher og draft-PR-er og uten merge.

## Prompt (ordrett)

Prompter fra Lars, hentet fra transkripsjonen. Promptene hovedøkten sendte til underagenter, står ordrett i vedlegget `2026-12-04-nattarbeid-underagentprompter.md`.

### Prompt 1 – oppstart (4.12 kl. 23.00)

> Oppstart – Lars – Sambandet – nattarbeid 4.–5. desember 2026
> 1. Hensikt og gjennomføring
> Vi fortsetter i BMAD fase 4 – implementering.
> Jeg har siden forrige arbeidsøkt gjennomgått prosjektstatus, arbeidsfordeling, tekniske løsninger og reviewfunn med ChatGPT som beslutningsstøtte. Beslutningene nedenfor er godkjent av meg og skal legges til grunn for videre arbeid.
> Jeg har god kapasitet denne helgen og har overtatt ytterligere implementeringsansvar. Elias og Sebastian (BY) har fått utarbeidet egne oppstartsprompter basert på den oppdaterte arbeidsfordelingen.
> Målet for denne økten er størst mulig selvstendig implementeringsfremdrift frem til kl. 09.00 norsk tid 5. desember.
> Jeg er tilgjengelig i omtrent 20 minutter etter oppstart. Bruk de første ti minuttene på å frigjøre flest mulig stories for nattarbeid gjennom nødvendige avklaringer og obligatoriske godkjenninger.
> Jeg gir klarsignal til selvstendig nattarbeid innenfor fullmaktene nedenfor.
> Auto-compact, idle compaction og automatisk videreføring ved bruksgrensen er aktivert. Fortsett gjennom tilgjengelige bruksperioder når Claude Code støtter dette.
> Ikke avslutt etter én story eller arbeidsblokk dersom det finnes flere tilgjengelige oppgaver.
> 2. Oppstart og nødvendige godkjenninger
> Gjennomfør en målrettet oppstartskontroll:
>     • Les CLAUDE.md, AGENTS.md og _bmad/custom/bmad-build.toml.
>     • Bruk relevante deler av arkitektur, UX, PRD, epics, sprintplan, sprintstatus og implementeringsspesifikasjoner.
>     • Les siste sesjonslogg, issues.md og deferred-work.md.
>     • Kjør git fetch og kontroller faktisk status for main, PR-er, reviews, CI, brancher og worktrees.
>     • Kontroller relevante endringer fra Elias og BY.
> Siste kjente sesjonslogg:
> 980-2026-12-03-16-25-00-parallell-videreforing.md
> Repositoryets faktiske tilstand går foran eldre statusopplysninger, mens mine nye beslutninger nedenfor erstatter tidligere instrukser der disse er motstridende.
> Presenter umiddelbart:
>     • Stories som allerede kan implementeres.
>     • Ferdige spesifikasjoner som er klare for CHECKPOINT 1, særlig 2.1 og 3.7a.
>     • Andre modne spesifikasjoner jeg kan godkjenne samlet.
>     • Reelle tekniske blokkeringer og nødvendige menneskelige beslutninger.
>     • Eventuelle nødvendige verktøytillatelser.
> For hver nødvendig beslutning: presenter anbefalt løsning, kort begrunnelse og konsekvens for fremdriften.
> Ikke bruk tiden på omfattende statusrapportering, historikkgjennomgang eller nye analyser av beslutninger jeg allerede har tatt.
> Story 1.4 er allerede godkjent ved CHECKPOINT 1. Ikke gjenta denne godkjenningen.
> Dette promptet er ikke en forhåndsgodkjenning av ukjente eller uferdige spesifikasjoner.
> 3. Arbeidsfordeling
> Mitt ansvar:
>     • Story 1.3–1.6.
>     • Hele Epic 2, Story 2.1–2.6.
>     • Story 3.7a, 3.9 og 3.10.
>     • Testplan, testdokumenter og faglig eval-fasit.
>     • Prosjektkoordinering, sprintplan og review etter kapasitet.
> Elias:
>     • Story 3.1–3.3a og ferdigstilling av PR #8–10.
>     • Epic 4, Story 4.1–4.4.
>     • Arkitektur og evalueringsverktøy.
> Sebastian:
>     • Story 3.3b–3.6 og 3.7b.
>     • Primæransvar for 3.8.
>     • UX og mikrotekster.
> Jeg har overtatt Story 1.4 og 2.1–2.3. BY har bekreftet at han ikke hadde påbegynt disse.
> Reserveregelen for 3.7a beholdes, men Elias overtar ikke pågående arbeid uten koordinering. Story 3.8 kan omfordeles etter behov og koordinering.
> Alle kan reviewe hverandres leveranser etter kapasitet. Fra 7.–12. desember reviewer Elias og BY primært hverandres arbeid.
> Oppdater sprintplanen gjennom bmad-correct-course med ny arbeidsfordeling og korrigerte avhengigheter, inkludert motsetningen knyttet til 2.3. Ikke endre vedtatte krav eller registrer gruppevedtak som ikke har funnet sted.
> Ikke overta ytterligere stories fra andre uten koordinering.
> 4. Prosjektstatus og godkjent håndtering av reviews
> BY har 4. desember gjennomført review av PR #12, #13, #14 og #17. Ingen nye kritiske kodefeil er rapportert. Endelig Approve og enkelte kvalitetsporter gjenstår.
> Sist kjente status:
>     • #12: Sprintomprioritering. Tidligere M1 og A1 er rettet. Fortsatt utkast.
>     • #13: Story 1.3 implementert og reviewet.
>     • #14: Story 1.5 implementert og reviewet.
>     • #15: Testdokumenter merget til main i commit cbae060.
>     • #16: Reviewdokumentasjon fra Elias. Mitt reviewutkast er klargjort, men sist kjent ikke postet.
>     • #17: Story 1.6 implementert og uavhengig reviewet av BY.
>     • #8–10: Elias følger opp tidligere reviewfunn.
>     • Story 1.4: Godkjent spesifikasjon, ready-for-dev. Stabling på 1.5 er godkjent.
>     • Story 2.1 og 3.7a: Spesifikasjonsutkast foreligger.
> Jeg har godkjent følgende håndtering av reviewfunnene:
> PR #14 – Lagringsmelding
> Rett misvisende informasjon om lagringsutfall på tvers av modalinstanser.
>     • Ved bekreftet mislykket forsøk: «Lagringsforsøket mislyktes. Prøv igjen.»
>     • Ved ukjent utfall: «Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.»
>     • Ved en ny bekreftet feil etter tidligere ukjent utfall skal advarselen om det tidligere forsøket beholdes.
> Vis bare mulighet for nytt forsøk når gjeldende regler tillater det. Behold eksisterende krav om å hente planen på nytt, nødvendige sperrer og eksplisitt bekreftelse ved uavklart utfall.
> Ingen automatisk gjentakelse eller nye idempotensmekanismer.
> BY fastsetter endelig UX-ordlyd. Ikke vent med den tekniske rettelsen på mindre språklige avklaringer.
> PR #17 – Fokushåndtering
> Følg eksisterende EXPERIENCE.md og epics.md ved serverens feltfeil etter tidligere ukjent lagringsutfall:
>     • Flytt fokus til første relevante feilfelt.
>     • Vis feiloppsummeringen.
>     • Behold advarselen om tidligere ukjent lagringsutfall og gjør den tilgjengelig for skjermleser.
>     • Ikke nullstill tidligere usikkerhet som følge av en ny valideringsfeil.
> Oppdater spesifikasjon, kode og tester konsistent. Ikke innfør et nytt UX-unntak.
> BY informeres. Han fastsetter også endelig tekst ved forkasting etter ukjent utfall. Forkasting må ikke antyde at eventuell tidligere lagring reverseres.
> Øvrige Epic 1-funn
>     • Manuelle kontroller gjennomføres av meg samlet etter nattarbeidet, før merge.
>     • Bruk _bmad-output/implementation-artifacts/manuell-kontroll-epic-1.md og BYs konkrete reviewkrav.
>     • Narrator, meldingsstripe, museklikk, tabulatorstopp, fokus, Safari, skalering og projektor undersøkes gjennom relevante manuelle kontroller. Ikke bruk tid på spekulative rettelser.
>     • Gjør en avgrenset kontroll av mulig testlekkasje i 1.5 mot dokumentert løsning i 1.6. Rett dersom dette kan undergrave testresultatene.
>     • BY gjennomgår gjenværende foreløpig mikrotekst i 1.3–1.6 samlet.
>     • Utsett forsvarlige, ikke-blokkerende forbedringer. Dokumenter dem med reviewreferanse, begrunnelse, ansvar og oppfølging i eksisterende deferred-work.md eller issues.md.
> Kritiske feil, sikkerhetsproblemer, datatap, misvisende testresultater og reelle integrasjonsblokkeringer prioriteres. Obligatoriske krav og kvalitetsporter skal være oppfylt før ferdigstilling og merge.
> Ikke gjennomfør nye omfattende reviews av uendret kode. Kontroller faktiske rettelser og relevante regresjoner.
> PR #12 og #16
> BY har bekreftet at tidligere funn om KI-logg og reserveregelen for 3.7a er rettet.
> Det gjenstår å avklare korrekt godkjenningshistorikk for sprint change proposal. Den tidligere nattinstruksen refererte til et dokument fra 2. desember, mens dokumentet vi har gjennomgått med ChatGPT er datert 30. november.
> Kontroller hvilken faktisk dokumentversjon PR #12 og reviewene gjelder. Presenter riktig dokument for min gjennomlesing og uttrykkelige godkjenning hvis jeg fortsatt er tilgjengelig.
> Registrer faktisk godkjenningsdato. Ikke etterkonstruer godkjenninger. Hvis dette ikke avklares, behold PR #12 som utkast og fortsett med annet arbeid.
> Følg opp #16 ved behov, uten dobbeltarbeid eller uriktig godkjenningshistorikk.
> 5. Godkjente tekniske beslutninger
> Story 2.1 – ISO-uker
> Jeg godkjenner heltallsbasert ISO-ukeberegning i shared/dato.ts fremfor date-fns.
> Behold kalenderdatoer som strenger, tidssoneuavhengighet og eksisterende datoprinsipper. Ingen ny avhengighet eller konkurrerende datohjelper.
> Test årsskifter, ISO-ukeår, uke 53, skuddår, måneder med fire til seks kalenderuker, tidssoneuavhengighet og relevante FR-10-eksempler.
> Kontroller samsvar med eksisterende arkitektur. Dersom løsningen ligger innenfor vedtatte arkitekturbeslutninger, er Elias' særskilte forhåndsbekreftelse ikke lenger en blokkerende forutsetning. Elias informeres.
> Story 2.1 krever 1.3 for oppstart og 1.5 for ferdigstilling, ikke 1.4 eller 1.6. Følg gjeldende avhengighetsregler og godkjent stabling.
> Story 3.7a – Atomisk fullføring
> Jeg godkjenner eksisterende API-kontrakt med alternativ A for begge responsene.
> Les kontraktforslaget på feat/3-7a-atomisk-fullforing:
> _bmad-output/implementation-artifacts/forslag-3-7a-api-kontrakt.md
> Hovedprinsipper:
>     • POST /api/review/commit.
>     • Request: { aktiviteter: AktivitetInput[] }.
>     • HTTP 200: { aktiviteter: Aktivitet[] }, bare nye lagrede aktiviteter i innsendt rekkefølge.
>     • HTTP 400 med VALIDATION_FAILED og valideringsdetaljer per ugyldig aktivitet, med nullbasert indeks.
>     • Behold øvrige kontraktdetaljer, inkludert feil objektstruktur og uleselig eller for stor request.
>     • Alle aktiviteter valideres før én atomisk operasjon gjennom PlanStore.endre().
>     • Ingen delvis lagring. Tom liste gir tom liste uten skriving.
>     • Behold 1 MB-grensen og eksisterende lagringsarkitektur.
>     • Ingen nye avhengigheter, idempotensmekanismer eller automatisk gjentakelse.
> INTERNAL_ERROR og kommunikasjonsbrudd innebærer ikke nødvendigvis at planen er uendret.
> Kontroller kompatibilitet med eksisterende serverarkitektur, delte typer og tilgjengelig klientgrunnlag. Ikke gjennomfør ny alternativanalyse.
> Arbeid videre innenfor godkjent kontrakt etter obligatorisk CHECKPOINT 1. Særskilte forhåndsbekreftelser fra Elias og BY er ikke nødvendige dersom kompatibiliteten kan verifiseres tilstrekkelig innenfor gjeldende mandat. Informer dem og koordiner konkrete konflikter eller nødvendige endringer i deres grensesnitt.
> Ikke registrer bekreftelser fra dem som ikke faktisk foreligger.
> Verifiser Origin-sikkerheten etter integrasjon av PR #10. AD-17 beholdes.
> Story 3.7a prioriteres høyt fordi BY er avhengig av den. Mål: PR senest 6. desember og merge senest 8. desember, forutsatt oppfylte kvalitetsporter.
> Felles klientgrensesnitt for Epic 2
> Jeg godkjenner:
> type ApneAktivitet = (id: string, utloser: HTMLElement) => void;
> Bruk eksisterende klargjøringsgrunnlag på planning/epic-2-klargjoring.
> App eier åpen aktivitet og modaltilstand. Gjenbruk én modal for F3–F5 og eksisterende fokusmekanisme. Returner fokus til utløsende element eller dokumentert reservefokusmål, aldri til et slettet element. Bruk stabile aktivitets-ID-er som React-nøkler.
> 6. Prioritert arbeidskø
> Tilpass etter faktiske godkjenninger, avhengigheter og fremdriftsverdi:
>     1. Gjennomfør avgrensede rettelser av lagringsmelding og fokushåndtering i #14 og #17, med relevante tester.
>     2. Story 2.1 etter nødvendig spesifikasjonsgodkjenning.
>     3. Story 1.4, som allerede er godkjent.
>     4. Story 3.7a etter nødvendig spesifikasjonsgodkjenning.
>     5. Story 2.2 og 2.3.
>     6. Story 2.4–2.6.
>     7. Story 3.9 og 3.10.
>     8. Klargjøring av kommende spesifikasjoner, tester, integrasjon og nødvendig dokumentasjon.
> Flytt 3.7a frem dersom dette gir bedre samlet fremdrift og frigjør BY.
> Prioriter 2.1 før 1.4 når begge er tilgjengelige. Dersom 2.1 er blokkert, fortsett umiddelbart med 1.4 eller annen tilgjengelig oppgave.
> Ikke la mindre reviewfunn eller utsatt manuell testing fortrenge implementering.
> Arbeidskøen er ikke uttømmende. Finn ytterligere produktive oppgaver innenfor mitt ansvarsområde dersom de opprinnelige oppgavene ferdigstilles.
> Bruk eksisterende spesifikasjoner og klargjøringsgrunnlag fremfor å gjenta arbeid.
> 7. Selvstendighet og kvalitetsporter
> AGENTS.md og gjeldende BMAD-workflows gjelder.
> Ta ordinære tekniske valg og presiseringer innenfor mitt ansvarsområde selvstendig. Ikke gjør informasjonsbehov til godkjenningskrav.
>     • FORTSETT: Arbeid selvstendig innenfor vedtatte krav, arkitektur, UX og godkjente spesifikasjoner.
>     • REVIEW: Dokumenter relevant kontrollbehov. Frivillig ChatGPT-review er ikke et stoppunkt gjennom natten. Ved obligatorisk uavhengig review klargjøres leveransen, og du fortsetter med neste oppgave.
>     • BESLUTNING: Ved nødvendig menneskelig godkjenning, vesentlige kravendringer, arkitekturkonflikter eller betydelig påvirkning på andres arbeid: dokumenter problemet, anbefalt løsning og konsekvens. Parker den aktuelle oppgaven og fortsett med annet arbeid.
> Obligatorisk CHECKPOINT 1 beholdes. Vi innfører ikke et ekstra krav om at et annet gruppemedlem må godkjenne hver spesifikasjon.
> Gjennomfør TDD etter G4: test først, observer feil av riktig grunn, implementer til grønt og refaktorer med grønne tester.
> Kjør relevante tester, npm test, npm run typecheck og npm run build. Gjennomfør avgrensede regresjonstester ved rettelser.
> Skill mellom automatiske og manuelle kontroller. Ikke marker en story som ferdig dersom nødvendige kvalitetsporter gjenstår. Bruk BMADs faktiske statusmodell.
> Uavhengig bmad-code-review og PR-review kan kombineres der workflowen tillater det. BYs gjennomførte reviews beholdes. Kontroller bare eventuelle manglende obligatoriske reviewdeler, nye rettelser og relevante regresjoner.
> Ingen utvidelse av MVP.
> 8. Parallelt arbeid og integrasjon
> Min merge-rekkefølge er #13 → #14 → #17.
> Elias' merge-rekkefølge er #8 → #9 → #10.
> Min kjede prioriteres når kvalitetsportene er oppfylt, men Elias' kjede skal ikke vente unødvendig dersom den blir klar først.
> Den som merger sist, har ansvar for integrasjon av begge endringssettene mot oppdatert main.
> Bruk én branch per story, separate worktrees ved behov og oppdatert main eller eksplisitt godkjent stabling som base.
> Ikke vent på merge dersom parallell implementering er tillatt innenfor gjeldende avhengighetsregler.
> Behold begge utvikleres gyldige endringer i fellesmoduler, særlig App, shared/api.ts, shared/valider.ts, shared/grenser.ts og sprintstatus. Behold både demo-merke og årvelger, klientfrist og dokumentgrenser samt siste gyldige dokumenterte story-status.
> Ikke løs konflikter mekanisk. Parker usikre integrasjoner og fortsett med annet arbeid.
> Bruk subagenter dersom det gir reell fremdrift uten dobbeltarbeid eller samtidige konflikter i fellesmoduler.
> 9. Testplan og evalueringsspor
> Jeg beholder faglig ansvar for testplan og eval-fasit. Elias eier evalueringsverktøyet.
> Følgende er besluttet:
>     • TEST-01–04 som faglig eval-grunnlag.
>     • Minimum to kandidatmodeller og fem kjøringer per dokument per modell. Tre kjøringer som dokumentert minimum ved tidsnød.
>     • Samme analyseinstruksjoner, sammenlignbare innstillinger og låst fasit. Medium effort der dette støttes og samsvarer med planlagt bruk. Feilede kjøringer rapporteres separat.
>     • Gjentatte aktiviteter samles, selvstendige oppgaver skilles, konkrete frister inkluderes og manglende eller motstridende opplysninger beholdes.
>     • Inkluder planrelevante aktiviteter uavhengig av tropp. Utelat generell orientering og scenariohendelser uten faktisk planoppgave.
>     • Mål gjenfunne og manglende aktiviteter, falske positive, duplikater, feltkorrekthet og feltstatus, falsk sikkerhet, kildeutdrag, korrigeringsbehov, responstid og kostnad.
>     • Matching baseres på meningsinnhold, maksimalt ett hovedtreff per fasitaktivitet, separat registrering av duplikater og manuell vurdering av tvetydige treff. Ikke velg automatisk beste duplikat. Vurder også falsk sikkerhet i duplikater og falske positive.
>     • Eksisterende JSON-forslag godkjennes som utgangspunkt. Elias kan gjøre nødvendige tekniske tilpasninger.
> Behold realistiske testdokumenter, faktiske datoer og motsetninger. Elias følger opp DOCX-uttrekkets linjeskiftproblem. Skill dokumenthash fra normalisert teksthash; endelige teksthasher og kildeankre låses etter stabilt uttrekk.
> Testdokumenter, demo-svar og faglig fasit holdes adskilt.
> NFR-6 er besluttet: 300 aktiviteter fordelt på 2025–2027, omtrent 150 i 2026, 30 målinger etter vedtatt metode i Edge og Chrome, under ett sekund.
> Eval-fasit skal ferdigstilles innen 6. desember.
> Ikke generer eller godkjenn faglig eval-fasit autonomt i natt. Teknisk klargjøring innenfor mitt ansvarsområde er tillatt.
> 10. Fullmakter frem til kl. 09.00
> Jeg gir uttrykkelig tillatelse til å:
>     • Implementere godkjente stories, rette feil, skrive tester og gjennomføre nødvendige avgrensede refaktoreringer.
>     • Opprette egne brancher og worktrees.
>     • Hente oppdateringer og synkronisere egne brancher gjennom ikke-destruktive operasjoner.
>     • Committe og pushe eget arbeid til egne arbeidsbrancher.
>     • Opprette draft-PR-er og oppdatere eksisterende egne PR-er med faktiske endringer og testresultater.
> Du trenger ikke ny tillatelse for hver ordinære commit eller push innenfor dette mandatet.
> Før push: kontroller branch, PR-base, tilsiktede filer og at ingen hemmeligheter, API-nøkler, .env-filer, brukerdata eller ekte militære dokumenter inkluderes.
> Ikke tillatt:
>     • Merge til main eller direkte commit/push til main.
>     • Godkjenne egne PR-er eller registrere endelig PR-godkjenning på mine vegne.
>     • Force-push, destruktive Git-operasjoner eller endring av andres implementeringsbrancher.
>     • Endre branch protection eller omgå sikkerhetsmekanismer og verktøytillatelser.
>     • Kjøp, ekstra betalt bruk, abonnementsendringer, alternative kontoer eller omgåelse av bruksgrenser.
>     • Endre vedtatt scope eller krav.
> Dersom en operasjon krever en verktøytillatelse som mangler, skal du ikke omgå den. Parker oppgaven og fortsett med annet arbeid.
> Fullmaktene utløper kl. 09.00 norsk tid 5. desember.
> 11. Langvarig arbeid, kontekst og dokumentasjon
> Før nattarbeidet starter, opprett en lokal arbeidsfil med:
>     • Gjeldende mandat og beslutninger.
>     • Faktisk godkjente spesifikasjoner.
>     • Arbeidskø, brancher og avhengigheter.
>     • Fullmakter og sluttidspunkt.
>     • Fortløpende fremdrift, commits, tester og blokkeringer.
> Etter hver arbeidsoppgave: sikre resultatet, oppdater arbeidsfilen og fortsett med neste tilgjengelige oppgave.
> Ved context-komprimering eller automatisk gjenopptakelse leses arbeidsfilen før videre arbeid. Ikke gjenta gjennomført arbeid.
> Vedlikehold nødvendige KI-logger, sesjonslogger, spesifikasjoner og oppfølgingsdokumentasjon etter prosjektets regler.
> Ferdigstill eksisterende KI-loggutkast fra 3. desember. Dokumenter beslutningene fra 4. desember, inkludert ChatGPT som beslutningsstøtte, BYs faktiske reviewresultater og de nye godkjente tekniske avklaringene. Unngå dobbeltlogging.
> Skill mellom mine beslutninger, KI-forslag, teknisk verifikasjon og andre gruppemedlemmers faktiske godkjenninger. Ikke etterkonstruer godkjenninger eller tester.
> Klargjør nattens KI-logg for min gjennomlesing om morgenen.
> Ikke bruk kapasitet på kunstig venting, unødvendig polling, gjentatte tester av uendret kode eller omfattende rapportering.
> Kontroller lokal tid ved naturlige kontrollpunkter og etter automatisk gjenopptakelse.
> 12. Morgenrapport og avslutning
> Avslutt på et trygt kontrollpunkt senest kl. 09.00 norsk tid 5. desember. Ikke start omfattende arbeid rett før sluttidspunktet.
> Presenter én samlet morgenrapport:
>     • Implementerte og påbegynte stories, rettelser og gjenstående arbeid.
>     • Commits, brancher, PR-er, CI og lokale/upushede endringer.
>     • Faktiske testresultater, typecheck og build.
>     • Gjenstående manuelle kontroller, reviews og godkjenninger.
>     • Tekniske beslutninger, avvik, restrisiko og blokkeringer.
>     • Eventuelle avbrudd ved bruksgrensen og automatisk gjenopptakelse.
>     • Prioritert arbeidsliste for morgenen.
> Skill tydelig mellom implementert, testet, reviewklart, godkjent, merget og ferdig.
> Overordnet arbeidsordre
> Start med å frigjøre flest mulig stories gjennom nødvendige godkjenninger mens jeg fortsatt er tilgjengelig.
> Deretter:
> Implementer → test → rett → verifiser → dokumenter → commit → push innenfor fullmakten → fortsett.
> Ikke stopp for ordinære tekniske valg, frivillige reviews eller én blokkert story.
> Prioriter størst mulig reell implementeringsfremdrift uten å svekke obligatoriske kvalitetsporter, sikkerhet eller prosjektets vedtatte krav.

### Prompt 2 – godkjenninger (4.12 ca. kl. 23.05)

> Jeg godkjenner følgende:
>
> 1. Story 2.1 ved CHECKPOINT 1, inkludert spesifikasjonen, samtlige dokumenterte avvik, heltallsbasert ISO-ukeberegning, fokushåndtering og stabling på 1.5. Dokumenter nødvendige presiseringer gjennom bmad-correct-course. Ingen ny forhåndsbekreftelse fra Elias er nødvendig innenfor vedtatt arkitektur.
>
> 2. Story 3.7a ved CHECKPOINT 1, med API-alternativ A/A og øvrige foreslåtte løsninger. Origin-testen må verifiseres før ferdigstilling. Meldinger om bekreftet mislykket lagring skal bare beskrive det aktuelle forsøket. Koordiner konkrete grensesnittkonflikter ved behov.
>
> 3. Jeg godkjenner sprint-change-proposal-2026-12-02.md etter gjennomlesing. Registrer godkjenningen med faktisk dato. Klargjør #12 for endelig review og før kveldens nye arbeidsfordeling i et eget endringsforslag.
>
> 4. Publiser det klargjorte reviewutkastet for #16 som kommentar, oppdatert med korrekt godkjenningshistorikk. Ikke registrer Approve.
>
> 5. Min tidligere personlige instruks om å stoppe for KI-loggodkjenning før hver commit eller push suspenderes som ekstra kontrollpunkt gjennom nattøkten. Behold komplette KI-loggutkast for min gjennomlesing i morgen. Gjeldende gruppekrav til KI-logg og menneskelig godkjenning overstyrer fortsatt nattmandatet. Dersom disse hindrer push, sikres arbeidet lokalt.
>
> Ikke gjennomfør nye analyser av disse beslutningene.
>
> Presenter spesifikasjonene for 2.2–2.6 samlet etter hvert som de blir klare, med nødvendige avvik og beslutningspunkter. Klargjør også 3.9 og 3.10 dersom kapasiteten tillater det mens jeg fortsatt er tilgjengelig.
>
> Jeg ønsker å frigjøre flest mulig stories for nattarbeid. Følg øvrige instrukser og fullmakter fra oppstartspromptet.

### Prompt 3 – godkjenninger og avslutning for kvelden (4.12 ca. kl. 23.25)

> Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten, med følgende presiseringer:
>
> - 2.2a: Akseptansekriteriene skal fortsatt oppfylles. Ikke svekk kravene til synlighet av aktiviteter.
> - 2.2c: Nødvendige koblinger til 2.3 og 2.4 skal fungere før endelig ferdigstilling.
> - 2.6: Nytt sletteforsøk etter uavklart utfall krever eksplisitt bekreftelse.
>
> Jeg godkjenner stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher, med korrekt merge-rekkefølge og eksisterende ferdigstillingsavhengigheter.
>
> Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.
>
> Jeg legger meg nå. Ikke vent på flere svar fra meg.
>
> Fortsett med alle tilgjengelige og godkjente implementeringsoppgaver. Klargjør øvrige spesifikasjoner, tester og integrasjoner så langt gjeldende kvalitetsporter tillater det. Parker bare den enkelte oppgaven dersom den krever ytterligere menneskelig godkjenning.
>
> Utnytt subagenter der dette gir reell parallell fremdrift. Behold arbeidsfilen oppdatert, og fortsett gjennom tilgjengelige bruksperioder frem til kl. 09.00.
>
> Øvrige beslutninger, fullmakter og begrensninger i nattinstruksen gjelder uendret.
>
> Jeg ønsker ingen ytterligere rutinemessige spørsmål gjennom natten. Fortsett arbeidet.

## Lars' beslutninger i økten

- **Oppstart (prompt 1):** ny arbeidsfordeling (Lars overtok 1.4 og 2.1–2.3, og opplyser at Sebastian hadde bekreftet at disse ikke var påbegynt); ordlyd og fokushåndtering for reviewfunnene i PR #14 og #17; heltallsbasert ISO-uke; API-kontrakten for 3.7a; felles `ApneAktivitet`; testplan- og eval-parametere; fullmakter og forbud for natten.
- **Prompt 2:** CHECKPOINT 1 for 2.1 og 3.7a; godkjenning av `sprint-change-proposal-2026-12-02.md` etter gjennomlesing; publisering av reviewutkastet for #16 uten Approve; Lars' personlige KI-loggstopp suspendert for natten.
- **Prompt 3:** anbefalte løsninger og avvik for 2.2–2.6 med tre presiseringer, og stablingen 2.1 → 2.6. Beslutningene erstatter etter ordlyden ikke gjenstående menneskelig spesifikasjonsgjennomgang. KI tolket dette konservativt: CHECKPOINT 1 for 2.2–2.6 gjenstår, og ingenting av dem er implementert. 3.9 og 3.10 er ikke godkjent.
- **Senere (tilføyd ved godkjenningen):** 5.12 godkjente Lars spesifikasjonene for 2.2–2.6, 3.9 og 3.10 ved CHECKPOINT 1, endringsforslaget i #19 (med ny reviewordning), testplanmetodikken i #18, generatoren og filplasseringen i #23, de lengre testfristene i #24, og å beholde det kombinerte skjermlesernavnet foreløpig. Implementeringen av 2.2–2.6 står i `2026-12-05-implementering-2-2-til-2-6.md`.

## Andres faktiske reviews (per 5.12 kl. 04)

Sebastian har 4.12 kommentert PR #12, #13, #14 og #17. Elias registrerte 3.12 «changes requested» på #12 og kommentarer på #13 og #14. Ingen ny Approve er registrert på #12–#14 eller #17. Ingen bekreftelser fra Elias eller Sebastian er registrert på nattens beslutninger.

## Hva KI leverte

- **PR #13/#14/#17:** rettet lagringsmeldingene (#14, `348be12`) og fokus ved serverens feltfeil etter ukjent utfall (#17, `d3394eb`).
- **PR #12 og #16:** godkjenningen registrert (`5bb4db2`); reviewkommentar postet på #16.
- **PR #18:** testplan v1.2 med de besluttede parameterne. **PR #19:** endringsforslag om arbeidsfordeling (status `proposed`).
- **PR #20 (3.7a):** `POST /api/review/commit` (`server/core/fullforing.ts`, `server/http/review.ts`, typer i `shared/api.ts`, tester). Ikke ferdig: Origin-testen venter på PR #10.
- **PR #21 (2.1):** månedsvisning med ISO-uker (`shared/dato.ts`, `client/src/maned/`, hjulet, datovelger, melding).
- **PR #22 (1.4):** kategorimerker og tegnforklaring (`client/src/arshjul/`, `client/src/felles/Kategorimerke.tsx`), fiktive planfiler i `docs/testplan/planfiler/`.
- **PR #23:** forslag til fiktive testdata for NFR-6 (generator, planfil med 300 aktiviteter, test).
- **PR #24:** lengre frist for to klienttester som blar gjennom mange år.
- **Uten PR:** spesifikasjonsutkast 2.2–2.6, 3.9 og 3.10 på `planning/epic-2-klargjoring`; integrasjonsbranchen `integrasjon/natt-2026-12-04`; to lokale prøveintegrasjoner med 3.3a, Origin-testen som patch, og sjekkliste for manuell kontroll (filene ligger i `nattarbeid-2026-12-04/` utenfor repoet).

## Hva vi endret og hvorfor

Da natten var over, hadde Lars ikke gjennomgått leveransene fra tiden etter leggetid. KI sine egne valg, som da ikke var menneskelig vurdert (senere godkjenninger er merket):

- Reviewfunn i 1.4, 2.1 og 3.7a er rettet, utsatt eller avvist; hver vurdering står i triageloggen i spesifikasjonen.
- De fiktive planfilene ble lagt i `docs/testplan/planfiler/`, ikke `docs/testplan/data/`, så regelen om aldri å committe `data/` og `.gitignore` kunne stå urørt. (Filplasseringen for NFR-6-dataene godkjent av Lars 5.12.)
- Etter integrasjonsprøven fikk sidetittelen i 2.1 en sidemarg, så fokusringen ikke dekker skilletegnene (`62a687c`).
- I integrasjonsbranchen kombinerer det tilgjengelige navnet «Valgt: » med kategorifordelingen. Ingen spesifikasjon beskriver kombinasjonen. (Lars besluttet 5.12 å beholde den foreløpig.)

## Testing

Automatisk, lokalt, med `npm test`, `npm run typecheck` og `npm run build`:

| Grunnlag | Tester |
|---|---|
| 1.5 (#14) | 620 grønne |
| 1.6 (#17) | 746 grønne |
| 3.7a (#20) | 214 grønne + 1 todo |
| 2.1 (#21) | 800 grønne |
| 1.4 (#22) | 671 grønne |
| NFR-6-testdata (#23) | 680 grønne |
| Testfrister (#24) | 746 grønne |
| Integrasjonsbranch (`ebeb9c8`) | 1014 grønne + 1 todo; samme i en ren klone, der demo-appen også startet |
| Prøveintegrasjon med 3.3a (lokal) | 1200 grønne, 1 rød (`demo-manifest.test.ts`, testdokumentene mangler i demo-manifestet; eier Elias), 2 todo |

CI var grønn på #12–#14 og #17–#23 ved kontroll 5.12 ca. kl. 04.14. #24 var grønn kl. 04.19.

Enkelte lange klient- og servertester passerte tidvis fristen på 5 s på en belastet maskin og var grønne ved ny kjøring.

Agentprøver i hodeløs Edge (mål, tastaturflyt, lagringsfeil, konsoll) er gjort på de enkelte storyene og integrasjonsbranchen. **Ingen manuell kontroll, skjermleserprøve, Chrome-prøve, projektorprøve eller NFR-6-måling er gjort.**

## Kontroll og avvik

- Reviews i tre lag (Blind Hunter, Edge Case Hunter, Verification Gap) for 1.4, 2.1 og 3.7a. Det er KI-review, ikke `bmad-code-review` i fersk økt og ikke PR-review.
- En underagent (avstemming av spesifikasjonene) ble stoppet av bruksgrensen etter at commiten var pushet; innholdet i commiten er kontrollert å være pushet, men agentens sluttrapport kom aldri.
- Sesjonsloggen og `issues.md` er committet og pushet på `integrasjon/natt-2026-12-04`.
- KI-loggen for natten ble godkjent og committet først 5.12.
