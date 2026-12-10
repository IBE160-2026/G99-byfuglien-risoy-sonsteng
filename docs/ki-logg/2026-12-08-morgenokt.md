# 2026-12-08 — Morgenøkt: Epic 4, PR-stabel og beslutningsgrunnlag

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5), hovedtråd med underagenter til reviewene
- **Kontrollert av:** Lars Tellef Risøy (2026-12-08)

## Oppgave

Klargjøre #37 og dataeierleveransene, frigjøre blokkerte PR-er og gjennomføre Lars' beslutninger av 08.12.

## Prompt (ordrett)

Prompt 1:

> # Morgenøkt 08.12.2026 – Sambandet v1
>
> ## Oppdrag
>
> Viderefør nattøkten med mål om å ferdigstille Epic 4, frigjøre blokkerte PR-er og bringe Sambandet v1 så nær innleveringsklar tilstand som mulig.
>
> Jeg er på jobb og kan bare følge opp periodevis. Arbeid derfor semi-autonomt innenfor eksisterende fullmakter.
>
> ## Kontekst
>
> Les `C:\IBE160 - Programmering med KI\nattarbeid-2026-12-07\10-sluttrapport.md` og hent fersk Git/GitHub-status.
>
> Elias rapporterer:
> - #16, #32, #34, #35, #39, #40 og #41 er merget med grønn CI.
> - #37 er synkronisert med 847/847 grønne tester og kontrollerte KI-logger i 45155ec.
> - #22 er godkjent, og regresjonsfunnet på #21 er rettet.
> - #13 og #38 har nye merge-konflikter.
>
> Verifiser faktisk status. Gjenbruk nattens arbeid, beslutninger, reviews og testbevis. Hent øvrig kontekst ved behov.
>
> ## Prioriteringer
>
> ### P1 – Ferdigstill Epic 4
>
> Gjennomfør delta-review av #37, særlig nye commits, KI-loggene i 45155ec og samsvar med frysebeslutningen for system.v2.md.
>
> Klargjør beslutningsgrunnlaget for min godkjenning tidlig. Etter godkjenning og merge dokumenteres frysing på main, inkludert hash og kommentar på #35.
>
> Kontroller at vedtakene i #39 og #40 er korrekt integrert.
>
> ### P2 – Dataeier-leveranser
>
> Gjenbruk nattens kontroll av TEKNISK-03 og eval-fasit v0.3 med 91 aktiviteter. Klargjør innhold, filhash, teksthash og nødvendige beslutninger for min godkjenning.
>
> Forbered publisering av fasiten gjennom ordinær PR-prosess etter min godkjenning og bekreftet frysing av system.v2.md på main. Klargjør deretter grunnlaget for Elias' live eval.
>
> Ikke endre fasitens faglige innhold eller gjennomfør betalte modellkjøringer.
>
> ### P3 – Integrasjon og PR-er
>
> Løs konfliktene på #13 og #38. Synkroniser øvrige egne PR-er mot oppdatert main etter faktiske avhengigheter.
>
> Prioriter #13, #14, #17, #22, #23, #21, #24 og #25–#29. Følg også opp #19, #30, #31 og #36.
>
> Rett åpne tekniske reviewfunn, gjennomfør nødvendig verifikasjon og kontroller at tidligere godkjenninger fortsatt er gyldige.
>
> Klargjør og gjennomfør tilgjengelige merges innenfor eksisterende fullmakter og kvalitetsporter. Prioriter PR-er som frigjør flest avhengigheter.
>
> ### P4 – UX og BMAD
>
> De godkjente endringene for stabil månedsnavigasjon ved 1366 px og sticky meldingsstripe er implementert og gjennomgått av fire reviewlag. Gjenbruk dette arbeidet.
>
> Klargjør gjenstående BMAD-checkpoints og beslutninger om:
> - Fokus ved museklikk på «Lukk» i meldingsstripen.
> - Kategorikoder i tilgjengelige navn.
> - Tegnforklaringens plassering.
> - em-baserte navigasjonsbredder.
> - Manglende fokusring etter sletting.
> - D1 og øvrige avklaringer hos Sebastian.
>
> Gjennomfør godkjente rettelser og klargjør målrettet etterkontroll. Ikke gjenta full review uten konkret behov.
>
> ### P5 – Testing og ferdigstilling
>
> Gjennomfør tilgjengelig automatisert verifikasjon og klargjør resterende kontroller i samsvar med testplanen:
>
> - NFR-6: 300 aktiviteter, 10 kalibreringsmålinger og 30 formelle navigasjonsmålinger i Edge og Chrome.
> - Story 4.4: live KI-evaluering mot godkjent fasit.
> - C-5 og øvrige systemtester.
>
> Hold disse kontrollene adskilt. Automatiserte forhåndstester erstatter ikke nødvendige menneskelige kontroller.
>
> Kontroller Sebastians fremdrift på 3.3b–3.8, og identifiser gjenværende blokkeringer for kjerneflyt og innlevering. Samordne arbeidet uten å overta andres implementasjonsansvar.
>
> ### P6 – KI-logger og prosess
>
> Klargjør eksisterende KI-loggutkast samlet for min kontroll. Ikke generer dem på nytt uten behov.
>
> Dokumenter faktisk arbeid, beslutninger, testresultater, BMAD-checkpoints og prosessavvik. Kontroller at menneskelige testresultater bygger på mine faktiske tilbakemeldinger.
>
> ## Arbeidsregler
>
> Følg CLAUDE.md, AGENTS.md, BMAD, godkjente prosjektartefakter og eksisterende fullmakter.
>
> - Ingen nye formelle godkjenninger på mine vegne, merge uten nødvendige godkjenninger og kvalitetsporter, direkte push til main, destruktive Git-operasjoner eller endring av andres brancher.
> - Ingen betalte modellkjøringer, uautoriserte kravendringer eller godkjenning av KI-logger på mine vegne.
> - Bruk fersk context der BMAD krever det. Respekter obligatoriske menneskelige stoppunkter.
> - Bevar lokale commits, worktrees og testbevis.
> - Arbeid kvoteøkonomisk. Kontroller faktiske exit-koder, unngå dobbeltarbeid og kontroller tilgjengelig RAM før tunge prosesser. Kjør normalt én tung testprosess om gangen.
>
> ## Selvstendig fremdrift og leveranse
>
> Arbeidsrekkefølgen er prioritert, ikke rigid. Ved blokkering eller manglende menneskelig godkjenning: Parker oppgaven og fortsett med neste tilgjengelige oppgave.
>
> Før en nummerert beslutningsliste med:
> - Problemstilling og relevant beslutningsgrunnlag.
> - Anbefaling og konsekvens.
> - Berørte PR-er, stories og head-SHA ved godkjenning.
> - Hvilket videre arbeid beslutningen frigjør.
>
> Presenter #37 og dataeierbeslutningene tidlig. Gjør det mulig for meg å behandle flere beslutninger samlet.
>
> Oppdater fremdriftsloggen fortløpende med gjennomført arbeid, testbevis, PR-status, blokkeringer og neste oppgaver. Samle manuelle kontroller i én effektiv kontrollpakke.
>
> Dersom prioriteringene er gjennomført, identifiser selv annet relevant ferdigstillingsarbeid innenfor vedtatt scope. Ikke utvid prosjektet eller utfør arbeid uten konkret verdi.
>
> Avslutt først når det ikke gjenstår produktivt, godkjent arbeid, eller ressursbegrensninger nødvendiggjør kontrollert stopp. Sikre da en oppdatert overlevering og prioritert beslutningsliste.
>
> Suksess måles i fjernede blokkeringer, kvalitetssikret og integrert kode, oppfylte krav og minst mulig gjenstående menneskelig arbeid.
>
> Start direkte med P1 og gå videre med tilgjengelig arbeid mens du avventer mine beslutninger.

