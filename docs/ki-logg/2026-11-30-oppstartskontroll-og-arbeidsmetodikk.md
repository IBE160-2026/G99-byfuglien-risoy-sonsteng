# 2026-11-30 — Oppstartskontroll og arbeidsmetodikk før implementering

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code med modellen Claude Opus 5.5 (`claude-opus-5-5`).
  ChatGPT (OpenAI) ble brukt som uavhengig kontrollagent til vurdering av
  Claude Codes svar og utforming av promptene.
- **Kontrollert av:** Lars Tellef Risøy (godkjent 30. november 2026)

## Oppgave

Kontrollere at prosjektet var klart for implementering etter at PR #2 (UX
Finalize) og PR #3 (arkitektur, epics og sprintplan) var merget, kartlegge
gjeldende BMAD-artefakter for uavhengig kvalitetssikring i ChatGPT, orientere
seg i planleggingsgrunnlaget på en egen branch, og vurdere om prosjektets
instrukser og BMAD-workflows gir tilstrekkelige arbeidsregler for
implementeringen. Økten endte med to avgrensede tekniske korrigeringer.

## Prompt (ordrett)

Promptene er gjengitt ordrett og i rekkefølge. Claude Codes svar mellom
promptene er ikke tatt med.

<details>
<summary><strong>Prompt 1 – Oppstartskontroll</strong></summary>

> Les CLAUDE.md og gjennomfør følgende oppstartskontroll før vi fortsetter prosjektarbeidet.
>
> **1. Kontroller pull requests på GitHub**
> - Kontroller at både UX Finalize og PR #3 er merget til main.
> - Kontroller om det finnes uavklarte review-kommentarer, konflikter eller andre forhold som krever oppfølging.
>
> **2. Oppdater lokalt repository**
> - Kontroller Git-status og eventuelle lokale endringer.
> - Bytt til main og hent siste endringer fra origin/main.
> - Verifiser at lokal main er identisk med origin/main, og at working tree er clean.
> - Ikke overskriv eller forkast lokale endringer uten min godkjenning.
>
> **3. Kontroller utviklingsmiljøet**
> - Kontroller installasjon og versjon av Node.js, npm, Git og Claude Code.
> - Kontroller at Node.js-versjonen samsvarer med vedtatt arkitektur (Node 24 eller 26).
> - Kontroller at BMAD er tilgjengelig, hvilken versjon som er installert, og hvilke workflows som er tilgjengelige.
>
> Gjennomfør kontrollene selvstendig. Ikke endre prosjektfiler, installer eller oppdater programvare, eller start nye BMAD-workflows.
>
> Avslutt med en kort statusrapport som viser:
> - Resultat av hver kontroll, med relevante verifikasjonsbevis.
> - Eventuelle avvik og anbefalte tiltak.
> - Samlet kontrollstatus: FORTSETT, REVIEW eller BESLUTNING.

</details>

<details>
<summary><strong>Prompt 2 – Gjeldende BMAD-artefakter</strong></summary>

> Identifiser de nyeste og gjeldende versjonene av prosjektets BMAD-artefakter, inkludert product brief, PRD, UX-dokumenter, arkitektur, epics, sprintplan, sprint-status.yaml, project-context.md, CLAUDE.md og relevante memlogger.
>
> Jeg skal laste disse opp i ChatGPT-prosjektet for uavhengig kvalitetssikring og context engineering.
>
> Vis filnavn, full lokal filsti og hvilke filer du anbefaler at jeg laster opp. Skill mellom gjeldende dokumenter, utdaterte dokumenter og dokumenter som ennå ikke er opprettet. Ikke endre noen filer.

</details>

<details>
<summary><strong>Prompt 3 – Arbeidsbranch og orientering</strong></summary>

