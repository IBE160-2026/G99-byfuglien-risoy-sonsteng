# 2026-12-12 — Story 3.11: gjennomføring av UX-polering (UX-01 til UX-09)

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:**
  - **ChatGPT** (modell og versjon ikke oppgitt og ikke verifisert): faglig sparringspartner utenfor Claude Code-økten, brukt til utarbeidelse av gjennomføringsmandatet, kritisk vurdering av resultatene, kvalitetssikring og oppfølging av beslutninger. Promptene derfra er ikke tilgjengelige i denne øktens historikk og er ikke gjengitt.
  - **Claude Code** (Claude Sonnet 5.5, `claude-sonnet-5-5`): all implementasjon, testing, dokumentasjon, git-operasjoner (push til arbeidsbranchen og oppdatering av draft-PR #64 etter mandatet) og denne loggen.
  - **Separat generell agent i Claude Code** (startet av Claude Code i fersk kontekst; modell ikke verifisert): uavhengig kodegjennomgang av UX-poleringen.
- **Kontrollert av:** Lars Tellef Risøy som deltakende gruppemedlem, 2026-12-12 (godkjent med fem presiseringer, innarbeidet). Uavhengig kontroll fra et annet gruppemedlem gjenstår og skjer i PR-reviewen.

## Oppgave

Gjennomføre Story 3.11 – UX-polering (UX-01 til UX-09) etter det godkjente endringsforslaget fra 11.12 (se [2026-12-11-ux-polering-story-3-11-forslag.md](2026-12-11-ux-polering-story-3-11-forslag.md)): fullføre planleggingsdokumentene, ta baseline, implementere med test først, kvalitetssikre, dokumentere og oppdatere draft-PR #64. Lars ga et gjennomføringsmandat, et tilleggsmandat for selvstendig nattarbeid og, 12.12, en liste med etterarbeid før den manuelle sluttkontrollen. Sprint Change Proposal er godkjent av Lars som grunnlag for gjennomføring på separat branch; det er ikke formelt vedtatt av gruppen. Ingen merge til main og ingen formell godkjenning på vegne av andre er gitt eller registrert.

## Prompt (ordrett)

Promptene er hentet ordrett fra øktens samtalehistorikk. Verktøyets innpakningstagger (`<pasted_content>`) og systempåminnelser er ikke tatt med. Ingen tekst er kuttet. Øktens to automatiske meldinger («Your claude.ai usage limit has reset. Continue the task you were working on when the limit was reached; do not repeat work that is already complete.», 11.12 kl. 23:01 norsk tid, og en sammendragsmelding ved kontekstkomprimering kl. 00:25) er systemmeldinger og ikke prompter fra Lars. Prompter til ChatGPT er ikke tilgjengelige i denne historikken (jf. det åpne punktet fra 11.12).

### Prompt 1 (11.12, kl. 21:25 norsk tid)

> # Gjennomføringsmandat – Story 3.11 UX-polering
>
> ## 1. Oppdrag og hensikt
>
> Jeg godkjenner Sprint Change Proposal for Story 3.11 – UX-polering som grunnlag for videre gjennomføring på en separat branch.
>
> Oppdraget er å gjennomføre hele UX-poleringen, fra oppdatering av planleggingsgrunnlaget til ferdig implementert, testet, dokumentert og kvalitetssikret pull request.
>
> Arbeid mest mulig selvstendig innenfor mandatet nedenfor. Jeg ønsker ikke å godkjenne hver enkelt tekniske detalj, filendring, test eller hvert enkelt steg i BMAD-prosessen.
>
> Målet er å komme så langt som praktisk mulig frem mot endelig godkjenning og merge til main, uten unødvendige avbrudd.
>
> Jeg ønsker at større beslutningspunkter, faglige avveininger og manuelle kontroller samles opp, slik at jeg kan ta stilling til flere forhold samtidig.
>
> ## 2. Utgangspunkt og gjeldende status
>
> Ta utgangspunkt i:
>
> - Gjeldende worktree: `worktrees/ux-polering-2026-12-11`.
> - Arbeidsbranch: `planning/ux-polering-2026-12-11`.
> - Draft PR #64 – «Forslag til Story 3.11 – UX-polering».
> - `_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-11-ux-polering.md`.
> - Mine dokumenterte faglige beslutninger i endringsforslaget.
> - Gjeldende PRD, DESIGN.md, EXPERIENCE.md, ARCHITECTURE-SPINE.md, epics.md, testplan og sprint-status.yaml.
> - AGENTS.md, CLAUDE.md og prosjektets BMAD-konfigurasjon.
> - Relevante sesjonslogger, KI-logger og åpne punkter.
>
> Tidligere arbeid:
>
> - Endringsanalysen er ferdigstilt.
> - Sprint Change Proposal er utarbeidet, kontrollert og publisert.
> - Commit `2b369b4` inneholder endringsforslaget.
> - Commit `0bb50c1` inneholder sesjonsloggen.
> - Commit `af1610b` inneholder KI-loggen.
> - De to siste commitene er foreløpig kun lokale.
> - PR #64 er opprettet som draft.
> - Ingen applikasjonskode er endret som del av UX-poleringen.
> - Ingen formell godkjenning fra Sebastian eller gruppen er registrert.
> - Jeg har godkjent videre gjennomføring på separat branch.
>
> Start med å kontrollere:
>
> - Git status.
> - Gjeldende branch og worktree.
> - Lokale upushede commits.
> - Oppdatert origin/main.
> - Eksisterende PR #64 og relevante øvrige PR-er.
> - Eventuelle endringer som påvirker gjennomføringsgrunnlaget.
>
> Behold tidligere arbeid og de to lokale loggcommitene. Inkluder disse ved neste push til arbeidsbranchen.
>
> Ikke berør andre branches eller worktrees unødvendig.
>
> ## 3. Beslutningsmandat
>
> Jeg tar ansvar for videre gjennomføring og godkjenner at du selvstendig utfører rutinearbeid og tekniske presiseringer innenfor det dokumenterte endringsforslaget.
>
> Du har mandat til å:
>
> - Gjennomføre relevante BMAD-workflows.
> - Oppdatere planleggingsdokumenter på arbeidsbranchen.
> - Opprette og spesifisere Story 3.11.
> - Gjøre nødvendige tekniske valg innenfor vedtatt arkitektur.
> - Implementere UX-punktene i henhold til endringsforslaget.
> - Opprette, oppdatere og kjøre tester.
> - Feilsøke og rette implementeringsfeil.
> - Gjennomføre regresjonstesting.
> - Forbedre kodekvalitet innenfor storyens omfang.
> - Oppdatere relevant dokumentasjon.
> - Gjennomføre automatisert kvalitetssikring.
> - Opprette avgrensede commits.
> - Pushe eget arbeid til arbeidsbranchen.
> - Oppdatere eksisterende draft PR #64.
> - Dokumentere sesjoner, KI-bistand, beslutninger og åpne punkter.
>
> Du trenger ikke be om godkjenning for hvert enkelt slikt steg.
>
> Jeg godkjenner videre arbeid med endringsforslaget, men dette er ikke det samme som formell godkjenning fra gruppen eller UX-ansvarlig.
>
> Endringer som krever godkjenning utover mitt mandat, kan utvikles som forslag på arbeidsbranchen, forutsatt at dette er forenlig med prosjektets arbeidsregler. De skal ikke registreres som formelt vedtatt av gruppen før slik godkjenning faktisk foreligger.
>
> Endelig godkjenning av PR-en fra et annet gruppemedlem, samt nødvendige godkjenninger av endret UX og storyavhengigheter, innhentes før merge til main.
>
> Ingen godkjenning fra andre gruppemedlemmer skal konstrueres eller antas.
>
> ## 4. Selvstendig arbeidsform og beslutningshåndtering
>
> Skill mellom tre kategorier av beslutninger.
>
> ### A – Rutinebeslutninger
>
> Dette er beslutninger som ligger innenfor gjeldende krav, arkitektur, akseptansekriterier og mitt dokumenterte mandat.
>
> Eksempler:
>
> - Teknisk implementering.
> - Komponentstruktur innenfor eksisterende arkitektur.
> - Navngivning.
> - CSS-justeringer.
> - Testutforming.
> - Feilretting.
> - Mindre dokumentasjonspresiseringer.
> - Gjenbruk av eksisterende komponenter.
>
> Ta disse selvstendig. Ikke avbryt arbeidet for å be om godkjenning.
>
> ### B – Beslutninger som bør vurderes av meg
>
> Eksempler:
>
> - Alternative løsninger med merkbare UX-konsekvenser.
> - Uklarheter i spesifikasjonene.
> - Avveininger mellom kompleksitet og brukeropplevelse.
> - Funn som kan påvirke teststrategien.
> - Forbedringer eller svakheter ved mitt opprinnelige forslag.
> - Restrisiko som bør aksepteres av et menneske.
>
> Registrer disse fortløpende i en samlet beslutningsliste med:
>
> - Beslutnings-ID.
> - Bakgrunn og problemstilling.
> - Relevante alternativer.
> - Fordeler og ulemper.
> - Din begrunnede anbefaling.
> - Konsekvens dersom anbefalingen velges.
> - Om beslutningen blokkerer videre arbeid.
>
> Dersom beslutningen ikke blokkerer videre arbeid, fortsetter du med øvrige oppgaver.
>
> Du kan benytte en foreløpig, reversibel løsning innenfor mandatet dersom dette er hensiktsmessig. Dokumenter antakelsen tydelig.
>
> Samle opp flere beslutningspunkter før du ber om min vurdering.
>
> Ikke opprett beslutningspunkter for trivielle tekniske valg som du selv kan håndtere forsvarlig.
>
> ### C – Kritiske eller blokkerende beslutninger
>
> Stopp den berørte delen av arbeidet dersom du identifiserer:
>
> - Behov for endring av PRD eller MVP.
> - Vesentlige arkitekturendringer.
> - Behov for nye avhengigheter eller ny teknologi.
> - Endringer i validerings-, lagrings- eller sikkerhetslogikk utover mandatet.
> - Risiko for datatap.
> - Risiko for å overskrive andre gruppemedlemmers arbeid.
> - Vesentlige konflikter mellom styrende dokumenter.
> - Manglende godkjenninger som etter prosjektets arbeidsregler faktisk blokkerer videre arbeid.
> - Endringer som ikke kan gjennomføres forsvarlig innenfor eksisterende mandat.
>
> Fortsett med uavhengige oppgaver dersom dette er mulig.
>
> Ikke stopp hele arbeidet dersom det finnes andre relevante oppgaver du kan gjennomføre.
>
> ### Generell arbeidsform
>
> Vær kritisk til både mine forslag og dine egne løsninger.
>
> Ikke implementer forslag ukritisk dersom du avdekker svakheter, utilsiktede konsekvenser eller bedre alternativer.
>
> Samtidig skal du unngå unødvendig analyse, overengineering og administrasjon.
>
> Følg prosjektets arbeidsregler og relevante BMAD-workflows. Mandatet er ikke en instruks om å omgå nødvendige kontrollpunkter.
>
> Dokumenter vesentlige beslutninger, avvik og begrunnelser underveis, slik at arbeidet kan videreføres dersom konteksten må komprimeres eller en ny økt må startes.
>
> ## 5. Gjennomføringsrekkefølge
>
> ### Fase A – Ferdigstill bmad-correct-course
>
> Fortsett arbeidet med det eksisterende Sprint Change Proposal.
>
> - Kontroller at endringsforslaget er konsistent og oppdatert.
> - Dokumenter min godkjenning av videre gjennomføring på arbeidsbranchen.
> - Behold korrekt skille mellom min godkjenning og eventuell formell gruppegodkjenning.
> - Oppdater relevante styrende dokumenter i samsvar med endringsforslaget, som foreslåtte endringer på arbeidsbranchen.
> - Opprett Story 3.11 med fullstendige akseptansekriterier og avhengigheter.
> - Bruk relevant BMAD-workflow for oppdatering av sprint-status.yaml.
> - Ikke oppdater story-status manuelt i strid med arbeidsreglene.
> - Kontroller samsvar mellom PRD, UX-spesifikasjoner, arkitektur, stories og testplan.
>
> Foreldet registrert BMAD-status for andre stories skal ikke alene blokkere arbeidet dersom nødvendige implementeringer og kvalitetsforutsetninger er dokumentert og ivaretatt.
>
> Ikke utvid oppdraget til generell opprydding i BMAD-status. Registrer eventuelle relevante avvik separat.
>
> ### Fase B – Baseline og implementeringsforberedelser
>
> Før applikasjonskoden endres:
>
> - Kontroller nødvendige avhengigheter.
> - Installer prosjektets eksisterende avhengigheter dersom nødvendig.
> - Kjør `npm run typecheck`, `npm test` og `npm run build`.
> - Dokumenter baseline og eventuelle eksisterende feil.
> - Skill mellom feil som allerede finnes på origin/main, og feil introdusert av UX-poleringen.
> - Identifiser relevante testfiler og komponenter.
>
> Ikke påta deg omfattende feilretting utenfor Story 3.11. Dersom eksisterende feil påvirker gjennomføringen, registrer dem og vurder om arbeidet kan fortsette.
>
> ### Fase C – Implementering med bmad-build
>
> Gjennomfør Story 3.11 i henhold til prosjektets BMAD-prosess og godkjente faglige føringer.
>
> #### UX-01 – Årsnavigering
>
> - Slå sammen pil og årstall til én navigeringsknapp i hver retning.
> - Vis foregående, nåværende og neste år.
> - Eksempel: «‹ 2025» – «2026» – «2027 ›».
> - Ett tabulatorstopp per navigeringsretning.
> - Behold tilgjengelige navn og fokusstyring.
> - Behold eksisterende navigeringslogikk.
> - Månedsnavigeringen er allerede implementert i samsvar med intensjonen og beholdes uendret.
> - Ikke innfør en ny kontroll for direkte valg av årstall.
>
> #### UX-02 – Feltmeldinger
>
> - Implementer den komplette meldingstabellen fra Sprint Change Proposal.
> - Bruk korte, konkrete og handlingsorienterte formuleringer.
> - Bruk «gyldig dato» fremfor «ekte dato».
> - Behold skillet mellom manglende, ugyldig og usikker.
> - Behold eksisterende valideringslogikk og godkjenningsvilkår.
> - Behold nødvendig informasjon om at for lange merknader må kortes ned eller fjernes, og aldri forkortes automatisk.
> - Kontroller at endrede strenger ikke introduserer utilsiktede konsekvenser i klient, server eller tester.
>
> #### UX-03 – Kalenderikon
>
> - Erstatt eksisterende glyph med et intuitivt inline SVG-kalenderikon.
> - Ingen nye avhengigheter.
> - Behold tilgjengelig navn, tastaturstøtte, fokusring og eksisterende krav til klikkflate.
>
> #### UX-04 – Visuell behandlingsstatus
>
> Bruk følgende statustokens:
>
> - Godkjent: `#0F5C2E`, hakeikon og tekst.
> - Avvist: `#9F141A`, kryssikon og tekst.
> - Ubehandlet: `#525252`, sirkelsymbol og tekst.
>
> Behold eksisterende farger for blokkerende feil, usikkerhet og tastaturfokus.
>
> Farge skal aldri være eneste informasjonsbærer.
>
> Bruk eksisterende designstruktur og dokumenter kontrastberegningene. Behold prosjektets kontrastkrav og mål.
>
> Oransje skal fortsatt være forbeholdt tastaturfokus.
>
> #### UX-05 – Problemmerker på avviste forslag
>
> - Skjul alle problemmerker på avviste forslag i forslagsoversikten.
> - Dette inkluderer manglende eller ikke-verifiserte kildeutdrag.
> - Behold underliggende feltstatus, kildeinformasjon og validering.
> - Vis fortsatt relevante problemer dersom brukeren åpner forslaget i detaljvisningen.
> - Godkjenning av et tidligere avvist forslag skal fortsatt kreve at blokkerende problemer er rettet.
> - Behold relevante problemmerker på ubehandlede og godkjente forslag.
>
> #### UX-06 – Godkjenn- og avvisknapper
>
> - Godkjenn: egen grønn bekreftende knappvariant med hakeikon og tekst.
> - Avvis: rød tekst, rød kant, kryssikon og tekst.
> - Svart beholdes som ordinær primærknapp.
> - Behold sperrede tilstander, synlige årsaker, tastaturstøtte og oransje fokusring.
> - Bruk eksisterende design- og tokenstruktur, ikke tilfeldige hardkodede farger.
>
> #### UX-07 – Automatisk navigering
>
> - Kontroller at eksisterende implementering automatisk navigerer til neste ubehandlede forslag etter godkjenning eller avvisning.
> - Kontroller behandling i ikke-lineær rekkefølge og omgjøring av tidligere beslutninger.
> - Suppler med relevante tester.
> - Ikke endre fungerende kode unødvendig.
>
> #### UX-08 – Automatisk overgang til oppsummering
>
> - Åpne eksisterende F8 automatisk når siste ubehandlede forslag godkjennes eller avvises, forutsatt at ingen godkjente forslag har blokkerende feil.
> - Overgangen skal utløses av selve behandlingshandlingen, ikke en generell effekt.
> - Brukeren skal kunne gå tilbake og endre tidligere beslutninger uten automatisk retur til F8.
> - Behold tydelig informasjon om siste behandlingshandling.
> - Behold informasjon om antall godkjente og avviste forslag, aktiviteter som skal lagres, berørte kalenderår og duplikatvarsel.
> - Håndter tilfeller hvor alle forslag er avvist.
> - Dersom et godkjent forslag har blokkerende feil, skal automatisk overgang ikke skje.
> - Behold eksplisitt «Fullfør og lagre».
> - Ingen aktiviteter skal lagres automatisk.
>
> UX-08 skal ligge i én isolert, reversibel commit med tilhørende kode, tester og dokumentendringer.
>
> Det skal være mulig å reversere UX-08 uten å introdusere motsetninger mellom kode og spesifikasjoner eller å fjerne øvrige UX-forbedringer.
>
> #### UX-09 – Dupliserte statusmeldinger
>
> - Fjern unødvendige dupliserte visuelle tilbakemeldinger.
> - Én synlig statusmelding kan samtidig fungere som tilgjengelig live-region.
> - Behold nødvendig skjermleserstøtte.
> - Unngå duplisert tilbakemelding i både F7 og F8.
> - UX-09 skal fungere uavhengig av UX-08.
>
> ### Krav til implementeringen
>
> - Følg Sprint Change Proposal og Story 3.11.
> - Gjennomfør TDD for automatisk testbare akseptansekriterier.
> - Gjenbruk eksisterende komponenter og designstruktur.
> - Ingen utvidelse av MVP.
> - Ingen nye avhengigheter uten eksplisitt godkjenning.
> - Ingen unødvendige arkitekturendringer.
> - Ingen endring i validerings- eller lagringslogikk utover dokumentert mandat.
> - Ingen refaktorering som ikke er nødvendig for oppdraget.
>
> Bruk avgrensede commits i henhold til endringsforslagets plan. Behold særlig isoleringen av UX-08.
>
> ### Fase D – Testing og kvalitetssikring
>
> Kjør relevante tester fortløpende.
>
> Kontroller spesielt:
>
> - Samtlige akseptansekriterier.
> - Regresjon i eksisterende funksjonalitet.
> - Tastaturnavigasjon og fokusstyring.
> - Tilgjengelige navn og skjermleserstøtte.
> - Kontrast og bruk av farge.
> - Navigasjon mellom år og måneder, inkludert årsskiftet.
> - Godkjenning og avvisning i ikke-lineær rekkefølge.
> - Omgjøring av tidligere beslutninger.
> - Automatisk overgang til oppsummering.
> - Tilfeller hvor alle forslag avvises.
> - Tilfeller med blokkerende feltproblemer.
> - At ingen aktiviteter lagres uten eksplisitt fullføring.
> - At valideringens semantiske resultater er uendret, med unntak av de godkjente tekstendringene.
> - At dupliserte statusmeldinger er fjernet uten å svekke tilgjengeligheten.
>
> Kjør som minimum:
>
> - `npm run typecheck`
> - `npm test`
> - `npm run build`
>
> Ved feil skal du undersøke årsaken og rette den selvstendig dersom dette ligger innenfor mandatet.
>
> Ikke svekk tester eller akseptansekriterier for å oppnå grønt resultat.
>
> Skill mellom:
>
> - Automatiske tester som faktisk er gjennomført.
> - Manuelle tester som faktisk er gjennomført.
> - Tester som gjenstår.
> - Forhold som ikke kan verifiseres i ditt tilgjengelige miljø.
>
> Gjennomfør nettleserbasert og visuell kontroll selv dersom du har nødvendige verktøy.
>
> For manuelle kontroller som krever min involvering, skal du utarbeide en samlet og konkret testinstruks.
>
> ### Fase E – bmad-code-review
>
> Gjennomfør en kritisk kodegjennomgang med relevant BMAD-workflow.
>
> Kodegjennomgangen skal foregå i en fersk og uavhengig kontekst i samsvar med prosjektets arbeidsregler.
>
> Dersom dette kan gjennomføres med en separat agent eller ny økt som oppfyller arbeidsreglene, gjør det.
>
> Dersom dette krever en handling fra meg eller et annet gruppemedlem, ferdigstiller du først alt øvrig arbeid og registrerer dette som et gjenstående kontrollpunkt.
>
> Undersøk særlig:
>
> - Samsvar med akseptansekriterier.
> - Logiske feil og uforutsette tilstander.
> - Regresjonsrisiko.
> - Universell utforming.
> - Kodekvalitet.
> - Unødvendig kompleksitet.
> - Samsvar mellom kode og dokumentasjon.
> - Mangelfull testdekning.
> - Uønskede konsekvenser for andre stories.
> - Om UX-08 faktisk kan reverseres separat.
>
> Rett funn selvstendig når de ligger innenfor mandatet.
>
> Samle større eller prinsipielle funn til min vurdering.
>
> Kjør relevante tester på nytt etter feilretting.
>
> Ikke registrer uavhengig kodegjennomgang som gjennomført dersom den faktisk ikke er gjennomført.
>
> ### Fase F – Dokumentasjon og koordinering
>
> Kontroller at relevante dokumenter er oppdatert i samsvar med implementeringen:
>
> - DESIGN.md.
> - EXPERIENCE.md.
> - epics.md.
> - Story 3.11.
> - Sprint Change Proposal.
> - sprint-status.yaml gjennom relevant workflow.
> - Testdokumentasjon og relevante testbevis.
> - Sesjonslogger.
> - KI-logger.
> - Åpne punkter.
>
> Koordiner mot Story 3.9, Story 3.10, PR #30 og PR #31.
>
> Unngå sirkulære avhengigheter og dobbeltarbeid.
>
> Ikke overta andre gruppemedlemmers arbeid eller endre deres branches uten godkjenning.
>
> Identifiser hvilke sluttester som påvirkes av UX-poleringen, og hvilke tester som bør gjennomføres eller gjentas mot sluttversjonen.
>
> Ikke gjennomfør omfattende arbeid med andre stories som del av dette oppdraget.
>
> ### Fase G – Klargjøring av PR
>
> Når alt arbeid som kan gjennomføres selvstendig er ferdig:
>
> - Kontroller samlet diff mot oppdatert origin/main.
> - Kontroller commit-historikken.
> - Kontroller at ingen irrelevante filer, hemmeligheter eller reelle sensitive testdata er inkludert.
> - Kontroller at tidligere loggcommits er ivaretatt.
> - Push gjennomført arbeid til arbeidsbranchen.
> - Oppdater eksisterende draft PR #64 med implementering, dokumentasjon, testresultater og relevante beslutninger.
> - Kontroller CI-resultatene.
> - Dokumenter eventuelle konflikter, avhengigheter eller gjenstående tester.
> - Dokumenter hvilke faglige beslutninger som fortsatt krever formell godkjenning.
> - Behold PR-en som draft frem til min samlede sluttkontroll.
>
> Ikke opprett unødvendige nye PR-er dersom eksisterende PR #64 kan benyttes forsvarlig.
>
> Ikke merge til main.
>
> ## 6. Samlet beslutningsgrunnlag til meg
>
> Når du har kommet så langt som mulig, presenter én samlet sluttrapport.
>
> Rapporten skal være konkret og oversiktlig, slik at jeg kan kontrollere arbeidet og ta nødvendige beslutninger før PR-en sendes til et annet gruppemedlem.
>
> ### A – Gjennomført arbeid
>
> Presenter en tabell med:
>
> | UX-ID | Planlagt endring | Faktisk implementering | Teststatus | Gjenstående arbeid |
>
> Inkluder samtlige UX-punkter fra UX-01 til UX-09.
>
> Oppgi også:
>
> - Oppdaterte dokumenter.
> - Opprettede stories og akseptansekriterier.
> - Gjeldende BMAD-status.
> - Commit-ID-er.
> - Branch og PR-status.
>
> ### B – Kvalitetssikring
>
> Presenter:
>
> - Baseline før implementering.
> - Antall og resultat av automatiske tester etter implementering.
> - Resultat av typecheck.
> - Resultat av build.
> - CI-status.
> - Resultat av kodegjennomgang.
> - Funn som er rettet.
> - Eventuelle gjenstående funn.
> - Kjente svakheter og restrisiko.
>
> Skill tydelig mellom verifiserte resultater og antakelser.
>
> ### C – Samlet beslutningsliste
>
> Presenter alle forhold som krever min vurdering i én samlet tabell:
>
> | ID | Beslutningspunkt | Alternativer | Anbefaling | Konsekvens | Blokkerende? |
>
> Prioriter beslutninger som faktisk har betydning for brukeropplevelse, funksjonalitet, kvalitet eller prosjektets videre arbeid.
>
> Ikke inkluder trivielle beslutninger du allerede har mandat til å ta.
>
> Dersom det ikke finnes vesentlige beslutningspunkter, skal dette fremgå eksplisitt.
>
> ### D – Manuell testinstruks til meg
>
> Lag én samlet, praktisk testinstruks for sluttkontroll av UX-poleringen.
>
> For hver test skal du oppgi:
>
> - Hva jeg skal gjøre.
> - Hvordan testen gjennomføres.
> - Hvilket resultat jeg skal forvente.
> - Hvilket UX-punkt eller akseptansekriterium testen verifiserer.
> - Hva jeg bør se etter av eventuelle feil.
>
> Inkluder nødvendige kontroller av:
>
> - Årsvelger.
> - Tastaturnavigasjon.
> - Datovelgerens ikon.
> - Feltmeldinger.
> - Behandlingsstatus.
> - Godkjenn- og avvisknapper.
> - Avviste forslag.
> - Automatisk navigering.
> - Automatisk overgang til oppsummering.
> - Retur fra oppsummering.
> - Blokkerende feil.
> - Alle forslag avvist.
> - Statusmeldinger.
> - Kontrast og fokus.
> - Skjermleser.
>
> Oppgi konkrete kommandoer for å starte applikasjonen og hvilket testgrunnlag jeg bør bruke.
>
> Bruk kun fiktive testdata.
>
> ### E – Dokumentasjon og sporbarhet
>
> Presenter:
>
> - Status for sesjonslogger.
> - Status for KI-logger.
> - Status for åpne punkter.
> - Dokumenterte beslutninger og avvik.
> - Eventuelle utestående kontroller fra andre gruppemedlemmer.
>
> Ikke bruk tid på å innhente tidligere ChatGPT-prompter som ikke er tilgjengelige i Claude Code-historikken. Dette er allerede registrert som et åpent dokumentasjonspunkt.
>
> Dokumenter KI-bistanden i denne gjennomføringen i henhold til prosjektets arbeidsregler.
>
> ### F – Klarhet for endelig godkjenning
>
> Presenter hva som konkret gjenstår før PR #64 kan godkjennes og merges.
>
> Skill mellom:
>
> 1. Arbeid Claude fortsatt kan utføre.
> 2. Beslutninger jeg må ta.
> 3. Manuelle tester jeg må gjennomføre.
> 4. Uavhengig kodegjennomgang som eventuelt gjenstår.
> 5. Formelle endringsgodkjenninger som eventuelt gjenstår.
> 6. PR-godkjenning fra et annet gruppemedlem.
> 7. Eventuelle krav til grønn CI.
>
> Gi til slutt en begrunnet vurdering av om PR-en er:
>
> - Klar for min sluttkontroll.
> - Klar for gruppegodkjenning.
> - Ikke klar, med konkrete begrunnelser.
>
> Ikke påstå at PR-en er klar for merge dersom nødvendige godkjenninger eller kvalitetskrav gjenstår.
>
> ## 7. Absolutte begrensninger
>
> - Ikke merge til main.
> - Ikke commit direkte til main.
> - Ikke godkjenn egen PR på vegne av andre.
> - Ikke registrer formell gruppegodkjenning som ikke er gitt.
> - Ikke marker Story 3.11 som endelig ferdig dersom manuell verifikasjon, uavhengig godkjenning eller andre ferdigstillingskriterier gjenstår.
> - Ikke gjennomfør destruktive Git-operasjoner.
> - Ikke overskriv andre gruppemedlemmers arbeid.
> - Ikke introduser nye avhengigheter uten godkjenning.
> - Ikke utvid oppdraget til andre stories eller generell opprydding.
> - Ikke skjul feil, avvik eller manglende testresultater.
> - Ikke svekk eksisterende krav, tester eller sikkerhetsmekanismer.
> - Ikke omgå prosjektets BMAD-workflows eller arbeidsregler.
> - Ikke bruk reelle sensitive dokumenter eller data.
>
> ## 8. Kontinuitet og håndtering av kontekst
>
> Dette oppdraget kan kreve betydelig arbeid og flere BMAD-workflows.
>
> Sørg derfor for at fremdrift, beslutninger, testresultater og gjenstående oppgaver er dokumentert underveis.
>
> Dersom konteksten må komprimeres eller en ny økt må startes:
>
> - Dokumenter hvor arbeidet befinner seg.
> - Dokumenter hvilke faser som er gjennomført.
> - Dokumenter relevante commits og testresultater.
> - Dokumenter åpne beslutningspunkter.
> - Dokumenter neste konkrete arbeidssteg.
> - Ivareta sesjonslogg i henhold til CLAUDE.md.
> - Fortsett fra dokumentert status fremfor å gjenta hele analysen.
>
> Dersom en ny økt krever en handling fra meg, presenter en komplett og kort videreføringsprompt sammen med status.
>
> ## 9. Instruks om oppstart og stoppunkt
>
> Start arbeidet nå.
>
> Ikke presenter en ny omfattende gjennomføringsplan for godkjenning. Planleggingsgrunnlaget er allerede utarbeidet, og dette er mitt mandat for gjennomføring.
>
> Ikke stopp mellom fasene for rutinemessig godkjenning dersom prosjektets arbeidsregler og mitt mandat tillater videre arbeid.
>
> Arbeid selvstendig, undersøk problemer, rett feil, gjennomfør tester og dokumenter underveis.
>
> Samle opp større beslutningspunkter fremfor å avbryte arbeidet hver gang et spørsmål oppstår.
>
> Stopp først når:
>
> - Videre fremdrift faktisk krever min involvering, og det ikke finnes andre relevante oppgaver du kan gjennomføre.
> - Et obligatorisk menneskelig kontrollpunkt krever godkjenning.
> - Arbeidet er ferdig implementert og kvalitetssikret så langt det lar seg gjøre, og er klart for min samlede sluttkontroll.
>
> Målet er at jeg ved neste vesentlige involvering skal kunne gjennomgå et konkret resultat, ta nødvendige beslutninger, gjennomføre samlede manuelle tester og deretter klargjøre PR-en for endelig godkjenning fra et annet gruppemedlem.
>
> Begynn med Git-kontroll og bmad-correct-course, og fortsett deretter selvstendig gjennom de relevante fasene.

### Prompt 2 (11.12, kl. 21:45, sendt mens Claude jobbet)

> # Tilleggsmandat – selvstendig nattarbeid og kontinuitet
>
> Jeg kommer nå til å være utilgjengelig i flere timer. Fortsett derfor selvstendig med det pågående gjennomføringsmandatet for Story 3.11 – UX-polering.
>
> Alle tidligere faglige beslutninger, rammebetingelser, arbeidsregler og begrensninger gjelder fortsatt.
>
> ## Hovedmål
>
> Ferdigstill så mye som mulig av den pågående prosessen frem mot en ferdig implementert, testet, dokumentert og kvalitetssikret PR #64, klar for min samlede sluttkontroll.
>
> Ikke stopp ved avslutningen av en enkelt fase dersom du har mandat til å fortsette med neste fase.
>
> ## Selvstendig arbeid
>
> - Fortsett fra nåværende fremdrift. Ikke start analysen eller planleggingen på nytt.
> - Gjennomfør resterende BMAD-workflows i riktig rekkefølge.
> - Implementer gjenstående UX-forbedringer.
> - Gjennomfør TDD, regresjonstesting, feilretting og kvalitetssikring.
> - Gjennomfør uavhengig code review i fersk kontekst dersom tilgjengelige verktøy og arbeidsregler tillater det.
> - Rett relevante funn og kjør nødvendige tester på nytt.
> - Oppdater dokumentasjon, sesjonslogger og KI-logger.
> - Gjennomfør avgrensede commits og push til eksisterende arbeidsbranch.
> - Oppdater draft PR #64.
> - Kontroller CI og rett eventuelle relevante feil.
>
> Ta rutinemessige og tekniske beslutninger selvstendig innenfor mandatet.
>
> Ikke stopp for å avklare mindre spørsmål med meg. Dersom du møter større beslutninger, registrer dem med alternativer, anbefaling, konsekvenser og eventuell restrisiko. Fortsett med uavhengige oppgaver mens beslutningen avventes.
>
> Ikke omgå obligatoriske menneskelige kontrollpunkter.
>
> ## Håndtering av kvotegrense
>
> Vi nærmer oss ukentlig brukskvote. Sørg derfor for god kontinuitet før eventuell avbrytelse.
>
> Dokumenter fortløpende:
>
> - Nåværende fase og fremdrift.
> - Gjennomførte oppgaver.
> - Gjenstående oppgaver.
> - Relevante beslutninger og antakelser.
> - Opprettede commits.
> - Testresultater.
> - Åpne funn og feil.
> - Neste konkrete arbeidssteg.
>
> Bruk prosjektets eksisterende mekanismer for sesjonslogging og dokumentasjon av fremdrift. Sørg for at arbeidet kan gjenopptas uten at tidligere analyse må gjentas.
>
> Dersom du treffer brukskvoten, benytt Claude Codes innebygde funksjonalitet for automatisk gjenopptakelse etter kvotens nullstilling dersom denne er tilgjengelig og aktivert.
>
> Når kvoten nullstilles:
>
> - Fortsett automatisk fra siste dokumenterte fremdriftspunkt.
> - Kontroller repositoryets status før videre arbeid.
> - Gjenoppta uferdige oppgaver.
> - Ikke gjenta allerede gjennomført arbeid uten faglig grunn.
> - Fortsett gjennom de resterende fasene i gjennomføringsmandatet.
>
> Ikke kjøp ekstra brukskreditter, aktiver betalingsbasert merforbruk, oppgrader abonnementet eller forsøk å omgå kvotegrensene.
>
> Dersom konteksten komprimeres, skal du bevare gjennomføringsmandatet, beslutningene og fremdriftsstatusen.
>
> ## Prioritering
>
> Prioriter arbeidet i følgende rekkefølge:
>
> 1. Ferdigstille pågående oppgaver.
> 2. Implementere resterende UX-punkter.
> 3. Automatiske tester og feilretting.
> 4. Kritisk kodegjennomgang.
> 5. Retting av funn og ny regresjonstesting.
> 6. Samsvar mellom kode, krav og dokumentasjon.
> 7. Oppdatere PR #64 og kontrollere CI.
> 8. Utarbeide samlet beslutningsgrunnlag og manuell testinstruks til meg.
>
> Ikke utvid arbeidet til andre stories eller generell prosjektopprydding.
>
> ## Absolutte begrensninger
>
> - Ingen merge til main.
> - Ingen commits direkte til main.
> - Ingen destruktive Git-operasjoner.
> - Ingen godkjenning på vegne av andre gruppemedlemmer.
> - Ingen konstruerte godkjenninger eller testresultater.
> - Ingen endringer utenfor gjennomføringsmandatet.
> - Ingen nye betalte tjenester eller ekstra KI-kostnader.
> - Ingen svekkelse av sikkerhetsmekanismer eller prosjektets arbeidsregler.
>
> ## Stoppunkt
>
> Fortsett så lenge det finnes relevant arbeid som kan utføres forsvarlig og selvstendig.
>
> Stopp først når hele oppdraget er ferdigstilt så langt som mulig, eller når et obligatorisk menneskelig kontrollpunkt faktisk hindrer all videre fremdrift.
>
> Når jeg kommer tilbake, ønsker jeg én samlet rapport med:
>
> - Gjennomført arbeid per UX-punkt.
> - Gjeldende status for Story 3.11.
> - Testresultater og CI-status.
> - Resultater fra kodegjennomgang.
> - Gjenstående feil og restrisiko.
> - Samlede beslutningspunkter som krever min vurdering.
> - Konkrete manuelle tester jeg må gjennomføre.
> - Dokumentasjonsstatus.
> - Commit-ID-er og PR-status.
> - Hva som gjenstår før endelig godkjenning og merge til main.
>
> Målet er å redusere mitt gjenstående arbeid til nødvendige faglige beslutninger, manuell sluttkontroll og koordinering av endelig godkjenning.
>
> Fortsett arbeidet nå, uten å be om ytterligere rutinemessig godkjenning.

### Prompt 3 (12.12, kl. 09:19)

> Jeg har gjennomgått sluttrapporten fra nattens arbeid.
>
> Mine foreløpige beslutninger:
>
> - B1: Jeg heller mot å slå sammen de to tellelinjene i F8, men avventer visuell kontroll av den faktiske implementeringen før endelig beslutning.
> - B2: Behold UX-08 i PR #64.
> - B3: Gjennomfør kontrastkontroll før eventuelle ytterligere designendringer.
> - B4: Behold foreløpig eksisterende piler i månedsvelger og datovelger. Vurderes under manuell testing.
> - B5: Jeg godkjenner «Usikker merknad».
>
> Før jeg starter den manuelle sluttkontrollen, ønsker jeg at du selvstendig ferdigstiller følgende:
>
> 1. Kontroller hvorfor Story 3.11 fortsatt står som backlog. Kontroller at relevante BMAD-workflows faktisk er gjennomført, inkludert bmad-build og bmad-code-review. Oppdater status gjennom korrekt workflow dersom grunnlaget tillater det. Ikke marker storyen som done før alle ferdigstillingskrav er oppfylt.
>
> 2. Verifiser at UX-08 fortsatt kan reverseres separat etter C6b. Test samlet reversering av 05f8717 og 448dc54 i et isolert miljø uten å endre den eksisterende arbeidsbranchen.
>
> 3. Undersøk den ustabile baselinetesten. Dokumenter resultatet, men ikke utvid oppdraget til generell feilretting utenfor Story 3.11.
>
> 4. Utarbeid komplett KI-logg for gjennomføringsøkten, inkludert nattarbeidet, automatisk gjenopptakelse, implementeringen, testingen, kodegjennomgangen og mine beslutninger. Presenter den for min kontroll.
>
> 5. Gjennomfør tilgjengelige automatiserte nettleser- og kontrastkontroller dersom dette kan gjøres med eksisterende verktøy og uten nye avhengigheter.
>
> 6. Kontroller at PR #64 fortsatt er oppdatert og at CI er grønn.
>
> Deretter skal du hjelpe meg med å starte den manuelle sluttkontrollen.
>
> Kontroller at jeg starter riktig versjon av applikasjonen fra worktree og branch for UX-poleringen. Gi meg konkrete kommandoer og presenter de manuelle testene i en hensiktsmessig rekkefølge.
>
> Jeg ønsker å gjennomføre testene sammen med deg, i mindre grupper, slik at vi kan vurdere resultatene og gjøre nødvendige sluttjusteringer underveis.
>
> Ingen merge til main og ingen formell godkjenning på vegne av andre gruppemedlemmer.

### Prompt 4 (12.12, etter gjennomgang av dette utkastet)

> Jeg har kontrollert KI-loggutkastet og godkjenner det med følgende presiseringer:
>
> 1. Oppgi også ChatGPT som faglig sparringspartner, brukt til utarbeidelse av gjennomføringsmandatet, kritisk vurdering av resultatene, kvalitetssikring og oppfølging av beslutninger.
>
> 2. Presiser at Sprint Change Proposal er godkjent av meg som grunnlag for gjennomføring på separat branch, ikke formelt vedtatt av gruppen.
>
> 3. Beskriv den ustabile baselinetesten som sannsynligvis tids- eller belastningsavhengig, med mindre årsaken er endelig verifisert. Ikke konkluder sterkere enn testgrunnlaget tillater.
>
> 4. Behold den åpne og korrekte dokumentasjonen av at bmad-build og bmad-code-review ikke ble gjennomført som formelle workflows under nattarbeidet.
>
> 5. Jeg godkjenner KI-loggen som deltakende gruppemedlem. Uavhengig kontroll fra annet gruppemedlem gjenstår i PR-review.
>
> Lagre KI-loggen, oppdater relevante åpne punkter, commit og push dokumentasjonsendringene til arbeidsbranchen.
>
> ## Oppfølging av BMAD-prosessavvik
>
> Jeg vurderer det som viktig at vi følger prosjektets vedtatte BMAD-prosess, også når implementeringen allerede er gjennomført.
>
> Undersøk derfor hvordan vi kan gjennomføre de manglende workflowene for Story 3.11 mot den eksisterende implementeringen.
>
> - Gjennomfør bmad-build i den grad workflowen støtter kontroll og ferdigstilling av allerede implementert arbeid.
> - Opprett nødvendige story- og spesifikasjonsartefakter på korrekt måte.
> - Kontroller eksisterende implementering mot samtlige akseptansekriterier.
> - Identifiser eventuelle mangler som ikke allerede er avdekket.
> - Gjennomfør bmad-code-review som formell workflow i en fersk kontekst.
> - Gjenbruk eksisterende kode, tester og dokumentasjon der dette er forsvarlig.
> - Ikke implementer fungerende kode på nytt uten faglig grunn.
> - Ikke konstruer historiske testresultater eller påstå at workflowene ble gjennomført før implementeringen.
> - Dokumenter prosessavviket og hvordan det er fulgt opp.
> - Oppdater BMAD-status gjennom relevante workflows.
>
> Arbeid selvstendig med dette så langt prosjektets arbeidsregler tillater det.
>
> Dersom workflowene krever en ny økt, et særskilt mandat eller annen menneskelig involvering, presenter en kort og konkret videreføringsinstruks.
>
> Deretter skal vi gjennomføre den manuelle sluttkontrollen i de fire testgruppene du har foreslått.
>
> Ingen merge til main. Ingen formell godkjenning på vegne av andre gruppemedlemmer.

## Hva KI leverte

Alt ligger på `planning/ux-polering-2026-12-11` og er pushet til draft-PR #64 (siste pushede commit `735daa3`). Commit-ID-er:

| Commit | Innhold |
|---|---|
| `6b9bd1c` C1 | DESIGN.md/EXPERIENCE.md/epics.md/Sprint Change Proposal som forslag, tokens i `global.css`, ny Story 3.11 |
| `b9fab7e` | `3-11-ux-polering-av-kjerneflyten: backlog` i `sprint-status.yaml` (sprint-planning-skriptet), rettet overskrift i epics.md |
| `f2beabc`, `e45ec33` C2 | UX-01 årsvelger med én knapp per retning, UX-03 SVG-kalenderikon |
| `c17e593` C3 | UX-04 behandlingsstatus med ikon, UX-05 ingen merker på avviste, UX-06 grønn/rød knapp |
| `3dbfd4c` C4 | UX-02 nye feltmeldinger i `shared/valider.ts` og semantisk test av `valider()` |
| `2b728e8` C5 | UX-09 én statusmelding i F7, tester for UX-07 (ingen kodeendring) |
| `448dc54` C6 | UX-08 automatisk overgang til oppsummering (isolert) |
| `32b14f5` | Statusdokument `story-3-11-gjennomforing.md` med beslutninger og manuell testinstruks |
| `05f8717` C6b | Rettelse fra kodegjennomgangen: foreldet F8-melding nullstilles |
| `735daa3` | Sesjonslogg og issues.md |

Berørt kode: `client/src/arshjul/Arvelger.tsx`, `client/src/aktivitet/felter/*`, `client/src/analyse/*` (nye `Behandlingsikon.tsx`, `automatiskOppsummering.ts`), `client/src/App.tsx`, `client/src/fullforing/Oppsummering.tsx`, `client/src/styles/global.css`, `shared/valider.ts`, `client/src/analyse/gjennomgangsberegning.ts`, og tester i `tests/client`, `tests/shared` og `tests/server` (nye `AutomatiskOppsummering.test.tsx` og `valider-semantikk.test.ts`).

Etter Prompt 3 (12.12) leverte Claude i tillegg, **ennå ikke committet** i påvente av denne kontrollen: `sprint-status.yaml` for 3.11 satt til `in-progress` (sync-prosedyren i bmad-build; ikke `review`/`done`), kapittel 7 i `story-3-11-gjennomforing.md` (revert-test, baselineundersøkelse, nettleserkontroll, lokale beslutninger) og dette utkastet.

## Hva vi endret og hvorfor

- **Presiseringer Claude tok selv (R1–R6 i statusdokumentet):** «Usikker merknad» i stedet for «Usikker merknader»; `arsakUtenGrunn()` samler feltmeldingene i `shared/valider.ts` uten å endre valideringslogikken; tilgjengelig navn «Forrige/Neste kalenderår, ÅÅÅÅ» beholdt; F8 viser «N godkjent · M avvist»; fokusringen har 3 px hvit avstand. Server-strukturfeil i `server/http/validering.ts` ble bevisst ikke endret.
- **Funn fra den uavhengige kodegjennomgangen som ble rettet:** en foreldet F8-melding kunne vises ved manuell åpning etter et besøk i årshjulet (C6b med test). Andre funn ble akseptert eller lagt som beslutningspunkter (B1, B4).
- **Lars' foreløpige beslutninger 12.12 (Prompt 3):** B1 heller mot å slå sammen de to tellelinjene i F8 (endelig etter visuell kontroll), B2 UX-08 beholdes i PR #64, B3 kontrastkontroll før flere designendringer, B4 eksisterende piler i måneds- og datovelger beholdes foreløpig, B5 «Usikker merknad» godkjent. Dette er ikke gruppevedtak eller UX-godkjenning fra Sebastian.
- **Forkastet/avvist:** Claude satte ikke Story 3.11 til `review` eller `done` fordi `bmad-build` og `bmad-code-review` ikke er kjørt som workflows (se Kontroll og avvik).

## Testing

Alt under er faktisk kjørt (Claude Code, Windows 11, Node 24.19):

- **Baseline origin/main (`daad55e`):** `npm run typecheck` og `npm run build` grønne; 2519 av 2520 tester besto. `App.test.tsx > F1: kalenderår > når og viser 1999 og 2100` feilet under full last og består alene.
- **Etter implementering (`735daa3`):** `npm run typecheck` grønn, `npm run build` grønn, `npx vitest run` 97 filer / 2565 tester grønne (kjørt på nytt 12.12). CI på PR #64 grønn for Node 24 og 26 på `448dc54` og `735daa3`.
- **Revert av UX-08 (12.12, isolert klone utenfor repoet):** `git revert 05f8717 448dc54` uten konflikter; typecheck og build grønne; 96 filer / 2557 tester grønne.
- **Ustabil baselinetest:** testen er sannsynligvis tids- eller belastningsavhengig. Den bruker ca. 0,8 s alene og 2,2 s i en full kjøring (som bestod), mot vitests standardgrense på 5 s. Selve feilen under belastning ble ikke reprodusert i 12.12-målingene, og årsaken er derfor ikke endelig verifisert. Ikke rettet (utenfor 3.11).
- **Nettleserkontroll (12.12, Edge headless via DevTools-protokollen, demo-modus, 1920 × 1080, `TEST-01_EXREG_FROSTLYS_FIKTIV.docx`):** årsvelger, fokusring, farger/kontrast, feltmelding og UX-08-flyten målt/observert som beskrevet i kapittel 7 i statusdokumentet. Kontrast fra beregnede stiler: 8,11:1 (Godkjenn og Avvis), 7,81:1 («Ubehandlet»).
- **Ikke testet:** skjermleser, Chrome, manuell menneskelig synsvurdering, ikonkontrast som egen måling, ytelse og SM-1/tilgjengelighetstester mot sluttversjonen. Manuell sluttkontroll med Lars gjenstår.

## Kontroll og avvik

- **Uavhengig kodegjennomgang:** utført av en separat agent i fersk kontekst; ingen kritiske funn, ett viktig funn (rettet i C6b), flere mindre. Dette er **ikke** `bmad-code-review`-workflowen og **ikke** en gjennomgang av et gruppemedlem; begge gjenstår.
- **BMAD-status:** `bmad-build` er ikke kjørt som workflow for 3.11 (ingen `spec-3-11-*.md`; implementasjonen fulgte gjennomføringsmandatet med test først). Dette er dokumentert som prosessavvik. Derfor står 3.11 som `in-progress`, ikke `review`. Oppfølging av avviket (Prompt 4) er ikke en del av denne oppføringen før den er gjennomført; den føres i en egen oppføring eller et tillegg når den er utført.
- **Port 3000:** en annen demo-server serverte en annen JS-pakke enn denne worktreen; flagget for Lars før manuell test.
- **Automatisk gjenopptakelse:** da kvotegrensen ble nådd, fortsatte økten av seg selv etter tilbakestillingen (systemmelding kl. 23:01) uten at noe ble gjentatt eller kjøpt; ingen merforbruk eller omgåelse av kvote.
- **Kontroll som gjenstår:** Lars (denne loggen), gruppemedlem (review av PR og KI-logg), Sebastian (UX-01, -02, -04, -05, -06), gruppevedtak (UX-08 og Story 3.11).