Prompt 2:

> Jeg beslutter følgende:
>
> 1. #37: Klargjør for godkjenning. Avvent min dataeierkontroll av TEKNISK-03. Avklar også om merge med gjenstående akseptansekriterier og prosessavvik er forenlig med prosjektreglene. Story 4.3 skal ikke erklæres ferdig.
>
> 2. TEKNISK-03: Vis meg dokumentets plassering og fullstendige tekstinnhold for kontroll.
>
> 3. Jeg godkjenner normalisering fra CRLF til LF ved publisering av eval-fasit v0.3, forutsatt at det faglige innholdet er identisk. Dokumenter opprinnelige og nye filhasher, kontroller dokumentenes teksthasher og verifiser fasiten på nytt. Dette er godkjenning av metoden, ikke en ny faglig godkjenning av fasiten.
>
> 4. Ja. Avklar skåringen av utledede datoer, D24 og C15 med Elias før live eval.
>
> 5. Jeg foretrekker alternativ 3: Behold rulleposisjonen ved museklikk på «Lukk», uten å flytte fokus til en knapp utenfor synsfeltet. Bevar korrekt tastaturnavigasjon. Avvent Sebastians godkjenning av fokusendringen.
>
> 6. Jeg støtter at synlige kategorikoder inkluderes i tilgjengelige navn. Avvent Sebastians godkjenning.
>
> 7. Jeg godtar tegnforklaringens plassering under teksten ved skjermbredder under 1580 px, forutsatt bevart lesbarhet. Dokumenter nødvendig UX-avklaring.
>
> 8. Jeg godtar em-baserte navigasjonsbredder, forutsatt bestått etterkontroll.
>
> 9. Jeg godkjenner rettelse slik at skjermleseren får tilsvarende advarsel ved klientfeil som ved serverfeil. Bevar korrekt feilbudskap og fokuslogikk. Gjennomfør nødvendig testing og review.
>
> 10. Behold fokusringavviket åpent frem til min manuelle kontroll.
>
> 11. Presenter oppdaterte meldinger til Elias og Sebastian, inkludert behovet for formell GitHub Approve på #22 og eventuell godkjenning av #21.
>
> Avklar prosessavviket knyttet til Story 4.3 og gjenstående BMAD-checkpoints. Ikke konstruer historiske workflow-steg eller godkjenninger.
>
> Fortsett semi-autonomt med alle tilgjengelige og godkjente oppgaver. Ikke stopp mens du venter på min dataeierkontroll eller Sebastians avklaringer.
>
> Klargjør eksisterende KI-loggutkast for samlet kontroll og prioriter arbeid som frigjør flest avhengigheter. Behold øvrige fullmakter og arbeidsregler.