> **1. Opprett egen arbeidsbranch**
>
> Opprett `planning/lars-quality-review` fra oppdatert `main`.
>
> Verifiser at:
> - Branchen har samme utgangspunkt som origin/main (commit 3904ad9).
> - Du står på riktig branch.
> - Working tree er clean.
>
> **2. Etabler oppdatert prosjektkontekst**
>
> Orienter deg grundig i prosjektet ved å lese:
> - CLAUDE.md og AGENTS.md.
> - Prosjektstruktur og gjeldende Git-status.
> - Product Brief og PRD.
> - UX-dokumenter og arkitekturspine.
> - Epics, sprintplan og sprint-status.yaml.
> - Relevante memlogger, KI-logger og issues.
> - Faglærerens tilbakemeldinger.
>
> Formålet er å etablere en helhetlig forståelse av prosjektets krav, tidligere beslutninger, tekniske rammer, fremdrift og uavklarte forhold før kvalitetssikringen.
>
> Vær særlig oppmerksom på sammenhengen mellom planleggingsartefaktene og tidligere gruppebeslutninger.
>
> Dette er en orienteringsoppgave, ikke en formell kvalitetssikring. Ikke korriger dokumenter, endre prosjektfiler, start BMAD-workflows, implementer kode eller gjennomfør commit og push.
>
> Avslutt med:
> - Verifisert Git-status og branch.
> - Kort oppsummering av prosjektstatus.
> - Sentrale beslutninger og rammebetingelser.
> - Uavklarte forhold og potensielle avvik.
> - Anbefalt neste steg.
> - Kontrollstatus: FORTSETT, REVIEW eller BESLUTNING.

</details>

<details>
<summary><strong>Prompt 4 – Vurdering av arbeidsmetodikk</strong></summary>

> Før vi starter den formelle konsistens- og kvalitetsanalysen, skal vi kontrollere prosjektets arbeidsmetodikk.
>
> Vurder om gjeldende CLAUDE.md, AGENTS.md, BMAD-workflows og øvrige styrende dokumenter samlet gir tilstrekkelige instrukser for:
>
> - Menneskelig godkjenning av vesentlige beslutninger, stories og endringer.
> - Arbeidsfordelingen mellom Claude Code som utførende agent, ChatGPT som uavhengig kontrollagent og gruppemedlemmene som beslutningstakere.
> - KI-loggføring, sesjonsloggføring og dokumentasjon av kritisk KI-styring.
> - Bruk av BMAD-workflows, kvalitetssikringsporter og context management.
> - Git, branches, commits, pull requests og code review.
> - Testing, akseptansekriterier og verifikasjon før en story markeres som ferdig.
> - Håndtering av avvik, uavklarte spørsmål og endringer i vedtatte krav.
>
> Skill mellom instrukser som allerede er tilstrekkelig ivaretatt, reelle mangler og unødvendig dobbeltføring.
>
> Ta hensyn til at vi nå går fra planlegging til implementering, og at instruksene skal være effektive uten unødvendig prosessbyråkrati.
>
> Presenter konkrete anbefalinger med begrunnelse og prioritet. Ikke endre filer, start workflows eller gjennomfør commit eller push.
>
> Avslutt med kontrollstatus: FORTSETT, REVIEW eller BESLUTNING.

</details>

<details>
<summary><strong>Prompt 5 – Oppfølging etter kontroll i ChatGPT</strong></summary>

