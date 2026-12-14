# 2026-12-12 — Story 3.11: sluttjustering P01–P08, rettelser fra kodegjennomgang og ren-klone-prøve

**UTKAST – ikke kontrollert av et gruppemedlem. Skal ikke lagres i `docs/ki-logg/` før Lars har gått gjennom og godkjent det.**

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:**
  - **ChatGPT** (modell og versjon ikke oppgitt og ikke verifisert): faglig sparringspartner utenfor Claude Code-økten for design, UX, krav, scope og utarbeidelse av mandatet. Lars har selv gjort den manuelle utprøvingen og tatt beslutningene.
  - **Claude Code** (Claude Sonnet 5.5, `claude-sonnet-5-5`): implementasjon, tester, dokumentasjon, nettleserkontroll (Edge headless via DevTools-protokollen), ren-klone-prøve, git (push til arbeidsbranchen og oppdatering av PR #64 etter mandatet).
  - **Separat generell agent i Claude Code** (fersk kontekst; modell ikke verifisert): uavhengig kodegjennomgang av P01–P08. Dette er ikke `bmad-code-review`-workflowen og ikke menneskelig review.
- **Kontrollert av:** Elias Wahlquist Sønsteng, 14.12.2026 (se «Menneskelig kontroll» nederst)

## Oppgave

Etter Lars' manuelle sluttkontroll av UX-poleringen (12.12) skulle Claude Code implementere sluttjusteringene P01–P08 (chevron-piler i års- og månedsvelger, fokus i månedsvelger, usikkerhetsmerke i oversikten for godkjente forslag, «Neste»-knapp, statusfarger og knappeavstand i oppsummeringen, kompakt toppfelt i gjennomgangen), dokumentere, kvalitetssikre og ferdigstille så langt mulig innenfor mandatet. Lars utvidet deretter mandatet til selvstendig ferdigstilling av øvrige oppgaver innenfor hans ansvarsområde.

## Prompt (ordrett)

Promptene er hentet fra øktens samtalehistorikk. Verktøyets innpakningstagger er ikke tatt med. Prompt 4 ble komplettert 13.12 fra samtalehistorikken.

### Prompt 1 (12.12, sluttjustering)

> # Sluttjustering og ferdigstilling av Story 3.11 – UX-polering
>
> ## 1. Status og oppdrag
>
> Jeg har nå gjennomført hoveddelen av den manuelle sluttkontrollen av UX-poleringen i Story 3.11.
>
> Jeg er gjennomgående fornøyd med implementeringen. Samtlige ni opprinnelige UX-punkter er implementert, og den manuelle utprøvingen har vist at kjerneflyten fungerer tilfredsstillende.
>
> Gjennom testingen har jeg identifisert enkelte forbedringsbehov og ytterligere UX-justeringer som jeg ønsker å gjennomføre før PR #64 ferdigstilles.
>
> Oppdraget ditt er å:
>
> - Dokumentere resultatene fra min manuelle sluttkontroll.
> - Vurdere de nye forbedringspunktene mot gjeldende krav og prosjektets arbeidsregler.
> - Oppdatere relevante spesifikasjoner og akseptansekriterier.
> - Implementere sluttjusteringene.
> - Gjennomføre testing, kvalitetssikring og relevant BMAD-prosess.
> - Oppdatere dokumentasjon, logger og eksisterende PR #64.
> - Komme så langt som mulig mot endelig godkjenning.
>
> Arbeid selvstendig innenfor mandatet. Jeg ønsker ikke å godkjenne hver enkelt tekniske beslutning eller mindre designjustering.
>
> Tidligere gjennomføringsmandat og begrensninger gjelder fortsatt.
>
> ## 2. Resultater fra min manuelle sluttkontroll
>
> Følgende er mine faktiske observasjoner fra testing av applikasjonen i nettleseren.
>
> | Testområde | Resultat | Merknad |
> |---|---|---|
> | Årsvelger | Funksjonelt bestått | Visuell justering av pilene ønskes |
> | Månedsvelger | Navigering fungerer | Fokuslogikk og design bør harmoniseres med årsvelger |
> | Kalenderikon og datofelt | Bestått | Ingen endringer |
> | Feltmeldinger | Bestått | Ingen endringer |
> | Behandlingsstatus | Bestått | Farger og ikoner fungerer godt |
> | Manglende og usikre felt | Bestått | Meldinger og validering fungerer |
> | Godkjenn- og avvisknapper | Visuelt bestått | Ingen ytterligere designendringer |
> | Problemmerker på avviste forslag | Bestått | Fungerer som ønsket |
> | Automatisk navigering | Bestått | Fungerer som ønsket |
> | Omgjøring av beslutninger | Bestått | Fungerer som ønsket |
> | Statusmeldinger | Bestått | Ingen ytterligere endringer |
> | Automatisk overgang til F8 | Bestått | Overgangen fungerer som ønsket |
> | Retur fra F8 til gjennomgang | Bestått | Ingen uønsket automatisk retur |
> | Oppdatering av oppsummering etter omgjøring | Bestått | Antallet godkjente og avviste oppdateres korrekt |
> | Oppsummeringens utforming | Tilfredsstillende | Mindre visuelle forbedringer ønskes |
> | Toppfelt i gjennomgangen | Funksjonelt tilfredsstillende | Ønsker mer kompakt og konsistent design |
>
> Ikke registrer tester som bestått dersom jeg ikke faktisk har gjennomført dem.
>
> Formell skjermlesertesting, fullstendig kontrastkontroll, blokkerende feil ved fullføring og scenarioet hvor alle forslag avvises, må fortsatt følges opp i henhold til den opprinnelige testinstruksen.
>
> Skill mellom mine manuelle observasjoner, dine automatiske tester og kontroller som fortsatt gjenstår.
>
> ## 3. Sluttjusteringer
>
> ### P01 – Renere navigeringspiler i årsvelger
>
> Årsvelgeren fungerer som forventet, men pilene ligger for tett inntil årstallene og fremstår litt små.
>
> Jeg ønsker:
>
> - Litt større og tydeligere chevron-piler.
> - Bedre avstand mellom pil og årstall.
> - Svart pilfarge, tilsvarende øvrig tekstfarge.
> - Symmetrisk og balansert utforming.
> - Et rent og minimalistisk uttrykk.
>
> Ønsket prinsipp:
>
> **‹ 2029 | 2030 | 2031 ›**
>
> Bruk gjerne eksisterende ikonløsning eller inline SVG dersom dette gir et renere uttrykk enn et teksttegn.
>
> Behold pil og årstall som én samlet knapp.
>
> Ikke innfør nye avhengigheter eller endre eksisterende navigeringslogikk.
>
> ### P02 – Harmoniser årsvelger og månedsvelger
>
> Årsvelger og månedsvelger har i dag forskjellige piltyper og visuelt uttrykk.
>
> Jeg ønsker at begge bruker nøyaktig samme designprinsipp, med utgangspunkt i den forbedrede årsvelgeren fra P01.
>
> Dette omfatter:
>
> - Samme type chevron-piler.
> - Samme pilstørrelse.
> - Samme svarte farge.
> - Samme avstand mellom pil og tekst.
> - Samme prinsipp for typografi og plassering.
> - Samme prinsipp for knappestruktur og fokusmarkering.
>
> Eksempel på månedsvelger:
>
> **‹ November 2033 | Desember 2033 | Januar 2034 ›**
>
> Behold informasjonen som er nødvendig i de respektive visningene.
>
> Hensikten er visuell konsistens, ikke at begge komponentene nødvendigvis må ha identiske dimensjoner uavhengig av innholdet.
>
> Vurder gjenbruk av eksisterende komponenter og CSS, men unngå unødvendig refaktorering.
>
> ### P03 – Harmoniser tastaturnavigering
>
> Jeg har identifisert en forskjell mellom årsvelger og månedsvelger.
>
> Ved bruk av Tab og Enter i månedsvelgeren flyttes fokus fra navigeringsknappen til visningen av aktiv måned eller år.
>
> Dette skiller seg fra årsvelgeren.
>
> Jeg ønsker at månedsvelgeren følger samme fokuslogikk som årsvelgeren.
>
> Når brukeren aktiverer neste eller forrige måned med tastaturet, skal fokus som hovedregel beholdes på den tilsvarende navigeringsknappen, slik at brukeren enkelt kan navigere videre med gjentatte tastetrykk.
>
> Kontroller:
>
> - Tab.
> - Enter.
> - Space der dette er relevant.
> - Gjentatt navigering.
> - Overgang mellom desember og januar.
> - Overgang mellom januar og desember.
> - Eventuelle yttergrenser.
> - Synlig oransje fokusring.
> - Tilgjengelige navn og skjermleserstøtte.
>
> Behold eksisterende tilgjengelighetskrav.
>
> ### P04 – Usikkerhetsmerking på godkjente forslag
>
> Jeg har observert at godkjente forslag fortsatt kan vise «? Usikker» i forslagsoversikten og usikkerhetsmarkeringer rundt feltene i detaljvisningen.
>
> Min intensjon er at når jeg eksplisitt har godkjent et forslag, har jeg også tatt stilling til usikkerheten som KI har presentert.
>
> Det fremstår derfor unødvendig og delvis motstridende at et forslag samtidig presenteres som godkjent og usikkert.
>
> Jeg ønsker som minimum at usikkerhetsmerket fjernes fra forslagsoversikten når forslaget er godkjent.
>
> Jeg ønsker også at vi vurderer å fjerne den visuelle usikkerhetsmarkeringen i detaljvisningen etter godkjenning, dersom dette kan gjøres i samsvar med PRD.
>
> Før implementering skal du særlig kontrollere FR-17, FR-21, FR-22 og FR-23.
>
> Skill mellom:
>
> - KI-ens opprinnelige usikkerhet.
> - Brukerens eksplisitte godkjenning.
> - Faktiske manglende eller ugyldige verdier.
> - Verifisering av kildeutdrag.
>
> Følgende begrensninger gjelder:
>
> - Ikke slett underliggende informasjon om KI-ens opprinnelige usikkerhet under den aktive gjennomgangen.
> - Ikke skjul manglende eller ugyldige felt.
> - Ikke endre eller svekk valideringslogikken.
> - Ikke presenter et ikke-verifisert kildeutdrag som verifisert.
> - Ikke endre innholdet i aktivitetsfeltene automatisk.
> - Ikke fjern faktisk innhold i merknadsfeltet.
> - Behold muligheten til å redigere og omgjøre tidligere beslutninger.
> - Behold sperring av fullføring dersom et godkjent forslag senere får blokkerende feil.
>
> Dersom FR-21 krever at den opprinnelige usikkerheten fortsatt vises i detaljvisningen, skal du ikke omgå kravet.
>
> Presenter i så fall den enkleste kravforenlige løsningen, eksempelvis å skjule usikkerhetsmerket i forslagsoversikten, men beholde nødvendig feltinformasjon i detaljvisningen.
>
> Ikke endre PRD uten nødvendig formell godkjenning.
>
> ### P05 – Legg til «Neste»-knapp i gjennomgangen
>
> Jeg ønsker en enkel mulighet til å gå videre til neste ubehandlede forslag uten å måtte godkjenne eller avvise det aktive forslaget.
>
> Brukeren skal kunne utsette sin beslutning om et forslag og komme tilbake til det senere.
>
> Dette er allerede mulig ved å velge et annet forslag i forslagsoversikten. Den nye knappen skal gjøre eksisterende funksjonalitet mer effektiv og intuitiv.
>
> Ønsket knapperekke:
>
> **✓ Godkjenn  ✕ Avvis  Neste ›**
>
> Design:
>
> - Godkjenn beholdes grønn.
> - Avvis beholdes rød med kantlinje.
> - Neste er en nøytral sekundærknapp med svart tekst og svart chevron.
> - Knappen følger eksisterende knappestil og tilgjengelighetskrav.
> - Neste skal ikke konkurrere visuelt med Godkjenn eller Avvis.
>
> Funksjonelle føringer:
>
> - Naviger til neste ubehandlede forslag.
> - Ikke endre behandlingsstatusen til det aktive forslaget.
> - Behold eventuelle redigeringer.
> - Hopp over allerede behandlede forslag.
> - Fortsett fra begynnelsen av listen dersom det ikke finnes flere ubehandlede forslag etter det aktive.
> - Ikke velg det aktive forslaget på nytt dersom det er eneste ubehandlede.
> - Gjør knappen utilgjengelig dersom det ikke finnes andre ubehandlede forslag.
> - Ingen automatisk overgang til oppsummeringen som følge av Neste-handlingen.
> - Ingen automatisk lagring.
>
> Ikke innfør en ny behandlingsstatus som «Utsatt». Forslaget skal forbli ubehandlet.
>
> Gjenbruk eksisterende navigeringslogikk dersom dette er forsvarlig.
>
> Kontroller særlig FR-21 og FR-26. Alle forslag skal fortsatt være eksplisitt godkjent eller avvist før gjennomgangen kan fullføres.
>
> Jeg vurderer dette som en forbedring av eksisterende gjennomgangsfunksjonalitet, ikke en utvidelse av MVP-ens overordnede scope. Kontroller denne vurderingen selvstendig.
>
> ### P06 – Fargekodet behandlingsstatus i oppsummeringen
>
> Jeg er tilfreds med oppsummeringen og ønsker å beholde dens grunnleggende struktur.
>
> Jeg ønsker imidlertid at statuslinjen bruker samme farger og ikoner som i gjennomgangen.
>
> Eksempel:
>
> **✓ 9 godkjent · ✕ 3 avvist**
>
> Bruk eksisterende statustokens:
>
> - Godkjent: #0F5C2E.
> - Avvist: #9F141A.
> - Ubehandlet, der relevant: #525252.
>
> Gjenbruk eksisterende statusikoner og komponenter der det er hensiktsmessig.
>
> Behold tekst sammen med ikonene. Farge skal aldri være eneste informasjonsbærer.
>
> Jeg beslutter også at begge eksisterende tellelinjer i oppsummeringen beholdes, jf. B1:
>
> - «9 godkjent · 3 avvist».
> - «9 aktiviteter lagres · 3 forslag forkastes».
>
> Den første linjen viser behandlingsstatus, mens den andre tydeliggjør konsekvensen av fullføringen.
>
> Den andre linjen beholdes i ordinær tekstfarge.
>
> Behold informasjon om kalenderår, duplikatvarsel og eksplisitt fullføring.
>
> ### P07 – Bedre avstand mellom knappene i oppsummeringen
>
> Knappene i oppsummeringen ligger i dag svært tett inntil hverandre.
>
> Gi dem en moderat og konsistent horisontal avstand, i samsvar med eksisterende designprinsipper.
>
> Dette gjelder:
>
> - Fullfør og lagre.
> - Tilbake til gjennomgangen.
> - Til årshjulet.
>
> Behold eksisterende funksjonalitet, knappestil og visuell prioritering.
>
> Ved mindre skjermbredder skal knappene fortsatt kunne plasseres hensiktsmessig uten overlapp.
>
> ### P08 – Kompakt og konsistent toppfelt i dokumentgjennomgangen
>
> Jeg ønsker en forbedring av toppfeltet i F7.
>
> Det fungerer i dag, men jeg ønsker et renere, mer konsistent og kompakt design som gir bedre situasjonsforståelse under gjennomgangen.
>
> #### Overordnet struktur
>
> Foreslått struktur:
>
> Årshjul  ‹ Til årshjulet    Gå til oppsummering
>
> DEMO-MODUS – forhåndsdefinerte forslag, ingen språkmodell
>
> Gjennomgang  [Dokumentikon] Dokumentnavn.docx
>
> ✓ 8 godkjent  ✕ 4 avvist  ○ 0 ubehandlet  12 av 12
>
> [Tynn horisontal fremdriftslinje]
>
> Forslag 1 er avvist. Alle forslag er behandlet.
>
> Dette er et designprinsipp, ikke et krav om pikselidentisk implementering.
>
> #### Statusoversikt
>
> Flytt statusoversikten nærmere selve gjennomgangen.
>
> Bruk samme statusikoner og farger som i forslagsoversikten og oppsummeringen:
>
> - Grønn hake og tekst for godkjent.
> - Rødt kryss og tekst for avvist.
> - Grå sirkel og tekst for ubehandlet.
>
> Vis også antall behandlede forslag mot totalt antall, eksempelvis «8 av 12».
>
> Statusoversikten skal fortsatt oppfylle eksisterende krav om synlighet under gjennomgangen.
>
> #### Fremdriftslinje
>
> Legg til en diskret horisontal fremdriftslinje under statusoversikten.
>
> Fremdriftslinjen skal:
>
> - Være cirka 4 px høy.
> - Vise godkjente forslag i grønt.
> - Vise avviste forslag i rødt.
> - Vise resterende ubehandlede forslag i nøytral grå.
> - Oppdateres når behandlingsstatus endres.
> - Bygge på eksisterende tellere og tilstandsdata.
> - Ikke være en separat kilde til behandlingsstatus.
> - Ikke kreve backend-endringer eller nye avhengigheter.
>
> Den tekstlige statusoversikten skal fortsatt gi all nødvendig informasjon uten at brukeren trenger å tolke fargene.
>
> Unngå unødvendige eller dupliserte skjermlesermeldinger.
>
> #### Overskrift og dokumentnavn
>
> Skill visuelt mellom overskriften «Gjennomgang» og dokumentnavnet.
>
> Dokumentnavnet skal fremstå som sekundær informasjon, gjerne med et diskret dokumentikon.
>
> Plasser overskrift og dokumentnavn på samme linje når skjermbredden tillater det.
>
> Lange dokumentnavn skal håndteres uten at de ødelegger layouten eller blir utilgjengelige.
>
> #### Kompakt design
>
> Dette er en viktig føring.
>
> Jeg ønsker at toppfeltet bruker minst mulig vertikal plass, slik at brukeren får mest mulig plass til selve dokumentgjennomgangen.
>
> - Bruk moderat og begrenset padding.
> - Unngå unødvendige rammer.
> - Unngå store mellomrom.
> - Unngå en stor separat fremdriftsboks.
> - Hold statusoversikten og fremdriftslinjen samlet i et lavt, kompakt område.
> - Behold god lesbarhet.
> - Behold eksisterende krav til klikkflater og tastaturnavigering.
>
> Ikke gjør knappene mindre enn tilgjengelighetskravene tillater for å redusere høyden.
>
> #### Øvrige føringer
>
> - Behold demo-modus-markeringens eksisterende innhold, synlighet og påkrevde utforming.
> - Behold Gå til oppsummering som ordinær svart primærknapp.
> - Behold synlig forklaring når oppsummering er sperret.
> - Behold eksisterende statusmeldinger og live-region.
> - Ikke innfør nye navigasjonsnivåer.
> - Ikke endre produktnavnet eller fjern «arbeidstittel» på eget initiativ dersom produktnavnet ikke er formelt avklart.
>
> ## 4. Avklaring av tidligere beslutningspunkter
>
> Mine beslutninger er nå:
>
> - B1: Behold begge tellelinjene i F8. Legg til statusfarger og ikoner.
> - B2: Behold automatisk overgang til F8.
> - B3: Jeg er visuelt tilfreds med Godkjenn- og Avvis-knappene. Gjennomfør resterende formell kontrast- og tilgjengelighetskontroll.
> - B4: Harmoniser navigeringspilene i års- og månedsvelger i henhold til P01–P03.
> - B5: Jeg godkjenner formuleringen «Usikker merknad».
>
> Jeg har også bekreftet at automatisk overgang til oppsummeringen ikke skal utløses på nytt når brukeren bevisst har gått tilbake til gjennomgangen og omgjør en tidligere beslutning.
>
> Brukeren skal da selv velge «Gå til oppsummering».
>
> Behold denne funksjonaliteten.
>
> ## 5. Omfang, krav og beslutningsmyndighet
>
> Jeg vurderer P01–P08 som sluttjusteringer av den eksisterende brukeropplevelsen og Story 3.11.
>
> Det er ikke min intensjon å utvide MVP-ens overordnede scope, endre arkitekturen eller introdusere nye selvstendige produktfunksjoner.
>
> Du skal likevel gjennomføre en kritisk vurdering av dette før implementering.
>
> For hvert forbedringspunkt skal du kontrollere:
>
> - Samsvar med PRD.
> - Samsvar med DESIGN.md og EXPERIENCE.md.
> - Berørte stories og akseptansekriterier.
> - Arkitekturkonsekvenser.
> - Testbehov og regresjonsrisiko.
> - Behov for ytterligere formell godkjenning.
>
> Vær særlig oppmerksom på P04 og P05.
>
> Jeg godkjenner videre arbeid med disse forslagene på den separate arbeidsbranchen innenfor prosjektets arbeidsregler.
>
> Dette er ikke en formell godkjenning på vegne av gruppen eller UX-ansvarlig.
>
> Dersom enkelte punkter krever godkjenning før implementering, skal du dokumentere dette og følge prosjektets beslutningsregler.
>
> Fortsett med øvrige uavhengige oppgaver.
>
> Samle vesentlige beslutningspunkter fremfor å avbryte arbeidet for hver enkelt detalj.
>
> ## 6. Gjennomføring og BMAD
>
> Ta utgangspunkt i eksisterende worktree, branch og PR #64.
>
> Kontroller siste repository-status og fremdriften i eventuelt pågående arbeid før du starter.
>
> Følg relevant BMAD-prosess.
>
> - Oppdater eksisterende Sprint Change Proposal der dette er hensiktsmessig.
> - Oppdater Story 3.11 med nødvendige presiseringer og akseptansekriterier.
> - Oppdater DESIGN.md og EXPERIENCE.md.
> - Oppdater relevant testdokumentasjon.
> - Gjennomfør bmad-build og bmad-code-review i samsvar med prosjektets arbeidsregler.
> - Behold åpen dokumentasjon av det tidligere prosessavviket dersom det fortsatt er relevant.
>
> Ikke påstå at workflows er gjennomført dersom de ikke faktisk er gjennomført.
>
> Ikke implementer fungerende kode på nytt uten faglig grunn.
>
> Gjenbruk eksisterende komponenter, statustokens, navigeringslogikk og tilgjengelighetsmekanismer.
>
> Gjennomfør TDD for automatisk testbare akseptansekriterier.
>
> Bruk avgrensede commits som gjør de enkelte endringene sporbare og reversible.
>
> Behold særlig muligheten til å reversere UX-08 uten å fjerne øvrige forbedringer. Dersom nye endringer påvirker denne egenskapen, dokumenter konsekvensen og verifiser reverseringen på nytt.
>
> ## 7. Testing og kvalitetssikring
>
> Gjennomfør relevante automatiske tester for samtlige nye sluttjusteringer.
>
> Kontroller særlig:
>
> - Visuell og funksjonell konsistens mellom års- og månedsvelger.
> - Tastaturfokus ved gjentatt navigering og årsskifte.
> - Usikkerhetsmerking på godkjente forslag.
> - Bevaring av underliggende KI-status.
> - Korrekt visning av faktiske valideringsfeil.
> - Neste-knappens navigeringslogikk.
> - At utsatt behandling ikke endrer status eller lagrer aktiviteter.
> - At brukeren ikke kan fullføre med ubehandlede forslag.
> - At Neste-knappen ikke utløser automatisk F8.
> - Statusfarger og ikoner i F7 og F8.
> - Fremdriftslinjens beregninger og oppdateringer.
> - Scenarioer med null, delvis og fullført behandling.
> - Lange dokumentnavn og mindre skjermbredder.
> - Kompakt layout uten svekket tilgjengelighet.
> - Bevaring av tidligere implementert funksjonalitet.
> - Automatisk overgang til F8 og manuell retur.
> - At alle forslag avvist gir korrekt resultat.
> - At blokkerende feil hindrer fullføring.
> - At ingen aktiviteter lagres uten eksplisitt fullføring.
>
> Kjør som minimum:
>
> - npm run typecheck
> - npm test
> - npm run build
>
> Gjennomfør nettleserbasert testing i Edge og Chrome dersom tilgjengelig.
>
> Gjennomfør kontrastkontroll av relevante tekster, ikoner, knapper og fokusringer.
>
> Bruk kun eksisterende fiktive testdata.
>
> Ikke svekk eksisterende tester for å oppnå grønt resultat.
>
> Skill mellom automatiserte, manuelle og gjenstående tester.
>
> ## 8. Dokumentasjon og sporbarhet
>
> Dokumenter den manuelle sluttkontrollen jeg har gjennomført, med mine faktiske observasjoner og beslutninger fra denne instruksen.
>
> Registrer P01–P08 som forbedringspunkter identifisert gjennom menneskelig utprøving.
>
> Dokumenter også hvorfor vi har valgt å:
>
> - Harmoniserte navigeringskomponentene.
> - Redusere unødvendige usikkerhetsvarsler.
> - Effektivisere gjennomgang av forslag med en Neste-knapp.
> - Gjenbruke statusfarger og ikoner.
> - Innføre en kompakt fremdriftsindikator.
> - Beholde eksplisitt fullføring og eksisterende valideringsregler.
>
> Oppdater:
>
> - Relevante story- og gjennomføringsdokumenter.
> - Testresultater.
> - Sprint-status gjennom riktig workflow.
> - Sesjonslogg.
> - KI-logg.
> - Åpne punkter.
> - PR #64.
>
> Dokumenter ChatGPTs bidrag som faglig sparringspartner under den manuelle utprøvingen, herunder vurdering av design, brukeropplevelse, krav, scope og utarbeidelse av dette gjennomføringsmandatet.
>
> Det er jeg som har gjennomført den manuelle utprøvingen og tatt beslutningene om ønskede sluttjusteringer.
>
> Ikke tilskriv KI manuelle tester jeg faktisk har gjennomført.
>
> ## 9. Klargjøring av PR
>
> Når sluttjusteringene er gjennomført:
>
> - Gjennomfør kritisk kodegjennomgang i fersk kontekst.
> - Rett relevante funn.
> - Kjør regresjonstester på nytt.
> - Kontroller samlet diff mot oppdatert origin/main.
> - Kontroller at dokumentasjonen samsvarer med implementeringen.
> - Commit og push til eksisterende arbeidsbranch.
> - Oppdater eksisterende draft PR #64.
> - Kontroller CI.
> - Identifiser hvilke formelle godkjenninger som gjenstår.
>
> Ingen merge til main.
>
> Ingen godkjenning på vegne av andre gruppemedlemmer.
>
> Ikke marker Story 3.11 som done før prosjektets ferdigstillingskrav faktisk er oppfylt.
>
> ## 10. Samlet sluttrapport
>
> Når du har gjennomført så mye som mulig selvstendig, ønsker jeg én samlet rapport med:
>
> | ID | Ønsket forbedring | Faktisk implementering | Testresultat | Gjenstående arbeid |
> |---|---|---|---|---|
>
> Inkluder P01–P08.
>
> Presenter også:
>
> - Vurdering av scope og kravsamsvar.
> - Eventuelle avvik fra mine ønsker og begrunnelsen for disse.
> - Resultater fra BMAD-workflows.
> - Antall beståtte tester.
> - Typecheck, build og CI-status.
> - Resultat fra uavhengig kodegjennomgang.
> - Oppdaterte dokumenter og commits.
> - Gjenstående beslutninger og formelle godkjenninger.
> - Eventuell restrisiko.
> - Status for PR #64.
>
> Lag deretter en kort, målrettet manuell retestinstruks som primært dekker de nye endringene og de tidligere kontrollene som fortsatt gjenstår.
>
> Jeg ønsker ikke å gjenta samtlige manuelle tester uten faglig grunn.
>
> ## 11. Instruks om videre arbeid
>
> Start med å kontrollere gjeldende status og gjennomføre nødvendig endringsanalyse.
>
> Fortsett deretter selvstendig med dokumentasjon, implementering, testing, feilretting, kodegjennomgang og PR-oppdatering.
>
> Ikke stopp for rutinemessige tekniske beslutninger.
>
> Ikke utvid arbeidet utover dette mandatet.
>
> Ikke omgå obligatoriske menneskelige kontrollpunkter.
>
> Stopp først når arbeidet er ferdigstilt så langt som mulig, eller når videre fremdrift faktisk krever min eller et annet gruppemedlems involvering.
>
> Målet er at mitt gjenstående arbeid begrenses til en kort manuell retest, nødvendige faglige beslutninger, kontroll av KI-logg og koordinering av endelig godkjenning.
>
> Begynn nå.

### Prompt 2 (12.12, oppdatering av ansvarsfordeling — sendt mens Claude Code arbeidet)

> Oppdatering av ansvarsfordelingen:
>
> Elias har overtatt ansvaret for Safari-stikkprøven, ekstern SM-1, C-5 og SM-4, samt uavhengig kontroll og godkjenning av #62 og #69.
>
> Elias samkjører også med By om restrisikoene i #67 og status på #64. By følger opp review og signering av #61, #67, #66 og #70.
>
> #19 og #51 beholdes åpne.
>
> Vi skal ikke duplisere deres arbeid. Når live eval er ferdig, prioriterer vi SM-3, TEKNISK-03, gjenstående arbeid med SM-2, BMAD-ferdigstilling innenfor vårt ansvarsområde og klargjøring av resterende PR-er.
>
> Fortsett under tidligere gjennomføringsmandat. Prioriter faktisk ferdigstilling fremfor ytterligere planlegging og valgfrie kontroller.

### Prompt 3 (12.12, korrigering)

> Forrige prompt ble sendt i feil context. Se bort fra den og ikke iverksett instruksjonene.
>
> Hvis du allerede har gjort endringer eller startet oppgaver som følge av prompten, stopp disse og oppgi kort hva som er gjort. Ikke reverser endringer uten min godkjenning.
>
> Fortsett deretter med opprinnelig oppdrag og tidligere godkjent mandat.

### Prompt 4 (12.12, utvidet gjennomføringsmandat)

Hentet ordrett 13.12 fra øktens samtalehistorikk (erstatter den tidligere kuttede gjengivelsen).

> # Utvidet gjennomføringsmandat – selvstendig ferdigstilling av Sambandet v1
>
> ## 1. Oppdrag og hensikt
>
> Jeg kommer nå til å være utilgjengelig over en lengre periode.
>
> Jeg ønsker at du fortsetter selvstendig med det pågående arbeidet og deretter gjennomfører mest mulig relevant ferdigstillings- og kvalitetssikringsarbeid innenfor mitt ansvarsområde.
>
> Alle tidligere faglige beslutninger, gjennomføringsmandater, prosjektregler og begrensninger gjelder fortsatt, med de presiseringene som følger nedenfor.
>
> Målet er å komme så langt som mulig mot en komplett, kvalitetssikret, dokumentert og etterprøvbar eksamensleveranse av Sambandet v1.
>
> Jeg ønsker ikke at du stopper etter ferdigstilling av Story 3.11 dersom det fortsatt finnes relevante oppgaver du kan gjennomføre selvstendig.
>
> Jeg ønsker heller ikke å bruke tid på å godkjenne rutinemessige tekniske beslutninger, mindre feilrettinger, dokumentasjonsoppdateringer eller enkeltstående testaktiviteter.
>
> Samle nødvendige beslutninger og menneskelige kontrollpunkter til jeg kommer tilbake.
>
> ## 2. Mine beslutninger og ditt mandat
>
> Jeg har tatt følgende beslutninger:
>
> ### D1 – Funksjons- og designfrys
>
> Jeg beslutter at P01–P08 er siste planlagte utviklings- og designrunde for Story 3.11.
>
> Etter denne runden skal vi prioritere ferdigstilling fremfor videre produktutvikling.
>
> Du kan fortsatt rette:
>
> - Funksjonelle feil.
> - Regresjoner.
> - Tilgjengelighetsproblemer.
> - Avvik fra vedtatte krav.
> - Sikkerhetsmessige svakheter.
> - Feil som påvirker eksamensleveransen.
> - Nødvendige dokumentasjonsavvik.
>
> Du skal ikke introdusere nye produktfunksjoner eller gjennomføre ytterligere kosmetiske forbedringer uten en konkret faglig begrunnelse.
>
> ### D2 – Reversering av UX-08
>
> Jeg aksepterer at UX-08 ikke lenger kan reverseres konfliktfritt etter P01–P08.
>
> Reversering er gjennomført med manuell konfliktløsning i en isolert klone, med grønne tester og build.
>
> Behold dokumentasjonen av fremgangsmåten og nødvendige konfliktløsninger.
>
> Ikke bruk ytterligere tid på å gjøre reverseringen konfliktfri, med mindre senere endringer gjør den vesentlig vanskeligere eller introduserer ny risiko.
>
> UX-08 skal beholdes. Det skal ikke reverseres i arbeidsbranchen.
>
> ### D3 – Selvstendig feilretting
>
> Jeg godkjenner at du selvstendig undersøker og retter relevante tekniske funn innenfor gjeldende krav, arkitektur og mitt ansvarsområde.
>
> Dette inkluderer funn fra:
>
> - Kodegjennomgang.
> - Automatiske tester.
> - Regresjonstesting.
> - Nettlesertesting.
> - Tilgjengelighetskontroll.
> - Dokumentasjonskontroll.
> - Integrering mot origin/main.
>
> Ikke be om godkjenning for hver enkelt rutinemessige retting.
>
> ### D4 – BMAD-prosessavvik
>
> Jeg godkjenner at du følger opp tidligere identifiserte BMAD-prosessavvik ved å gjennomføre manglende workflows mot eksisterende implementering, dersom workflowene støtter dette.
>
> Dokumenter åpent:
>
> - Hva som faktisk ble gjennomført.
> - Hva som opprinnelig manglet.
> - Hvordan avviket er fulgt opp.
> - Hvilke kontroller som fortsatt gjenstår.
>
> Ikke konstruer historiske testresultater eller påstå at en workflow ble gjennomført tidligere enn den faktisk ble gjennomført.
>
> ### D5 – Utvidet kvalitetssikringsmandat
>
> Jeg godkjenner at du etter Story 3.11 fortsetter med relevant arbeid innenfor mitt øvrige ansvarsområde.
>
> Dette omfatter blant annet:
>
> - Testplan og testdokumentasjon.
> - Story 3.9 og 3.10.
> - SM-2-krysslisten.
> - Oppfølging av NFR-6.
> - Regresjonstesting.
> - Forberedelser til sluttverifikasjon.
> - README og sensorens vei inn i applikasjonen.
> - BMAD-status for mine stories.
> - Dokumentasjon og sporbarhet.
> - Teknisk og prosessmessig leveransekontroll.
> - Faktabasert grunnlag for refleksjonsrapporten.
>
> Ikke overta oppgaver som er tildelt Elias eller Sebastian.
>
> ### D6 – Git og pull requests
>
> Jeg godkjenner at du:
>
> - Oppretter nødvendige arbeidsbranches og worktrees.
> - Oppretter avgrensede commits.
> - Synkroniserer egne arbeidsbranches med oppdatert origin/main.
> - Løser ordinære integrasjonskonflikter innenfor mandatet.
> - Pusher eget arbeid.
> - Oppretter nødvendige pull requests.
> - Oppdaterer eksisterende pull requests.
> - Kontrollerer CI og retter relevante feil.
>
> Du skal fortsatt følge prosjektets Git-regler.
>
> Du skal ikke merge til main mens jeg er utilgjengelig.
>
> Du skal ikke godkjenne PR-er på vegne av meg eller andre gruppemedlemmer.
>
> ### D7 – KI-logging
>
> Jeg godkjenner at du selvstendig utarbeider komplette KI-logger og sesjonslogger i samsvar med prosjektets arbeidsregler.
>
> KI-logger som krever min menneskelige kontroll, skal klargjøres for samlet gjennomgang når jeg kommer tilbake.
>
> Ikke registrer menneskelig kontroll eller godkjenning som ikke faktisk er gjennomført.
>
> Manglende godkjenning av én KI-logg skal ikke hindre videre uavhengig arbeid dersom prosjektets arbeidsregler tillater dette.
>
> ## 3. Etabler korrekt situasjonsforståelse
>
> Start med å kontrollere gjeldende fremdrift.
>
> Ta utgangspunkt i:
>
> - Pågående Claude Code-økt.
> - Gjeldende worktree for UX-poleringen.
> - Branch planning/ux-polering-2026-12-11.
> - PR #64.
> - Story 3.11.
> - P01–P08.
> - Tidligere beslutninger B1–B5.
> - Pågående testkjøringer.
> - Siste uavhengige kodegjennomgang.
> - AGENTS.md.
> - CLAUDE.md.
> - PRD.
> - ARCHITECTURE-SPINE.md.
> - DESIGN.md.
> - EXPERIENCE.md.
> - epics.md.
> - sprint-plan.md.
> - sprint-status.yaml.
> - Gjeldende testplan.
> - Relevante sesjonslogger og KI-logger.
> - Åpne punkter og siste ansvarsfordeling.
>
> Kontroller oppdatert repository-status, åpne PR-er, nylig mergede PR-er og CI.
>
> Ikke anta at tidligere statusrapporter fortsatt er oppdaterte.
>
> Ikke gjenta allerede gjennomført arbeid uten faglig grunn.
>
> Behold eksisterende arbeid i andre branches og worktrees urørt.
>
> ## 4. Prioritet 1 – Ferdigstill Story 3.11
>
> Fortsett fra nåværende fremdrift.
>
> Ferdigstill:
>
> - Pågående testkjøringer.
> - Retting av funn fra kodegjennomgangen av P01–P08.
> - Eventuelle nødvendige ytterligere feilrettinger.
> - Typecheck.
> - Full regresjonstesting.
> - Build.
> - Integrering av oppdatert origin/main.
> - Kontroll av samlet diff.
> - Oppdatering av relevant dokumentasjon.
> - Push til arbeidsbranchen.
> - Oppdatering av PR #64.
> - CI-kontroll.
>
> Kontroller at samtlige P01–P08 er implementert i samsvar med mitt mandat.
>
> Vær særlig oppmerksom på:
>
> - Kravsamsvar ved usikkerhetsmerking av godkjente forslag.
> - Neste-knappens navigeringslogikk.
> - Bevaring av validerings- og lagringsregler.
> - Tastaturfokus i års- og månedsvelger.
> - Konsistent statusdesign.
> - Kompakt toppfelt.
> - Fremdriftsindikatorens beregninger.
> - Automatisk overgang til F8.
> - At ingen aktiviteter lagres uten eksplisitt fullføring.
>
> Ikke introduser nye UX-forbedringer.
>
> Dokumenter hvilke P-punkter som eventuelt fortsatt krever faglig godkjenning fra Sebastian eller gruppen.
>
> Klargjør én kort, målrettet manuell retestinstruks til meg.
>
> Ikke be meg om å gjennomføre retesten før du har ferdigstilt øvrig arbeid som kan gjøres selvstendig.
>
> Behold PR #64 som draft inntil nødvendige kontroller og godkjenninger foreligger.
>
> ## 5. Prioritet 2 – Ferdigstill relevant BMAD-prosess
>
> Følg opp tidligere identifiserte avvik knyttet til Story 3.11 og mine øvrige stories.
>
> Kontroller:
>
> - Om bmad-correct-course er gjennomført der dette kreves.
> - Om nødvendige story- og spesifikasjonsartefakter finnes.
> - Om bmad-build faktisk er gjennomført.
> - Om bmad-code-review faktisk er gjennomført i fersk kontekst.
> - Om akseptansekriteriene er verifisert.
> - Om nødvendige testresultater er dokumentert.
> - Om sprint-status.yaml samsvarer med faktisk og gyldig status.
> - Om KI-logger og sesjonslogger finnes.
> - Om nødvendige menneskelige godkjenninger foreligger.
>
> Gjennomfør manglende workflows der dette kan gjøres korrekt.
>
> Ikke implementer fungerende kode på nytt bare for å rekonstruere prosessen.
>
> Ikke endre sprint-status manuelt i strid med prosjektets arbeidsregler.
>
> Ikke marker stories som done dersom nødvendige ferdigstillingskriterier gjenstår.
>
> For andre gruppemedlemmers stories kan du identifisere og dokumentere avvik, men ikke overta deres BMAD-prosess uten avtale.
>
> ## 6. Prioritet 3 – Story 3.9, README og sensorens vei
>
> Kontroller faktisk status for Story 3.9 og tilhørende pull request, tidligere PR #30.
>
> Dersom oppgaven fortsatt ligger innenfor mitt ansvarsområde, ferdigstill så mye som mulig.
>
> Gjennomgå README fra perspektivet til en sensor som aldri tidligere har sett prosjektet.
>
> Kontroller at følgende fremgår tydelig og korrekt:
>
> - Hva Sambandet v1 er.
> - Hvilket problem applikasjonen løser.
> - MVP-ens omfang.
> - Systemkrav.
> - Nødvendig programvare og versjoner.
> - Installasjon fra ren klone.
> - Oppstart av demo-modus.
> - Oppstart av ordinær modus.
> - Hvordan API-nøkkel konfigureres uten å eksponere den.
> - Hvordan fiktive testdokumenter brukes.
> - Hvordan hele kjerneflyten gjennomføres.
> - Hvordan automatiske tester kjøres.
> - Hvordan typecheck og build kjøres.
> - Kjente begrensninger.
> - Henvisninger til relevant dokumentasjon.
>
> Gjennomfør en faktisk intern prøve fra ren klone dersom dette fortsatt gjenstår eller tidligere resultater er utdaterte.
>
> Bruk et isolert miljø.
>
> Kontroller at applikasjonen kan installeres, bygges og startes uten gruppens lokale konfigurasjon eller hemmeligheter.
>
> Gjennomfør tilgjengelig automatisert kontroll av kjerneflyten.
>
> Dokumenter:
>
> - Commit som er testet.
> - Operativsystem.
> - Node-versjon.
> - Nettleser.
> - Kommandoer.
> - Resultater.
> - Eventuelle avvik og rettinger.
>
> Ikke registrer den interne prøven som en ekstern C-5-test.
>
> Den faktiske eksterne C-5-testen håndteres av den som har fått dette ansvaret i siste ansvarsfordeling.
>
> Hvis PR #64 må merges før den endelige testen, gjennomfør alle uavhengige forberedelser først.
>
> En test av en midlertidig integrert versjon kan brukes som supplerende kvalitetssikring, men skal ikke uten videre registreres som endelig sluttverifikasjon.
>
> ## 7. Prioritet 4 – Story 3.10 og tilgjengelighet
>
> Kontroller faktisk status for Story 3.10 og tilhørende pull request, tidligere PR #31.
>
> Ferdigstill tilgjengelighetskontroller som kan gjennomføres selvstendig.
>
> Kontroller blant annet:
>
> - Tastaturnavigering.
> - Tab-rekkefølge.
> - Synlig fokus.
> - Fokusstyring etter navigering og handlinger.
> - Tilgjengelige navn.
> - Semantisk HTML.
> - Live-regioner.
> - Dialoger.
> - Feilmeldinger.
> - Kontrast.
> - Statusikoner.
> - At farge ikke er eneste informasjonsbærer.
> - Klikkflater.
> - Håndtering av mindre skjermbredder.
> - Visning på 1920 × 1080.
> - Lange dokumentnavn og aktivitetsnavn.
> - Relevante visninger i Edge og Chrome.
>
> Bruk eksisterende verktøy og avhengigheter.
>
> Gjennomfør nettleserbasert kontroll med eksisterende automatiseringsmuligheter dersom dette er praktisk mulig.
>
> Kontroller særlig tilgjengelighetskonsekvensene av Story 3.11 og P01–P08.
>
> Ikke introduser Playwright, ESLint eller andre nye avhengigheter uten særskilt godkjenning.
>
> Skill tydelig mellom:
>
> - Automatisk verifisert.
> - Faktisk manuelt verifisert.
> - Delvis verifisert.
> - Ikke verifisert.
> - Krever menneskelig kontroll.
>
> Forbered en kort instruks for resterende skjermlesertesting og andre nødvendige menneskelige kontroller.
>
> Ikke registrer skjermlesertester som gjennomført dersom de ikke faktisk er gjennomført.
>
> Respekter Elias' ansvar for Safari-stikkprøven og øvrig oppdatert ansvarsfordeling.
>
> ## 8. Prioritet 5 – SM-2 og samlet kravverifikasjon
>
> Ferdigstill eller oppdater SM-2-krysslisten i samsvar med gjeldende testplan.
>
> Dette er en viktig oppgave for å sikre sporbarhet mellom vedtatte krav og faktisk levert funksjonalitet.
>
> Gå systematisk gjennom samtlige funksjonelle og ikke-funksjonelle krav i PRD.
>
> Knytt hvert krav til relevante:
>
> - Stories.
> - Akseptansekriterier.
> - Implementerte moduler eller komponenter.
> - Automatiske tester.
> - Manuelle tester.
> - Testresultater.
> - Pull requests.
> - Dokumenterte beslutninger.
>
> Bruk eksempelvis:
>
> | Krav-ID | Krav | Story | Implementering | Testbevis | Resultat | Gjenstående kontroll |
>
> Skill mellom:
>
> - Fullstendig verifisert.
> - Delvis verifisert.
> - Implementert, men ikke ferdig verifisert.
> - Ikke implementert.
> - Avvik fra krav.
> - Ikke relevant etter formelt vedtatt endring.
>
> Ikke marker et krav som oppfylt bare fordi tilhørende story er merget.
>
> Knytt vurderingen til konkret testbevis.
>
> Vær særlig oppmerksom på:
>
> - Dokumentanalyse.
> - Godkjenning og avvisning.
> - Validering.
> - Kildeverifisering.
> - Lagring.
> - Demo-modus.
> - Ytelse.
> - Tilgjengelighet.
> - Sikkerhet.
> - Kjørbarhet.
>
> Dersom du identifiserer et faktisk kravavvik innenfor mitt ansvarsområde, undersøk og rett det dersom dette kan gjøres uten å utvide scope.
>
> For kravavvik som ligger hos Elias eller Sebastian, dokumenter funnet og anbefalt tiltak.
>
> Ikke overta deres kodearbeid.
>
> Dersom endelig verifikasjon avhenger av åpne PR-er, forbered krysslisten og marker nøyaktig hva som må kontrolleres etter integrering.
>
> ## 9. Prioritet 6 – NFR-6 og ytelseskontroll
>
> Kontroller gjeldende status for NFR-6, tidligere utførte ytelsesmålinger og relevant dokumentasjon.
>
> Ikke gjenta komplette målinger dersom de allerede er gyldige for den aktuelle sluttversjonen.
>
> Ta utgangspunkt i den vedtatte testplanen, ikke tidligere utkast eller foreløpige forslag.
>
> Kontroller:
>
> - Vedtatt testmengde.
> - Fordeling av aktiviteter.
> - Relevante navigasjonstyper.
> - Målemetode.
> - Antall målinger.
> - Nettlesere.
> - Dokumentasjon av testmiljø.
> - Gjeldende krav om responstid.
>
> Vurder om Story 3.11 eller andre senere endringer påvirker gyldigheten av tidligere resultater.
>
> Gjennomfør nødvendige supplerende målinger dersom dette er mulig med eksisterende verktøy.
>
> Dokumenter:
>
> - Faktisk målemetode.
> - Testmengde.
> - Commit.
> - Nettleserversjon.
> - Maskinvare og testmiljø der relevant.
> - Resultater.
> - Avvik og begrensninger.
>
> Ikke endre ytelseskravene for å få godkjent resultat.
>
> Ikke gjennomfør generell ytelsesoptimalisering med mindre målingene avdekker et konkret problem.
>
> Dersom sluttmålingene avhenger av ferdig integrert main, forbered alt nødvendig for en enkel og rask ny kjøring.
>
> ## 10. Prioritet 7 – Samlet regresjonstesting
>
> Gjennomfør en systematisk vurdering av testdekningen for MVP-ens kjerneflyter.
>
> Kontroller særlig:
>
> ### UJ-1 – Dokument til ferdig plan
>
> - Dokumentopplasting.
> - Analyse.
> - Forslagsvisning.
> - Validering.
> - Kildeutdrag.
> - Redigering.
> - Godkjenning.
> - Avvisning.
> - Neste-handling.
> - Automatisk navigering.
> - Oppsummering.
> - Omgjøring.
> - Fullføring.
> - Visning av lagrede aktiviteter.
>
> ### UJ-2 – Manuell aktivitetsadministrasjon
>
> - Opprettelse.
> - Redigering.
> - Sletting.
> - Datovalidering.
> - Lagringsfeil.
> - Korrekt oppdatering av visninger.
>
> ### UJ-3 – Årshjul og navigering
>
> - Årsvisning.
> - Månedsvisning.
> - Navigering mellom år og måneder.
> - Årsskifte.
> - Aktiviteter som går over flere dager eller måneder.
> - Visning av større aktivitetsmengder.
>
> ### Feil- og grensetilfeller
>
> Kontroller blant annet:
>
> - Alle forslag avvist.
> - Ett eller flere ubehandlede forslag.
> - Godkjente forslag som senere får blokkerende feil.
> - Ugyldige datoer.
> - Manglende obligatoriske felt.
> - Duplikatrisiko.
> - Avbrutt gjennomgang.
> - Forkasting.
> - Lagringsfeil.
> - Bevaring av data.
> - Omlasting og avslutning.
> - Ingen utilsiktet automatisk lagring.
>
> Bruk eksisterende tester og testdata.
>
> Utvid testdekningen bare dersom du finner konkrete hull med betydning for kravverifikasjon eller regresjonsrisiko.
>
> Ikke opprett omfattende dupliserte tester bare for å øke antallet.
>
> Gjennomfør:
>
> - npm run typecheck
> - npm test
> - npm run build
>
> Dokumenter ustabile tester og eventuelle gjentatte feil.
>
> Skill mellom:
>
> - Bekreftet logikkfeil.
> - Bekreftet miljøproblem.
> - Sannsynlig belastningsavhengighet.
> - Uavklart årsak.
>
> Ikke svekk testene eller øk tidsgrenser ukritisk for å oppnå grønt resultat.
>
> ## 11. Prioritet 8 – Testmateriell og sluttverifikasjon
>
> Kontroller at eksisterende testmateriell er komplett og konsistent med siste testplan.
>
> Dette inkluderer relevante dokumenter for:
>
> - SM-1.
> - SM-2.
> - SM-3.
> - SM-4.
> - C-5.
> - NFR-6.
> - Tilgjengelighet.
> - Regresjonstesting.
>
> Kontroller at testinstrukser, testdata, fasiter, observasjonsskjemaer og resultatmaler faktisk er tilgjengelige og brukbare.
>
> Ta hensyn til at Elias og Sebastian kan arbeide med deler av dette parallelt.
>
> Ikke opprett parallelle versjoner av eksisterende testmateriell.
>
> Ikke overta deres testgjennomføring.
>
> Ikke konstruer deltakerresultater, observasjoner eller menneskelige vurderinger.
>
> Ikke gjennomfør ytterligere betalte modellkjøringer uten godkjenning.
>
> Dersom det finnes mangler som kan rettes innenfor mitt ansvar som testplanansvarlig, gjør dette.
>
> Dersom en endring påvirker en pågående ekstern test eller sammenlignbarheten mellom testresultater, dokumenter forholdet og ikke endre metoden uten nødvendig koordinering.
>
> Lag en samlet oversikt over hvilke tester som må gjennomføres eller gjentas etter integrering av sluttversjonen.
>
> ## 12. Prioritet 9 – Dokumentasjons- og konsistenskontroll
>
> Gjennomfør en målrettet sluttkontroll av konsistensen mellom:
>
> - Product Brief.
> - PRD.
> - ARCHITECTURE-SPINE.md.
> - DESIGN.md.
> - EXPERIENCE.md.
> - epics.md.
> - Sprint Change Proposals.
> - Story-spesifikasjoner.
> - sprint-plan.md.
> - sprint-status.yaml.
> - Testplan.
> - README.
> - Faktisk implementering.
> - Testresultater.
> - KI-logger.
> - Sesjonslogger.
> - Åpne punkter.
>
> Undersøk om senere endringer har introdusert motsetninger eller foreldede beskrivelser.
>
> Prioriter:
>
> 1. Motsetninger som kan påvirke faktisk funksjonalitet.
> 2. Motsetninger som kan påvirke testresultater.
> 3. Motsetninger som kan påvirke sensorens forståelse.
> 4. Vesentlige prosess- og dokumentasjonsavvik.
> 5. Mindre språklige og formelle avvik.
>
> Rett forhold innenfor mitt mandat og gjeldende beslutninger.
>
> For vesentlige avvik mellom styrende artefakter, følg prosjektets beslutningsregler og relevant bmad-correct-course.
>
> Ikke endre vedtatte krav for å tilpasse dem til en feilaktig implementering.
>
> Ikke gjennomfør omfattende språkvask eller dokumentasjonsomstrukturering uten konkret nytte.
>
> ## 13. Prioritet 10 – Kontroll mot sensorveiledningen
>
> Gjennomfør en strukturert leveransekontroll mot sensorveiledningen for IBE160 dersom den er tilgjengelig.
>
> Vurder særlig:
>
> - Prosess og KI-styring.
> - Funksjonalitet.
> - Testing og kvalitetssikring.
> - UX og tilgjengelighet.
> - Arkitektur og kodekvalitet.
> - README og kjørbarhet.
> - Repositoryhygiene.
> - Dokumentasjon og sporbarhet.
>
> Knytt vurderingen til faktiske bevis i repositoryet.
>
> For hvert vurderingsområde, presenter:
>
> | Vurderingsområde | Dokumentert grunnlag | Styrker | Mangler | Anbefalte tiltak |
>
> Prioriter mangler som faktisk kan påvirke eksamensresultatet.
>
> Skill mellom:
>
> - Må rettes før innlevering.
> - Bør rettes dersom kapasiteten tillater det.
> - Kan dokumenteres som kjent begrensning.
> - Ikke nødvendig for MVP.
>
> Gjennomfør selvstendig relevante tiltak som ligger innenfor mitt mandat.
>
> Ikke forsøk å forbedre vurderingen gjennom overdrevet dokumentasjon eller ved å konstruere prosessbevis.
>
> Ikke sett en forventet eksamenskarakter som om den var verifisert.
>
> Dersom sensorveiledningen ikke finnes i tilgjengelig kontekst, registrer dette som en begrensning og fortsett med øvrig arbeid.
>
> ## 14. Prioritet 11 – Prosesshistorikk og refleksjonsgrunnlag
>
> Samle dokumenterte erfaringer fra mitt arbeid som kan være relevante for refleksjonsrapporten.
>
> Ta utgangspunkt i faktiske hendelser, blant annet:
>
> - Utarbeidelse av Product Brief og PRD.
> - Planleggingsrevisjon.
> - Implementeringsarbeid.
> - Testplan og kvalitetssikring.
> - Bruk av BMAD.
> - Menneskelig styring av Claude Code.
> - Bruk av ChatGPT som faglig sparringspartner.
> - Arbeid med Story 1.5 og øvrige egne stories.
> - Story 3.11.
> - Selvstendig KI-arbeid gjennom natt og kvotegrense.
> - Manuell brukertesting.
> - Identifisering av P01–P08.
> - Krav- og scopevurderinger.
> - Uavhengige kodegjennomganger.
> - Avdekkede prosessavvik.
> - Tilfeller hvor KI måtte korrigeres.
> - Avveininger mellom kvalitet, tid og kompleksitet.
> - Samarbeid og koordinering i gruppen.
>
> For hver relevant erfaring, dokumenter:
>
> - Situasjonen.
> - Hva oppgaven var.
> - Hvilke beslutninger som ble tatt.
> - Hvordan KI ble brukt.
> - Hvilke svakheter eller problemer som ble avdekket.
> - Hvordan disse ble fulgt opp.
> - Hvilke konkrete artefakter som dokumenterer hendelsen.
> - Hvilke faglige refleksjonsspørsmål erfaringen kan gi grunnlag for.
>
> Lag et konsist og etterprøvbart refleksjonsgrunnlag.
>
> Ikke skriv en ferdig personlig refleksjonsrapport på mine vegne.
>
> Ikke konstruer personlige erfaringer, vurderinger eller læringsutbytte som jeg ikke faktisk har uttrykt.
>
> ## 15. Prioritet 12 – Samlet klargjøring for eksamenslevering
>
> Når øvrig relevant arbeid er ferdigstilt, utarbeid en samlet sjekkliste for eksamensleveransen.
>
> Kontroller blant annet:
>
> - At nødvendige filer finnes.
> - At leveransen kan kjøres fra ren klone.
> - At demo-modus fungerer uten API-nøkkel.
> - At fiktive testdata følger repositoryet.
> - At testinstrukser er tilgjengelige.
> - At dokumentasjonen er forståelig for en ekstern leser.
> - At PRD og implementering samsvarer.
> - At testresultater er etterprøvbare.
> - At KI-bruk er dokumentert.
> - At arkitekturen er beskrevet.
> - At kjente begrensninger er dokumentert.
> - At API-nøkler, hemmeligheter og sensitive data ikke følger leveransen.
> - At nødvendige godkjenninger foreligger eller er tydelig registrert som gjenstående.
> - At det er klart hvilken commit som skal utgjøre sluttversjonen.
>
> Undersøk hvilke åpne PR-er som fortsatt er nødvendige for levering.
>
> Identifiser eventuelle avhengigheter mellom dem.
>
> Utarbeid en anbefalt integreringsrekkefølge dersom dette er relevant.
>
> Ikke merge til main.
>
> Ikke slett branches, historikk eller eksisterende artefakter uten særskilt godkjenning.
>
> Ikke foreta endelig eksamensinnlevering på mine vegne.
>
> ## 16. Koordinering med Elias og Sebastian
>
> Elias og Sebastian kan arbeide parallelt med sine respektive ansvarsområder.
>
> Ta derfor hensyn til siste dokumenterte ansvarsfordeling.
>
> Jeg ønsker særlig å unngå at flere agenter:
>
> - Endrer samme filer samtidig.
> - Oppretter konkurrerende pull requests for samme oppgave.
> - Gjennomfører samme analyse flere ganger.
> - Endrer andre gruppemedlemmers stories.
> - Overstyrer andres faglige beslutninger.
> - Oppretter motstridende testdokumentasjon.
>
> Kontroller oppdatert GitHub-status før du starter nye oppgaver.
>
> Dersom en oppgave allerede håndteres av et annet gruppemedlem, ikke overta den.
>
> Du kan gjennomføre uavhengig analyse eller forberede et beslutningsgrunnlag dersom dette gir konkret nytte uten å forstyrre pågående arbeid.
>
> Registrer funn som tilhører andre fagansvarlige i en koordinert oversikt.
>
> Respekter Sebastians UX-ansvar og Elias' arkitekturansvar.
>
> Ikke registrer formell godkjenning fra noen av dem dersom den ikke foreligger.
>
> ## 17. Selvstendig arbeidsform og beslutningsmyndighet
>
> Skill mellom tre beslutningsnivåer.
>
> ### A – Rutinebeslutninger
>
> Ta disse selvstendig:
>
> - Tekniske valg innenfor vedtatt arkitektur.
> - Feilretting innenfor vedtatte krav.
> - Testutforming.
> - Dokumentasjonspresiseringer.
> - Mindre kodeforbedringer med konkret faglig behov.
> - Analyse.
> - Testkjøring.
> - Oppdatering av egne arbeidsbranches.
> - Avgrensede commits.
> - Push.
> - PR-oppdateringer.
> - CI-oppfølging.
>
> Ikke stopp for rutinemessig godkjenning.
>
> ### B – Beslutninger som krever min vurdering
>
> Samle opp vesentlige beslutningspunkter.
>
> For hvert punkt skal du oppgi:
>
> - Beslutnings-ID.
> - Problemstilling.
> - Bakgrunn.
> - Relevante alternativer.
> - Fordeler og ulemper.
> - Din begrunnede anbefaling.
> - Konsekvens.
> - Restrisiko.
> - Om beslutningen blokkerer videre arbeid.
>
> Dersom en beslutning ikke er blokkerende, fortsetter du med øvrige oppgaver.
>
> Du kan velge en foreløpig, reversibel løsning innenfor mitt mandat dersom dette er forsvarlig og tydelig dokumentert.
>
> ### C – Obligatoriske menneskelige kontrollpunkter
>
> Ikke gjennomfør handlinger som krever godkjenning utover ditt mandat.
>
> Dette gjelder særlig:
>
> - Vesentlige PRD-endringer.
> - Endring av MVP-scope.
> - Endring av vedtatte arkitekturbeslutninger.
> - Nye teknologier eller avhengigheter.
> - Formelle gruppevedtak.
> - Endring av andre gruppemedlemmers ansvarsområder.
> - Formell menneskelig PR-godkjenning.
> - Kontroll av KI-logg på mine vegne.
> - Eksterne brukertester.
> - Manuelle tester som krever et menneske.
> - Endelig merge til main.
> - Endelig eksamensinnlevering.
>
> Stopp kun den berørte oppgaven.
>
> Fortsett med øvrige uavhengige oppgaver.
>
> ## 18. Git og integrasjonsstrategi
>
> Arbeid kontrollert og etterprøvbart.
>
> Før du starter en ny oppgave:
>
> - Kontroller git status.
> - Hent oppdatert informasjon fra origin.
> - Kontroller relevante PR-er.
> - Undersøk om andre gruppemedlemmer har gjort endringer.
> - Kontroller eksisterende worktrees og branches.
> - Bevar lokalt arbeid og upushede commits.
>
> Bruk egne avgrensede branches eller worktrees for ulike oppgaver.
>
> Ikke samle alt arbeid i PR #64 dersom oppgavene ikke tilhører Story 3.11.
>
> Bruk eksisterende PR-er når dette er naturlig.
>
> Opprett nye PR-er bare når dette gir bedre avgrensning og sporbarhet.
>
> Bruk ordinær merge av origin/main inn i arbeidsbranches når prosjektets arbeidsregler tilsier dette.
>
> Ved konflikt:
>
> - Undersøk begge endringene.
> - Bevar dokumenterte krav og beslutninger.
> - Unngå å overskrive andres arbeid.
> - Kjør relevante tester etter konfliktløsning.
> - Dokumenter vesentlige avveininger.
>
> Ikke bruk force push, reset --hard eller andre destruktive Git-operasjoner uten godkjenning.
>
> Ingen commits direkte til main.
>
> Ingen merge til main.
>
> ## 19. Testing og kvalitetssikring underveis
>
> Gjennomfør relevante tester etter avgrensede endringer.
>
> Ved kodeendringer skal du som minimum følge prosjektets krav til:
>
> - Typecheck.
> - Automatiske tester.
> - Build.
> - Relevant kodegjennomgang.
> - CI.
>
> Bruk eksisterende testmekanismer.
>
> Ikke introduser nye avhengigheter uten godkjenning.
>
> Ikke gjennomfør omfattende refaktorering med mindre et konkret problem gjør dette nødvendig.
>
> Undersøk feil kritisk.
>
> Ikke anta at en feil skyldes miljøet bare fordi testen består ved neste kjøring.
>
> Ikke skjul feil, svekk akseptansekriterier eller konstruer testresultater.
>
> Dokumenter både vellykkede og mislykkede testkjøringer når dette har betydning for kvalitetssikringen.
>
> Bruk bare fiktive testdata.
>
> Ikke send sensitive dokumenter til eksterne tjenester.
>
> Ikke gjennomfør nye betalte modellkjøringer eller andre kostnadsdrivende aktiviteter uten godkjenning.
>
> ## 20. Kontinuitet, kontekst og kvotehåndtering
>
> Oppdraget kan kreve betydelig arbeid og flere økter.
>
> Dokumenter derfor fortløpende:
>
> - Aktiv oppgave.
> - Gjennomførte oppgaver.
> - Gjenstående oppgaver.
> - Faktiske testresultater.
> - Beslutninger.
> - Antakelser.
> - Åpne punkter.
> - Commit-ID-er.
> - Branches.
> - Pull requests.
> - Neste konkrete arbeidssteg.
>
> Følg CLAUDE.md og prosjektets eksisterende regler for sesjonslogging.
>
> Dersom konteksten komprimeres, skal du kunne fortsette fra dokumentert fremdrift uten å starte hele analysen på nytt.
>
> Dersom en ny økt er nødvendig, opprett et konkret videreføringsgrunnlag med:
>
> - Gjeldende mandat.
> - Status.
> - Prioriteringsrekkefølge.
> - Relevante filer.
> - Utførte og gjenstående oppgaver.
> - Nødvendige begrensninger.
>
> Dersom brukskvoten nås, benytt Claude Codes innebygde automatiske gjenopptakelse dersom denne er tilgjengelig og aktivert.
>
> Fortsett fra dokumentert fremdrift når kvoten nullstilles.
>
> Ikke kjøp ekstra kreditter.
>
> Ikke aktiver betalingsbasert merforbruk.
>
> Ikke oppgrader abonnementet.
>
> Ikke omgå kvotegrensene.
>
> ## 21. Prioriteringsrekkefølge
>
> Arbeid som hovedregel i denne rekkefølgen:
>
> 1. Ferdigstill pågående arbeid med Story 3.11.
> 2. Følg opp BMAD-prosessavvik.
> 3. Ferdigstill Story 3.9 og README.
> 4. Ferdigstill tilgjengelighetskontroller for Story 3.10.
> 5. Oppdater og ferdigstill SM-2-krysslisten.
> 6. Følg opp NFR-6.
> 7. Gjennomfør relevant regresjonstesting.
> 8. Kontroller testmateriell og forbered sluttverifikasjon.
> 9. Gjennomfør dokumentasjons- og konsistenskontroll.
> 10. Kontroller leveransen mot sensorveiledningen.
> 11. Samle faktabasert refleksjonsgrunnlag.
> 12. Klargjør samlet leveransesjekkliste og integreringsrekkefølge.
>
> Dette er en prioritering, ikke en rigid sekvens.
>
> Dersom en oppgave blokkeres av manglende godkjenning, en åpen PR eller arbeid hos et annet gruppemedlem, gå videre til neste uavhengige oppgave.
>
> Gå tilbake til blokkerte oppgaver dersom forutsetningene senere blir oppfylt.
>
> Prioriter alltid reelle leveranseproblemer fremfor mindre dokumentasjons- eller kosmetiske forbedringer.
>
> ## 22. Løpende kontroll av gjenstående arbeid
>
> Etter hver større arbeidsoppgave skal du:
>
> 1. Kontrollere at resultatet er dokumentert.
> 2. Kontrollere at relevante tester er gjennomført.
> 3. Oppdatere fremdriftsoversikten.
> 4. Undersøke om repositoryets status har endret seg.
> 5. Identifisere neste relevante oppgave.
> 6. Fortsette uten å be om rutinemessig godkjenning.
>
> Ikke avslutt hele oppdraget bare fordi én story, én analyse eller én PR er ferdigstilt.
>
> Før du avslutter skal du aktivt undersøke om det finnes ytterligere nyttig arbeid innenfor mandatet.
>
> Samtidig skal du ikke konstruere nye arbeidsoppgaver bare for å holde deg i aktivitet.
>
> Målet er størst mulig relevant fremdrift, ikke størst mulig mengde kode eller dokumentasjon.
>
> ## 23. Samlet sluttrapport når jeg kommer tilbake
>
> Når alt relevant selvstendig arbeid er gjennomført, ønsker jeg én samlet og strukturert rapport.
>
> ### A – Overordnet fremdrift
>
> | Arbeidsområde | Utgangspunkt | Gjennomført arbeid | Gjeldende status | Gjenstår |
>
> ### B – Story-status
>
> | Story | Implementering | BMAD-status | Teststatus | PR | Gjenstående godkjenning |
>
> ### C – Pull requests
>
> | PR | Hensikt | Branch | Siste commit | CI | Status | Neste handling |
>
> ### D – Testing og kravverifikasjon
>
> Presenter:
>
> - Antall beståtte tester.
> - Typecheck.
> - Build.
> - CI.
> - Regresjonstestresultater.
> - Tilgjengelighetsresultater.
> - Ytelsesresultater.
> - Status for SM-2.
> - Status for C-5 og øvrige suksessmål.
> - Faktisk kravdekning.
> - Kjente begrensninger.
>
> ### E – Funn og restrisiko
>
> | ID | Funn | Alvorlighet | Gjennomført tiltak | Restrisiko | Ansvar |
>
> ### F – Beslutninger jeg må ta
>
> Presenter én samlet og prioritert beslutningsliste.
>
> Ikke inkluder rutinemessige beslutninger du allerede har mandat til å håndtere.
>
> ### G – Manuelle tester jeg må gjennomføre
>
> Lag én samlet, kort og praktisk arbeidsliste.
>
> Inkluder bare tester som faktisk krever min involvering eller som må gjentas fordi implementeringen har endret seg.
>
> Gi konkrete kommandoer, testdata, fremgangsmåter og forventede resultater.
>
> ### H – Dokumentasjon og KI-logger
>
> Presenter:
>
> - Oppdaterte dokumenter.
> - Nye og oppdaterte sesjonslogger.
> - KI-loggutkast til min kontroll.
> - Åpne punkter.
> - Dokumenterte prosessavvik.
> - Refleksjonsgrunnlag.
>
> ### I – Koordinering
>
> Presenter hvilke forhold som krever handling fra:
>
> - Meg.
> - Elias.
> - Sebastian.
> - Gruppen samlet.
>
> Unngå dobbeltarbeid.
>
> ### J – Klarhet for eksamensinnlevering
>
> Gi en begrunnet vurdering av:
>
> - Hva som er ferdig.
> - Hva som er klart for godkjenning.
> - Hva som fortsatt er blokkert.
> - Hva som må rettes.
> - Hva som kan dokumenteres som begrensning.
> - Hva som konkret gjenstår før sluttversjonen kan merges og leveres.
>
> ## 24. Absolutte begrensninger
>
> - Ingen merge til main.
> - Ingen commits direkte til main.
> - Ingen godkjenning på vegne av mennesker.
> - Ingen konstruerte testresultater.
> - Ingen konstruerte gruppevedtak.
> - Ingen uriktig BMAD-status.
> - Ingen destruktive Git-operasjoner.
> - Ingen overskriving av andre gruppemedlemmers arbeid.
> - Ingen utvidelse av MVP uten godkjenning.
> - Ingen nye produktfunksjoner etter funksjonsfrys.
> - Ingen nye avhengigheter uten godkjenning.
> - Ingen svekkelse av sikkerhetsmekanismer.
> - Ingen svekkelse av krav eller tester.
> - Ingen reelle sensitive testdata.
> - Ingen nye betalte tjenester eller ekstra KI-kostnader.
> - Ingen unødvendig dokumentasjonsproduksjon.
> - Ingen endelig eksamensinnlevering.
>
> ## 25. Startinstruks
>
> Begynn nå.
>
> Fortsett først med den pågående ferdigstillingen av Story 3.11.
>
> Når dette arbeidet er gjennomført så langt som mulig, fortsetter du automatisk med de øvrige prioriterte oppgavene.
>
> Ikke presenter en ny omfattende arbeidsplan for godkjenning. Dette mandatet er min godkjenning av selvstendig gjennomføring innenfor de angitte rammene.
>
> Ikke stopp ved ordinære tekniske beslutninger.
>
> Ikke stopp bare fordi en oppgave er ferdig.
>
> Ikke stopp hele arbeidet fordi én oppgave krever menneskelig godkjenning.
>
> Arbeid videre så lenge det finnes relevant, forsvarlig og uavhengig arbeid innenfor mandatet.
>
> Stopp først når:
>
> - Alt relevant arbeid er ferdigstilt så langt som mulig, eller
> - Samtlige gjenstående oppgaver faktisk krever menneskelig involvering eller avhenger av andre gruppemedlemmer.
>
> Målet er at jeg når jeg kommer tilbake, i størst mulig grad kun trenger å gjennomføre nødvendige manuelle kontroller, kontrollere KI-logger, ta vesentlige beslutninger og koordinere endelige godkjenninger.
>
> Fortsett arbeidet nå.

## Hva KI leverte

Commits på `planning/ux-polering-2026-12-11`: `66caa25` (P01–P03: `Chevron.tsx`, `Periodeknapp.css`, `Arvelger.tsx`, `Manedsnavigasjon.tsx`), `5f59658` (P04: `visteMerker` i `Forslagsoversikt.tsx`), `fb28b0c` (P05: «Neste» i `AktivtForslag.tsx`, `gjennomgangstilstand.ts`, `gjennomgangsberegning.ts`), `8521df8` (P06/P07: `Oppsummering.tsx`/`.css`), `1bdb4d1` (P08: `Gjennomgangsteller.tsx`, `Gjennomgang.tsx`/`.css`, `App.tsx`, `global.css`), `70e3ece` (dokumentasjon: `epics.md`, `DESIGN.md`, `EXPERIENCE.md`, Sprint Change Proposal, `story-3-11-gjennomforing.md` kap. 9), `886d3b8` (rettelser fra kodegjennomgangen), merge av `origin/main` `517f6b5`, loggcommit. Pushet; PR #64 oppdatert (draft). Tester skrevet først for automatisk verifiserbare kriterier; nye tester i `Arvelger`, `Manedsnavigasjon`, `Gjennomgang`, `oppsummeringsutforming`.

## Hva vi endret og hvorfor

- Demo-merket står fortsatt i toppfeltet (ikke egen linje som i Lars' skisse): mer kompakt, innholdet uendret.
- Telleren i gjennomgangen er ikke lenger live-region, for å unngå dobbel opplesning (UX-09).
- P04 er begrenset til forslagsoversikten; detaljvisningen beholder markeringen av usikre felt (FR-21).
- Fra kodegjennomgangen rettet: F7-overskriften manglet sidetittelstil; månedsmeldingen ble lest dobbelt ved ekstern endring. Mindre funn ble ikke rettet (se sesjonsloggen).
- Revert av UX-08 er ikke lenger konfliktfri etter P06/P08; Lars aksepterte det (beslutning D2), og UX-08 beholdes.

## Testing

- `npm run typecheck`, `npm run build`, `npx vitest run`: grønne på `517f6b5` (98 filer / 2596 tester), også i en ren klone fra GitHub (Windows 11, Node 24.19.0, `npm ci` uten `.env`); `npm run demo` svarte 200. CI (Node 24 og 26) grønn på `517f6b5` for PR #64 (kontrollert etter push).
- Tre tester feilet i enkeltkjøringer da to vitest-kjøringer gikk samtidig, og bestod alene og i rolige kjøringer (sannsynlig belastningsavhengighet; ikke endelig verifisert; ikke svekket).
- En feil jeg selv introduserte: Python-skriving ga CRLF i arbeidskopien og `design-tokens`-testen feilet; rettet ved å konvertere til LF.
- Edge headless (1920/1366/800 px): fokus på knapp i års- og månedsvelger, kompakt toppfelt, lange filnavn, F8. Ikke testet: skjermleser, Chrome, formell kontrastmåling av nye elementer, blokkerende feil ved fullføring, flere av Lars' gjenstående manuelle kontroller.

## Kontroll og avvik

- Uavhengig kodegjennomgang (fersk agent): ingen kritiske funn; to viktige rettet, fem mindre ikke rettet (dokumentert i sesjonsloggen).
- `bmad-build` og `bmad-code-review` er fortsatt ikke kjørt som formelle workflows; de krever menneskelig kontrollpunkt. Dette er et åpent prosessavvik, ikke gjennomført og ikke påstått gjennomført.
- Lars' mid-økt-melding om ansvarsfordeling (prompt 2) ble ikke iverksatt som egne handlinger utover å notere den; prompt 3 sa at den var sendt i feil kontekst.
- Uavhengig kontroll fra et annet gruppemedlem gjenstår.

## Menneskelig kontroll 14.12.2026

Elias Wahlquist Sønsteng har selv lest loggen, med støtte fra Claude og ChatGPT. Godkjent med presisering om at workflow-statusen gjelder 12.12.2026.

- Det loggen sier om hvilke BMAD-workflows som er kjørt, gjelder 12.12.2026. `bmad-build` ble kjørt 13.12 (egen logg).
- Kontrollen gjelder KI-loggen. Den er ingen PR-godkjenning, godkjenner ikke prosessavvik og er ingen teknisk testverifikasjon.
- Ført inn av KI-agent etter instruks fra Lars, med Elias' skrivetillatelse meddelt av Lars.