Prompt 3:

> Jeg beslutter følgende:
> - Gjennomfør full bmad-code-review av Story 4.3 i fersk context før jeg godkjenner merge av #37. Sikkerhetskritisk funksjonalitet skal kvalitetssikres før integrasjon. Dokumenter tidligere prosessavvik uten å konstruere historiske workflow-steg.
> - Gjennomfør uavhengig review av D1-rettelsen på #17. Rett eventuelle funn innenfor eksisterende mandat.
> - Klargjør #37 for min godkjenning etter review og dataeierkontroll av TEKNISK-03. Skill mellom godkjenning for merge og ferdigstilling av storyen. Presenter eventuelt nødvendig, avgrenset unntak fra merge-fullmakten dersom DoD ikke er komplett.
> - Behold eval-fasit v0.3 klar for publisering. Avvent min endelige faglige godkjenning, bekreftet frysing av system.v2.md på main og avklaringene med Elias.
> - Klargjør de fem KI-loggutkastene og parallellsporloggen for samlet kontroll.
> - Gjenbruk tidligere testbevis og gjennomfør øvrig tilgjengelig ferdigstillingsarbeid.
> Jeg sender meldingene til Elias og Sebastian selv. Ikke publiser dem som PR-kommentarer.
> C:\IBE160 - Programmering med KI\nattarbeid-2026-12-07\TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx  godkjent
> Fortsett semi-autonomt mens du avventer mine beslutninger. Oppdater beslutningslisten og fremdriftsloggen. Unngå ny omfattende kartlegging og gjentakelse av allerede gjennomført arbeid.

Prompt 4:

> Jeg bekrefter omfanget og oppstart av de fire reviewlagene for bmad-code-review av Story 4.3 ved head 45155ec.
>
> Jeg beslutter samtidig følgende UX-endringer:
>
> 1. Museklikk på «Lukk» i meldingsstripen skal bevare rulleposisjonen uten å flytte fokus til en knapp utenfor synsfeltet. Tastaturbetjening og tilgjengelighet skal ivaretas.
>
> 2. Synlige kategorikoder skal inkluderes i tilgjengelige navn for skjermlesere, slik at synlig tekst og tilgjengelige navn samsvarer.
>
> 3. Tegnforklaringen kan plasseres under teksten ved skjermbredder under 1580 px, forutsatt bevart lesbarhet og uten overlapp.
>
> Gjennomfør nødvendige spesifikasjonsoppdateringer, BMAD-workflows, implementasjon, TDD, regresjonstesting og uavhengig review.
>
> Dokumenter beslutningene som mine. Jeg informerer Sebastian og Elias i etterkant. Dersom prosjektreglene krever formell gruppegodkjenning, skal dette fortsatt fremgå som et åpent punkt.
>
> Fremover skal du ikke avvente Sebastian eller Elias for ordinære prosjekt- og UX-beslutninger jeg uttrykkelig har godkjent, med mindre dette er et obligatorisk krav.
>
> Behold kravene til uavhengig PR-godkjenning og øvrige kvalitetsporter.
>
> Fortsett semi-autonomt med tilgjengelig arbeid, inkludert ferdigstilling av KI-loggutkastene og klargjøring av eval-fasiten. Presenter gjenstående beslutninger samlet.