> # Oppfølging av arbeidsmetodikk før implementering
>
> Jeg har gjennomgått vurderingen og anbefalingene dine sammen med ChatGPT som uavhengig kontrollagent. Vi støtter hovedretningen, men ønsker enkelte justeringer og avklaringer før vi godkjenner endringer.
>
> ## 1. Overordnet føring – samsvar med BMAD og pensum
>
> ChatGPT har kontrollert anbefalingene mot Pettersen og Rekdal (2026), *Agentic Programming with Claude Code*, særlig kapittel 13–18 og Appendix B.
>
> Vi skal ikke endre, forenkle, utelate eller erstatte arbeidsprosesser, kvalitetsporter, menneskelige godkjenningspunkter, testprosedyrer eller statusoverganger som er fastsatt av BMAD-metodikken eller pensum.
>
> Pensum beskriver blant annet:
>
> - Code review per story.
> - Fersk kontekst mellom workflows.
> - Menneskelig godkjenning av story-spesifikasjonen og aksept av review-resultatet.
> - TDD, regresjonstesting og kvalitetsporter.
> - Commit etter hver ferdigstilt story.
> - Etablerte statusoverganger i sprint-status.yaml.
> - Kontrollert endring av planleggingsgrunnlaget gjennom bmad-correct-course.
> - Project-context.md som anbefalt implementeringskontekst.
> - Implementation Readiness som anbefalt kvalitetsport før implementering.
>
> Pensum beskriver utviklingssyklusen med bmad-create-story, bmad-dev-story og bmad-code-review. Vår installerte BMAD-versjon 6.12.0 benytter tilsynelatende en annen workflow-struktur, blant annet bmad-build.
>
> Kontroller derfor hvordan prinsippene fra pensum ivaretas i vår installerte versjon. Ikke legg til grunn at workflow-navnene eller arbeidsflyten nødvendigvis er identiske med pensum.
>
> Skill tydelig mellom:
>
> - Fastlagt BMAD-metodikk.
> - Anbefalinger fra pensum.
> - Formelle vurderingskrav i IBE160.
> - Prosjektspesifikke arbeidsregler.
> - Valgfrie forbedringer.
>
> Prosjektspesifikke instrukser skal supplere BMAD, ikke overstyre eller duplisere metodikken. Dersom noen av anbefalingene nedenfor kommer i konflikt med BMAD eller pensum, skal du identifisere dette og foreslå at anbefalingen korrigeres.
>
> ## 2. Tilbakemelding på anbefalingene dine
>
> ### Tiltak 1 – Import av AGENTS.md
>
> Vi støtter å erstatte Markdown-lenken i CLAUDE.md med en fungerende import av AGENTS.md.
>
> Verifiser at `@AGENTS.md` er korrekt mekanisme i installert Claude Code-versjon, og at instruksene faktisk lastes inn som tilsiktet.
>
> ### Tiltak 2 – Felles implementeringsregler
>
> Vi støtter å samle prosjektspesifikke implementeringsregler i AGENTS.md som én autoritativ kilde.
>
> Forslaget bør dekke:
>
> - Rollefordeling mellom gruppemedlemmene og KI-agentene.
> - Skillet mellom rutinemessige beslutninger og vesentlige beslutninger som krever gruppevedtak.
> - Git-kontroll og sikker synkronisering ved oppstart av nye arbeidsøkter.
> - Brancher, commits, pull requests og menneskelig godkjenning.
> - Bruk av fersk kontekst i samsvar med BMAD-workflowene.
> - Håndtering av motsetninger mellom vedtatte planleggingsartefakter.
> - Kontrollstatusene FORTSETT, REVIEW og BESLUTNING der dette er relevant for samarbeidet med ChatGPT som kontrollagent.
> - Menneskelig kontroll før vesentlige leveranser godkjennes.
>
> Ikke gjenta instrukser som allerede er tilstrekkelig ivaretatt gjennom BMAD. Referer heller til gjeldende workflows.
>
> Den personlige ChatGPT-masterprompten skal fortsatt styre mitt samarbeid med ChatGPT, men trenger ikke gjøres til en obligatorisk arbeidsmetode for hele gruppen.
>
> ### Tiltak 3 – Project-context.md
>
> Vi støtter opprettelse av project-context.md gjennom gjeldende BMAD-workflow.
>
> Dette gjennomføres etter konsistens- og kvalitetsanalysen og nødvendige korrigeringer, slik at dokumentet bygger på et kvalitetssikret planleggingsgrunnlag før ordinær implementering.
>
> Dokumentet skal være konsentrert og følge BMADs etablerte struktur og formål.
>
> AGENTS.md og CLAUDE.md skal primært ivareta prosjektets arbeidsregler og verktøyinstrukser, mens project-context.md skal ivareta BMADs implementeringskontekst og tekniske regler.
>
> Unngå unødvendig dobbeltføring.
>
> ### Tiltak 4 – BMAD-konfigurasjon
>
> Vi støtter korrigering av språk- og brukerinnstillinger, forutsatt at du først verifiserer:
>
> - Korrekt konfigurasjonsmekanisme i installert BMAD-versjon.
> - Hvilke innstillinger som skal være felles og hvilke som skal være lokale.
> - At endringene ikke påvirker øvrige gruppemedlemmer på en utilsiktet måte.
> - At endringene ikke bryter med BMADs etablerte konfigurasjonsstruktur.
>
> ### Tiltak 5 – Beskyttelse av main
>
> Vi støtter i utgangspunktet beskyttelse av main gjennom krav til pull request, menneskelig review og grønn CI.
>
> Dette behandles som en gruppebeslutning. Ikke endre GitHub-innstillinger nå.
>
> ### Tiltak 6 – Code review og kvalitetsporter
>
> Dette punktet må vurderes på nytt mot pensum og installert BMAD-versjon.
>
> Pensum beskriver code review som en integrert del av hver story-syklus. Vi ønsker derfor ikke å begrense bmad-code-review til utvalgte stories uten at det er dokumentert at gjeldende BMAD-workflow allerede ivaretar tilsvarende kvalitetskontroll.
>
> Undersøk konkret:
>
> - Hva bmad-build gjennomfører av review.
> - Hva den separate bmad-code-review-workflowen tilfører.
> - Hvilke review-steg som er fastlagt, anbefalt eller valgfrie i installert BMAD-versjon.
> - Hvordan menneskelige godkjenningspunkter ivaretas.
> - Hvilke steg som bør kjøres i fersk kontekst.
> - Hvordan dette samsvarer med prinsippene i pensum.
>
> Risikobasert testing og supplerende kvalitetssikring er ønskelig, men skal ikke brukes som begrunnelse for å utelate fastlagte review-steg.
>
> Menneskelig PR-review og ChatGPT som uavhengig kontrollagent skal supplere BMAD der dette gir verdi.
>
> Eventuelle endringer i gruppens eksisterende review-praksis krever gruppevedtak.
>
> ### Tiltak 7 – KI-loggføring
>
> Vi støtter å legge til en kort, valgfri seksjon for kontroll, avvik og korrigeringer i KI-loggmalen.
>
> Formålet er å synliggjøre kritisk KI-styring, menneskelige vurderinger og konkrete forbedringer i samsvar med sensorveiledningen.
>
> Ikke innfør et rigid krav om én separat KI-logg per story dersom dette ikke følger av etablerte krav. Loggføringen skal følge reelle arbeidsøkter og dokumentere vesentlig KI-bruk uten unødvendig dobbeltføring mellom story-filer, memlogger, sesjonslogger og KI-logger.
>
> Vurder hvordan godkjenning av KI-logger naturlig kan inngå i eksisterende review-prosess.
>
> Tidligere logger som mangler godkjenning, skal faktisk gjennomgås av et gruppemedlem før de godkjennes. Ikke etterkonstruer dokumentasjon eller godkjenninger.
>
> ### Tiltak 8 – Sesjonslogger
>
> Vi støtter at sesjonslogger føres på relevant arbeidsbranch, ikke gjennom direkte commits på main.
>
> Kontroller hvordan dette kan ivaretas gjennom eksisterende sesjonslogg-skill uten å bryte BMADs eller prosjektets etablerte Git-praksis.
>
> ### Tiltak 9 – Åpne beslutningspunkter
>
> Vi støtter ett autoritativt sted for åpne gruppebeslutninger, med personlige issues.md-filer som individuelle arbeidsoversikter.
>
> Ikke innfør et nytt beslutningsregister dersom eksisterende dokumenter kan dekke behovet.
>
> Behold BMADs etablerte håndtering av åpne spørsmål, beslutninger og memlogger. Formålet er å redusere motstridende informasjon, ikke å fjerne nødvendig beslutningshistorikk.
>
> Den konkrete oppdateringen av eierskapet til testplanen håndteres i den kommende konsistens- og kvalitetsanalysen.
>
> ### Tiltak 10 – Story-status og Definition of Done
>
> Kontroller den faktiske statusmodellen og statusovergangene i installert BMAD-versjon.
>
> Vi skal ikke innføre egne statusoverganger eller manuelle rutiner som erstatter BMADs etablerte mekanismer.
>
> Undersøk:
>
> - Hvilke workflows som setter de ulike story-statusene.
> - Når en story etter BMAD-metodikken kan markeres som ferdig.
> - Hvordan menneskelig godkjenning inngår.
> - Hvordan dette kan kombineres med gruppens PR- og CI-praksis.
> - Hvordan parallelle endringer i sprint-status.yaml kan håndteres uten tap av informasjon eller direkte commits på main.
>
> En eventuell prosjektspesifikk Definition of Done skal supplere BMADs kvalitetskrav, ikke erstatte dem.
>
> Behold prinsippet fra pensum om commit etter hver ferdigstilt story.
>
> ### Tiltak 11 – technology.md
>
> Ikke fjern eller endre technology.md uten nærmere avklaring.
>
> Dersom dokumentet er et eksempel fra faglærer, skal det behandles som dette og ikke som styrende teknisk dokumentasjon for Sambandet.
>
> ### Tiltak 12 – Unngå unødvendig prosessbyråkrati
>
> Vi støtter anbefalingen om å unngå nye prosessdokumenter, registre, maler eller kontrollmekanismer uten et konkret behov.
>
> Bruk BMADs eksisterende workflows, artefakter og kvalitetsporter så langt disse dekker behovet.
>
> ## 3. Planleggingsbaseline
>
> Pensum §13.4.2 anbefaler å fryse det kvalitetssikrede planleggingsgrunnlaget i Git etter Implementation Readiness, blant annet gjennom en tag som `planning-baseline-v1`.
>
> Vurder hvordan dette kan inngå i vår etablerte Git- og PR-praksis.
>
> Dette gjennomføres eventuelt etter konsistens- og kvalitetsanalysen, godkjente korrigeringer og Implementation Readiness. Ikke opprett tag nå.
>
> ## 4. Forventet leveranse
>
> Utarbeid et konsentrert og beslutningsorientert forslag til revidert arbeidsmetodikk.
>
> Presenter:
>
> 1. Hvilke av anbefalingene som er i samsvar med installert BMAD-versjon og pensum.
> 2. Hvilke anbefalinger som må korrigeres eller trekkes tilbake.
> 3. Hvilke regler som allerede ivaretas av BMAD, og derfor ikke trenger å gjentas.
> 4. Et konkret, kort forslag til nødvendige endringer i CLAUDE.md, AGENTS.md og eventuelle øvrige styringsdokumenter.
> 5. Hvilke tekniske korrigeringer som kan gjennomføres uten å endre gruppens arbeidsmetodikk.
> 6. Hvilke endringer som krever gruppevedtak.
> 7. Hva som bør avklares nå, og hva som kan vente til etter konsistens- og kvalitetsanalysen.
> 8. Kontrollstatus: FORTSETT, REVIEW eller BESLUTNING.
>
> Underbygg vesentlige vurderinger med konkrete referanser til installerte workflow-definisjoner og relevante prosjektfiler. Dersom noe ikke kan verifiseres, skal dette fremgå.
>
> ## 5. Avgrensning
>
> Dette er avsluttende avklaring av arbeidsmetodikken, ikke den formelle konsistens- og kvalitetsanalysen av planleggingsgrunnlaget.
>
> Ikke endre filer, start nye BMAD-workflows, endre GitHub-innstillinger eller gjennomfør commit og push før forslaget er godkjent.
>
> Vi ønsker å avslutte denne avklaringen effektivt, slik at vi kan gå videre til konsistens- og kvalitetsanalysen i en ny context.
>
> Målet er å optimalisere arbeidet innenfor BMAD-metodikken, ikke å optimalisere bort BMAD.

</details>

<details>
<summary><strong>Prompt 6 – Godkjenning av tekniske korrigeringer</strong></summary>

> Jeg har gjennomgått den reviderte vurderingen sammen med ChatGPT. Hovedretningen godkjennes.
>
> Vi legger den verifiserte arbeidsflyten i installert BMAD 6.12.0 til grunn, samtidig som vi bevarer metodiske prinsipper fra pensum.
>
> Følgende presiseringer gjelder:
>
> - Behold bmad-build og bmad-code-review for hver story, i separate sesjoner.
> - Behold BMADs etablerte statusmodell og kvalitetsporter.
> - Ikke opprett en separat project-context.md når gjeldende BMAD-versjon benytter en styrt kontekstblokk i AGENTS.md.
> - Skill mellom vesentlige endringer som krever gruppevedtak og mindre presiseringer innenfor vedtatte rammer som kan godkjennes av story-eier eller fagansvarlig.
> - Behold TDD-prinsippet fra pensum. Vurder den enkleste dokumenterte mekanismen for å sikre at implementeringsagenten følger dette. Ikke modifiser BMADs originale workflows.
> - Kontrollstatusene FORTSETT, REVIEW og BESLUTNING skal støtte samarbeidet med ChatGPT, ikke erstatte BMADs statusmodell.
> - Ikke endre installer-genererte YAML-filer.
> - Ikke fjern technology.md.
>
> Du kan nå gjennomføre følgende avgrensede tekniske korrigeringer på planning/lars-quality-review:
>
> 1. Erstatt Markdown-lenken til AGENTS.md i CLAUDE.md med den dokumenterte @AGENTS.md-importen. Behold øvrige eksisterende instrukser.
> 2. Korriger mine lokale BMAD-brukerinnstillinger gjennom den dokumenterte, gitignorerte konfigurasjonsmekanismen. Verifiser hvilke innstillinger som faktisk blir brukt.
>
> Felles arbeidsregler, felles BMAD-konfigurasjon, endringer i KI-loggmalen, branch protection, TDD-tilpasninger og planning baseline avventer gruppevedtak.
>
> Presenter et kort og konkret forslag til gruppevedtak G1–G5 som inkluderer presiseringene ovenfor. Dette skal kunne legges frem direkte for gruppen.
>
> Ikke gjennomfør ytterligere analyser av arbeidsmetodikken, start nye workflows eller push endringer.
>
> Rapporter hvilke filer som er endret, hva som er verifisert, gjeldende Git-status og eventuelle gjenstående beslutninger.
>
> Deretter avslutter vi denne oppgaven og går videre til konsistens- og kvalitetsanalysen i en ny context.