I tillegg skrev Lars meldingen «C:\IBE160 - Programmering med KI
attarbeid-2026-12-07». Underveis kom ellers automatiske påminnelser fra verktøyet om å si hva KI gjorde.

Prompt 5:

> Jeg beslutter følgende:
>
> **A – Reviewfunn i Story 4.3**
>
> Jeg ønsker differensiert behandling av funnene:
>
> - Testen av uendret plan må verifisere en eksisterende planfil med faktisk innhold, ikke sammenligne to manglende filer.
> - Avklar om HTML- og kode-API-testen har et reelt verifikasjonshull. Rett testen eller presiser dokumentasjonen etter hva kravene tilsier.
> - De to mindre README-funnene kan håndteres i en oppfølgings-PR.
> - Undersøk det middels funnet om minneforbruk ved DOCX-behandling. Kontroller eksisterende størrelsesgrenser, risiko ved dekomprimering og om funnet bør blokkere merge. Unngå ressurskrevende reproduksjon på maskinen nå.
>
> Ikke endre Elias' branch. Klargjør nødvendige rettelser og anbefalt håndtering.
>
> **B – Merge av #37**
>
> Jeg er positiv til det avgrensede merge-unntaket, men avventer endelig godkjenning til ovennevnte test- og robusthetsfunn er avklart.
>
> Story 4.3 skal fortsatt ikke settes til done. Bevar den fryste instruksjonen uendret.
>
> **C – UX-endringer**
>
> Jeg godkjenner følgende innhold i endringsforslaget:
>
> 1. Museklikk på «Lukk» bevarer rulleposisjonen uten å flytte fokus til en knapp utenfor synsfeltet. Tastaturbetjening og tilgjengelighet ivaretas.
> 2. Synlige kategorikoder inkluderes i tilgjengelige navn.
> 3. Tegnforklaringen kan plasseres under teksten ved skjermbredder under 1580 px, forutsatt bevart lesbarhet.
>
> Gjennomfør korrekt BMAD-prosess. Dokumenter beslutningene som mine, og behold eventuell obligatorisk formell gruppegodkjenning som åpen.
>
> **D – KI-logger**
>
> Behold utkastene klare for min senere kontroll.
>
> **Context og videreføring**
>
> Kontekstforbruket er nå 84 %. Sikre derfor alle reviewresultater, workflow-checkpoints, beslutninger, lokale commits og gjenstående oppgaver i en konsentrert overlevering.
>
> Ikke start nye omfattende arbeidsoppgaver i denne contexten.
>
> Klargjør ett kort oppstartsprompt for ny context som viderefører arbeidet semi-autonomt innenfor eksisterende fullmakter.

Melding sendt mens KI arbeidet (etter prompt 5):

> Ikke slett eksisterende patchfiler. Gjennomfør rettelsen, typecheck, testing og lokal commit med separate kommandoer. Generer nye patchfiler i en egen mappe med absolutt sti. Bevar tidligere artefakter og testbevis. Fortsett deretter som planlagt.

Prompt 6:

> Jeg godkjenner merge av #37 ved 45155ec selv om Story 4.3 ikke oppfyller alle ferdig-kriteriene.
>
> Jeg aksepterer at gjenstående akseptansekriterier, rendringstesten og reviewfunnene følges opp separat, samt at manglende bmad-build dokumenteres som prosessavvik.
>
> Unntaket gjelder utelukkende denne mergen. Story 4.3 skal ikke settes til done.
>
> Minneproblemet ved utpakking av DOCX skal registreres som en konkret oppfølgingsoppgave med ansvar, akseptansekriterier og verifikasjonskrav før innlevering.
>
> Gjennomfør merge etter verifisering av min GitHub-godkjenning og grønn CI. Dokumenter frysing av system.v2.md, kommenter på #35 og opprett oppfølgings-PR for de lokale reviewrettelsene.
>
> Oppdater overleveringen med faktisk resultat før vi går over i ny context.