</details>

<details>
<summary><strong>Prompt 7 – Avslutning av økten</strong></summary>

> De gjennomførte tekniske korrigeringene godkjennes.
>
> Avslutt arbeidsøkten i samsvar med gjeldende instrukser for sesjonslogg og eventuell KI-logg. Vis eventuelt loggutkast til godkjenning før lagring.
>
> Commit den godkjente endringen i CLAUDE.md og relevante godkjente logger på planning/lars-quality-review. Sørg for at den lokale config.user.toml ikke inkluderes.
>
> Kontroller og rapporter avsluttende Git-status. Ikke push, merge eller gjennomfør ytterligere endringer.
>
> Gruppevedtak G1–G5 avventer behandling i gruppen. Vi går deretter videre til konsistens- og kvalitetsanalysen i en ny context.

</details>

## Hva KI leverte

- **Oppstartskontroll:** PR #2 og #3 bekreftet merget uten kommentarer,
  konflikter eller uløste tråder, men også uten formell review. PR #1 er åpen og
  utdatert. Lokal `main` ble oppdatert med fast-forward til `3904ad9`.
  Miljøet oppfyller arkitekturkravet (Node v24.19.0). BMAD 6.12.0 er installert.
- **Artefaktoversikt:** Skille mellom gjeldende, utdaterte og manglende
  dokumenter, med anbefalt opplasting til ChatGPT. Funn: epics.md bygger på
  UX-utkastet fra 13.11, mens UX ble endelig 22.11, og faglærers
  PRD-tilbakemelding fra 12.11 er ikke synlig fulgt opp.
- **Orientering:** Branchen `planning/lars-quality-review` ble opprettet.
  Oppsummering av status, vedtatte rammer og avvik (blant annet ordlyd som er
  godkjent i UX, men står som `[FORELØPIG]` i epics, og ulik angivelse av hvem
  som eier testplanen).
- **Vurdering av arbeidsmetodikk:** Første versjon med tolv tiltak. Etter
  kontroll i ChatGPT en revidert versjon verifisert mot de installerte
  workflow-definisjonene, og forslag til gruppevedtak G1–G5.
- **Endrede filer:** `CLAUDE.md` (`@AGENTS.md`-import). Lokal, gitignored
  `_bmad/custom/config.user.toml` med `user_name` og `communication_language`
  (ikke i Git).

## Hva vi endret og hvorfor

ChatGPT kontrollerte den første vurderingen mot pensum (Pettersen og Rekdal,
2026) og ba om at anbefalingene skulle verifiseres mot den installerte
BMAD-versjonen i stedet for å forenkle metodikken. Under skilles det mellom
hva som er gjennomført, hvilke av Claude Codes anbefalinger som ble rettet
eller trukket tilbake, og hva som fortsatt venter på gruppevedtak.

### Gjennomført i økten (godkjent av Lars Tellef Risøy)

- `CLAUDE.md`: Markdown-lenken til AGENTS.md er erstattet med `@AGENTS.md`.
  Øvrige instrukser er uendret (commit `1d7f85c`).