## Hva KI leverte

- Delta-gjennomgang av #37 (ikke godkjent eller merget) og visning av TEKNISK-03.
- Konflikter løst i #13 og #38; `main` flettet gjennom stabelen; `integrasjon/base-3-3b` oppdatert (`7f4397f`).
- #17: klientfeil etter ukjent lagringsutfall gjentar advarselen i feltets `aria-describedby` (`68c632e`), flyttet til det delte skjemaet i 2.5 (`e98c2df`).
- Lars' avklaring om tegnforklaringen ført i spec-1-4 (`6951c94`).
- Fasit v0.3 kontrollert med LF-linjeskift (ikke publisert); publiseringsskript, beslutningsliste og kontrollpakke utenfor repoet.

## Hva vi endret og hvorfor

Lars besluttet (prompt 2–6): museklikk på «Lukk» bevarer rulleposisjonen uten å flytte fokus; kategorikoder i tilgjengelige navn; tegnforklaringen under teksten under 1580 px; `em`-breddene forutsatt bestått etterkontroll; D1-rettelsen; full `bmad-code-review` av 4.3 med differensiert behandling av funnene; TEKNISK-03 godkjent; LF-normalisering av fasiten godkjent som metode; avgrenset merge-unntak for #37. KIs leveranser ble ikke endret manuelt.

## Senere i økten

- Lars godkjente TEKNISK-03 (skrevet direkte i chatten).
- `bmad-code-review` av Story 4.3 med fire underagenter: 4 patch, 2 utsatt, resten avvist. Ikke merget.
- Uavhengige underagent-reviewer av D1-rettelsen og av UX-endringene; småfunn rettet.
- UX-beslutninger implementert i #25, #26 og #29; endringsforslag (correct course) venter på godkjenning.
- Siste verifikasjon: fellesbasen `d4852cd`, typecheck, 2211/2211 og build.

Etter prompt 5: overlevering skrevet, godkjente UX-tekster i PR #42, testen av uendret plan og HTML-/kode-API-testen rettet lokalt på `fix/4-3-reviewfunn` (852/852). Etter prompt 6: #37 ikke merget fordi GitHub-godkjenning manglet; .docx-oppgaven registrert som punkt 14 i «Åpne punkter» (lokal commit `9ea4e4a`) og overleveringen oppdatert.

## Testing

- #17: tre tester røde før rettelsen; deretter typecheck, 1392/1392 og build grønne.
- Toppen av stabelen: 2147/2147. Fellesbasen `7f4397f`: typecheck, 2210/2210 og build grønne.
- Fasit: `--sjekk-fasit` med LF-kopier, «4 fasitfiler er i orden»; JSON identisk med originalene.
- **Ikke testet:** ingen manuell kontroll, ingen skjermleser, ingen nettleser, ingen kjøring mot språkmodell.

## Kontroll og avvik

- KIs konfliktløsning skrev `$new` i stedet for `last_updated` i `sprint-status.yaml` på #27–#29; oppdaget og rettet samme økt (`247f152`).
- Rettelsen i #17 er ikke uavhengig gjennomgått. *(Gjaldt etter implementeringen (`68c632e`), før prompt 3. Deretter ble den gjennomgått av en uavhengig KI-underagent, og småfunn rettet (`4afc76e`).)*

## Oppfølging 2026-12-08 (skrevet senere samme dag)

- #37 ble merget (`fe98a1a`) gjennom unntaket Lars uttrykkelig godkjente, etter at GitHub-godkjenningen var registrert. Story 4.3 er ikke `done` (`in-progress`).
- Merget til `main`: #13, #14, #17, #24, #38, #43, #44 og hele 2.1–2.6-stabelen (#21, #25–#29, sist `acc188b`), med grønn CI mellom hver.
- UX-forslaget i #42 er godkjent av Lars (innhold) og Elias (Approve), men ikke merget.
- K1–K6 bestått.
- Fasit v0.3: LF-metoden er godkjent og fasiten teknisk verifisert; den faglige sluttgodkjenningen er betinget, og fasiten er ikke publisert.