- Lokal, gitignored `_bmad/custom/config.user.toml` med `user_name` og
  `communication_language`. Den gjelder bare Lars' maskin og er ikke i Git.
- Lokal `main` oppdatert med fast-forward til `3904ad9`, og branchen
  `planning/lars-quality-review` opprettet.

### Claude Codes anbefalinger som ble rettet eller trukket tilbake etter kontrollen

- **project-context.md:** Claude anbefalte en egen fil. Verifisering viste at
  BMAD 6.12.0 i stedet bruker en styrt blokk i AGENTS.md (`bmad-project-context`).
  Anbefalingen ble rettet.
- **Code review:** Claude foreslo å bruke `bmad-code-review` bare på stories med
  høy risiko. Verifisering viste at bare `bmad-code-review` lar mennesket
  akseptere review-resultatet og setter storyen til `done`. Forslaget ble trukket
  tilbake. `bmad-build` og `bmad-code-review` beholdes for hver story, i separate
  økter.
- **KI-logg per story og egne statusoverganger:** Trukket tilbake. Loggføringen
  følger arbeidsøktene, og BMADs statusmodell beholdes.
- **technology.md:** Claude omtalte først filen som feilplassert. Git-historikken
  viste at den er lagt til av faglærer. Den beholdes uendret og behandles som et
  eksempel.

### Anbefalinger som venter på gruppevedtak (ikke gjennomført)

- **G1 – Felles arbeidsregler i AGENTS.md:** beslutningsnivåer, story-syklus,
  supplement til definisjonen av ferdig, Git-regler, håndtering av avvik, sted
  for åpne gruppebeslutninger, KI-logg-regelen og at kontrollstatusene bare
  brukes i samarbeidet med ChatGPT. Omfatter også den valgfrie seksjonen
  «Kontroll og avvik» i KI-logg-malen.
- **G2 – Felles BMAD-språk:** `document_output_language` i
  `_bmad/custom/config.toml`. Installer-genererte YAML-filer endres ikke.
- **G3 – Beskyttelse av main:** PR, godkjenning fra et annet gruppemedlem og
  grønn CI. GitHub-innstillingene er ikke endret.
- **G4 – TDD:** `bmad-build` håndhever ikke test-først. Anbefalt mekanisme er en
  `persistent_facts`-regel i `_bmad/custom/bmad-build.toml`, uten endring av
  BMADs originale workflows. Ikke gjennomført.
- **G5 – Planning baseline:** tag `planning-baseline-v1` etter kvalitetsanalyse,
  godkjente korrigeringer og readiness-port. Ingen tag er opprettet.

## Testing

Ingen kode er endret, og `npm test` finnes ikke ennå.

**Verifisert i økten:**

- `gh pr list` og `gh pr view` (PR-status, reviews, kommentarer og uløste
  review-tråder), og `git merge-base --is-ancestor` for merge-commitene.
- `git rev-list --left-right --count main...origin/main` gav `0 0` etter oppdateringen.
- `uv run _bmad/scripts/resolve_config.py`: effektive verdier er
  `user_name: Lars Tellef Risøy`, `communication_language: Norwegian (bokmål)`
  og `document_output_language: English`.
- Prøve-rendering av `bmad-build` i en kopi i scratchpad: uten
  `config.user.toml` gav den `HALT: missing config value communication_language`.
  Med fila ble den rendret med «Speak in `Norwegian (bokmål)`».
- `git check-ignore` bekreftet at `config.user.toml` er ignorert.
- Claude Code-dokumentasjonen bekrefter at `@path` er importmekanismen, og at
  AGENTS.md ellers bare leses når CLAUDE.md ikke finnes.

**Gjenstående verifikasjon:**

- At AGENTS.md faktisk lastes via importen i en ny økt er ikke testet. Det
  kontrolleres med `/context all` (AGENTS.md skal stå under «Memory files»).
