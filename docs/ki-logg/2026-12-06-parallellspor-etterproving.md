# 2026-12-06 — Parallelt arbeidsspor: etterprøving, PR-klargjøring og review (fortsatt 07.12)

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code. Claude Opus 5.5 (effort high) og, i senere deler av økten, Claude Sonnet 5.5; underagenter til reviewene
- **Kontrollert av:** Lars Tellef Risøy, 2026-12-09 (godkjent med presiseringer; KI-kvalitetskontroll 2026-12-08, se nederst)

## Oppgave

Forberede etterprøving før leveringen (ca. 15.12.2026), i et selvstendig arbeidsspor parallelt med implementeringen og utenfor repoet. Mandatet hadde seks pakker:
- **A:** foreløpig verifikasjonsmatrise for SM-2 og kravsporbarhet;
- **B:** forberedelse av Story 3.10;
- **C:** testpakker for C-5 og SM-1;
- **D:** materiell for SM-4 (sammenligning med Excel);
- **E:** oversikt over KI-logger og prosessdokumentasjon;
- **F:** forslag til README.

Økten varte fra 20.44 til 21.25 (parallellsporet). Nattmandatet ble sendt 21.50, og arbeidet startet ca. 23.10, etter at bruksgrensen var nullstilt (tillegg 1). Den samme Claude Code-økten fortsatte 07.12 med et dagmandat (tillegg 2).

## Prompt (ordrett)

Én prompt, limt inn kl. 20.44. Ellers ble bare de lokale kommandoene `/effort` og `/model` brukt, og de er ikke prompter. Prompten er gjengitt uten kutt.

> # Parallelt arbeidsspor – etterprøving, kravsporbarhet og prosessdokumentasjon
>
> ## 1. Oppdrag og hensikt
>
> Vi befinner oss i BMAD fase 4 – Implementation i prosjektet Sambandet v1, IBE160.
>
> Jeg ønsker at du gjennomfører et omfattende, selvstendig arbeidsspor parallelt med den øvrige implementeringen.
>
> Hensikten er å redusere mengden arbeid som gjenstår før innleveringen, gjennom å forberede etterprøving, kravsporbarhet, testmateriell og prosessdokumentasjon.
>
> Jeg gir deg høy grad av autonomi innenfor dette mandatet.
>
> Du skal ikke stoppe etter hver deloppgave for å be om godkjenning. Gjennomfør alle oppgaver du har tilstrekkelig grunnlag og fullmakt til å gjennomføre.
>
> ## 2. Styringsgrunnlag
>
> Start med å lese gjeldende prosjektinstruksjoner, herunder CLAUDE.md og AGENTS.md.
>
> Undersøk deretter:
>
> - Product Brief.
> - PRD.
> - EXPERIENCE.md.
> - DESIGN.md.
> - ARCHITECTURE-SPINE.md.
> - epics.md.
> - sprint-plan.md.
> - sprint-status.yaml.
> - Nyeste testplan og tilhørende beslutningsgrunnlag.
> - Sprint change proposals.
> - Story-filer og acceptance criteria.
> - Eksisterende tester.
> - Git-historikk og PR-status der tilgjengelig.
> - KI-logger.
> - Sesjonslogger.
> - README og eksisterende etterprøvingsdokumentasjon.
>
> Kontroller hvilke dokumentversjoner som er gjeldende. Ikke anta at main inneholder alle godkjente planleggingsbeslutninger.
>
> Kartlegg gjeldende prosjektstatus før du begynner.
>
> ## 3. Isolasjon og parallelt arbeid
>
> Opprett arbeidsmappen:
>
> `C:\IBE160 - Programmering med KI\parallellspor-etterproving-2026-12-06\`
>
> Alt nytt arbeidsmateriale skal i denne runden lagres utenfor det ordinære Git-repositoryet.
>
> Andre Claude Code-økter og gruppemedlemmer arbeider parallelt.
>
> Du skal derfor ikke:
>
> - Bytte branch i det eksisterende arbeidsområdet.
> - Endre eksisterende kildekode.
> - Endre andre gruppemedlemmers branches.
> - Merge PR-er.
> - Committe eller pushe.
> - Endre sprintstatus.
> - Overskrive eksisterende dokumentasjon.
>
> Kontroller Git-status ved oppstart og avslutning.
>
> Du kan hente oppdatert informasjon med ikke-destruktive Git-operasjoner. Dersom du trenger å kjøre tester eller bygge applikasjonen, bruk et separat, isolert arbeidsområde med egen testdata og dokumentert commit.
>
> Ikke forstyrr andre pågående arbeidsøkter.
>
> ## 4. Arbeidspakke A – SM-2 og kravsporbarhet
>
> Dette er hovedprioriteten.
>
> Opprett en komplett foreløpig verifikasjonsmatrise for prosjektet.
>
> Kartlegg samtlige gjeldende:
>
> - Funksjonelle krav (FR).
> - Ikke-funksjonelle krav (NFR).
> - Constraints (C).
> - Success Metrics (SM).
> - Relevante arkitekturkrav og UX-krav.
>
> For hvert krav dokumenteres:
>
> - Krav-ID og kravbeskrivelse.
> - Kildedokument og referanse.
> - Tilhørende stories.
> - Relevante acceptance criteria.
> - Implementasjonsstatus.
> - Relevante kildekodefiler.
> - Relevante automatiske tester.
> - Nødvendige manuelle tester.
> - Eksisterende dokumentasjon av gjennomførte kontroller.
> - Resultat og evidens.
> - Eventuelle mangler.
> - Ansvarlig.
> - Gjenstående arbeid.
>
> Skill konsekvent mellom:
>
> 1. Kravet er planlagt.
> 2. Implementasjon finnes i en branch.
> 3. Automatiske tester finnes.
> 4. Tester er faktisk gjennomført og dokumentert.
> 5. Manuell verifikasjon er nødvendig.
> 6. Endelig verifikasjon er dokumentert.
> 7. Status er ukjent eller blokkert.
>
> En grønn CI, en eksisterende testfil eller en story merket ferdig er ikke alene tilstrekkelig bevis på at hele kravet er verifisert.
>
> Ikke merk krav som bestått uten faktisk grunnlag.
>
> Identifiser også krav som mangler tilstrekkelige tester eller dokumentasjon.
>
> Lever matrisen i Markdown og et maskinlesbart tabellformat som enkelt kan oppdateres.
>
> ## 5. Arbeidspakke B – Forberedelse av Story 3.10
>
> Undersøk eksisterende sjekklister og krav til manuell etterprøving.
>
> Klargjør et samlet forslag til testprosedyrer for relevante forhold, herunder:
>
> - Tastaturnavigasjon.
> - Synlig fokus.
> - Tilgjengelighet.
> - Kontrast.
> - Nettleserkompatibilitet.
> - Skjermstørrelser og skalering.
> - Storskjerm og projektor.
> - Årshjul og navigasjon.
> - Oppretting, redigering og sletting av aktiviteter.
> - Analyse- og godkjenningsflyt.
> - Feilhåndtering.
> - Lagring og persistens.
> - NFR-6, i henhold til gjeldende godkjente målemetode.
> - Øvrige relevante manuelle akseptansekriterier.
>
> For hver kontroll skal det fremgå:
>
> - Forutsetninger.
> - Teststeg.
> - Forventet resultat.
> - Tilhørende krav.
> - Hvordan resultatet skal dokumenteres.
>
> Undersøk hva som allerede er kontrollert i andre arbeidsøkter. Ikke gjennomfør dobbeltarbeid eller anta at manuelle tester er utført.
>
> Lever en sjekkliste som senere kan benyttes direkte under gjennomføringen.
>
> ## 6. Arbeidspakke C – C-5 og SM-1
>
> Forbered komplett gjennomføringsmateriell for ekstern testing.
>
> C-5 gjelder kjørbarhet fra ren klone uten gruppens nøkler. SM-1 gjelder gjennomføring av brukerreisene uten veiledning.
>
> Lag separate opplegg for disse to aktivitetene.
>
> Klargjør:
>
> - Testformål.
> - Forutsetninger.
> - Instruksjoner til testdeltakeren.
> - Oppgaver som skal gjennomføres.
> - Observatørinstruks.
> - Registreringsskjema.
> - Kriterier for vurdering.
> - Mal for dokumentasjon av feil og avvik.
> - Mal for sluttrapport.
>
> Følg gjeldende testplan og PRD.
>
> Ikke gi testdeltakeren instruksjoner som i praksis løser oppgaven dersom formålet er å undersøke om vedkommende kan gjennomføre den uten veiledning.
>
> Ingen eksterne tester skal registreres som gjennomført i denne runden.
>
> ## 7. Arbeidspakke D – SM-4, sammenligning med Excel
>
> Forbered materiell for sammenligning av Sambandet v1 med tradisjonell planlegging i Excel.
>
> Undersøk vedtatt testmetodikk.
>
> Lag forslag til:
>
> - Egnet testdokument.
> - Standardisert oppgavetekst.
> - Excel-mal.
> - Registrering av tidsbruk.
> - Registrering av feil.
> - Relevant faglig fasit eller referansegrunnlag.
> - Håndtering av læringseffekt.
> - Observatørskjema.
> - Resultatrapport.
>
> Den faglig godkjente eval-fasiten finnes i:
>
> `C:\IBE160 - Programmering med KI\nattarbeid-2026-12-05\eval-isolert\godkjent\v0.3\`
>
> Du kan lese denne som referanse ved forberedelsen av SM-4. Du skal ikke endre fasiten.
>
> Sørg for at Excel og applikasjonen sammenlignes på rettferdige og likeverdige vilkår.
>
> Ikke endre vedtatt metodikk. Der testplanen inneholder åpne beslutninger, lag anbefalinger og dokumenter dem for min senere godkjenning.
>
> Ikke gjennomfør en simulert brukertest eller konstruer testresultater.
>
> ## 8. Arbeidspakke E – KI-logger og prosessdokumentasjon
>
> Kartlegg eksisterende KI-logger, sesjonslogger og annen prosessdokumentasjon.
>
> Undersøk:
>
> - Hvilke stories som har relevant dokumentasjon.
> - Hvilke gjennomførte arbeidsøkter som er dokumentert.
> - Hvilke beslutninger som er sporbare.
> - Hvordan menneskelig kontroll er dokumentert.
> - Hvordan KI-assistert programmering og kvalitetssikring er dokumentert.
> - Hvilke dokumentasjonsmangler som gjenstår.
> - Om dokumentasjonen samsvarer med prosjektinstruksjonene.
>
> Opprett en dokumentasjonsoversikt med konkrete referanser.
>
> Du skal ikke konstruere retrospektive KI-logger for arbeid du ikke har grunnlag for å dokumentere.
>
> Der dokumentasjon mangler, oppgi hva som mangler, hvilke kilder som finnes, og hvem som må følge det opp.
>
> Identifiser eksempler som senere kan være relevante for refleksjonsrapporten, særlig:
>
> - Menneskelig styring av KI.
> - Kontrollert autonomi.
> - Kritisk vurdering av KI-generert kode.
> - Testdrevet utvikling.
> - Feil identifisert og korrigert underveis.
> - Samarbeid mellom flere KI-agenter og gruppemedlemmer.
> - Begrensninger ved KI.
> - Beslutninger og avveininger.
>
> Ikke skriv selve refleksjonsrapporten på mine vegne.
>
> ## 9. Arbeidspakke F – README og innleveringsberedskap
>
> Dersom de foregående arbeidspakkene er gjennomført, undersøk hvilke deler av README som allerede kan forberedes.
>
> Identifiser:
>
> - Manglende installasjonsinstruksjoner.
> - Avhengigheter og versjoner.
> - Kjøring av applikasjonen.
> - Demo-modus.
> - Testkommandoer.
> - Evalueringskommandoer.
> - Konfigurasjon og miljøvariabler.
> - Kjente begrensninger.
> - Informasjon som må oppdateres etter endelig modellvalg.
> - Relevante arkitektur- og dokumentasjonsreferanser.
>
> Lag forslag til manglende README-innhold basert på verifiserte forhold.
>
> Ikke fremstille uferdig funksjonalitet som ferdig.
>
> ## 10. Arbeidsform og autonomi
>
> Bruk kontrollert autonomi:
>
> FORTSETT:
> - Undersøkelser.
> - Filkartlegging.
> - Utarbeidelse av dokumentasjon.
> - Opprettelse av testmateriell.
> - Mekaniske kontroller.
> - Retting av egne feil i arbeidsmaterialet.
> - Ordinære valg av struktur og presentasjon.
>
> REVIEW:
> - Vesentlige funn.
> - Utkast til testmetoder.
> - Identifiserte dokumentasjonsmangler.
> - Anbefalinger om prioriteringer.
> - Forslag til endringer som senere kan integreres.
>
> BESLUTNING:
> - Endringer i vedtatte krav.
> - Endringer i faglig fasit.
> - Endringer i arkitektur eller scope.
> - Endringer i godkjent testmetodikk.
> - Endringer i repository.
> - Beslutninger som tilhører andre gruppemedlemmer.
>
> Hvis en deloppgave krever en beslutning fra meg, dokumenter den som et åpent punkt og fortsett med neste uavhengige oppgave.
>
> Ikke stopp hele arbeidsøkten fordi én oppgave er blokkert.
>
> Stopp umiddelbart dersom videre arbeid kan skade eksisterende filer, forstyrre andre arbeidsøkter eller overskride mandatet.
>
> ## 11. Leveransestruktur
>
> Organiser resultatene i arbeidsmappen:
>
> - 00-STATUS-OG-ARBEIDSPLAN.md
> - 01-SLUTTRAPPORT.md
> - 02-BESLUTNINGSPUNKTER.md
> - 03-KILDEOVERSIKT.md
> - SM-2/
> - Story-3.10/
> - C-5/
> - SM-1/
> - SM-4/
> - KI-logg-og-prosess/
> - README-forberedelser/
> - kontrollresultater/
>
> Bruk hensiktsmessige filnavn i undermappene.
>
> Dokumenter commit, branch og tidspunkt for relevante kilder, slik at materialet senere kan oppdateres når prosjektet utvikler seg.
>
> Opprett maskinlesbare oversikter der dette gjør senere oppdatering enklere.
>
> Før en løpende arbeidslogg utenfor repository, slik at arbeidet kan gjenopptas dersom økten avbrytes eller context må komprimeres.
>
> ## 12. Kvalitetssikring
>
> Før avslutning skal du kontrollere:
>
> - At alle arbeidspakkene er behandlet eller har en dokumentert blokkering.
> - At kravsporbarheten er komplett mot det gjeldende kravgrunnlaget.
> - At filreferanser er korrekte.
> - At testresultater ikke er konstruert.
> - At godkjente beslutninger er respektert.
> - At leveransene kan tas i bruk i senere prosjektarbeid.
> - At eksisterende repository og andre arbeidsområder ikke er endret.
>
> Dokumenter egne feil, usikkerheter og selvstendige valg.
>
> Dokumenter faktisk KI-bistand i samsvar med prosjektets regler. Klargjør eventuelle loggforslag for min godkjenning. Ikke commit logg eller dokumentasjon i denne økten.
>
> ## 13. Sluttrapport og stoppunkt
>
> Arbeid selvstendig gjennom alle arbeidspakkene.
>
> Avslutt med én konsolidert rapport som inneholder:
>
> 1. Gjennomført arbeid.
> 2. Opprettede leveranser med fullstendige filbaner.
> 3. Faktiske kontrollresultater.
> 4. Vesentlige funn.
> 5. Manglende opplysninger.
> 6. Uavklarte beslutninger.
> 7. Anbefalt prioritering av videre arbeid.
> 8. Forslag til hva som bør integreres i repository.
> 9. Bekreftelse på at mandatets avgrensninger er overholdt.
>
> Jeg ønsker høy faglig kvalitet, men ikke unødvendig kompleksitet eller dokumentasjon for dokumentasjonens egen skyld.
>
> Start arbeidet nå og fortsett gjennom hele mandatet uten å be om godkjenning for ordinære arbeidssteg.

## Hva KI leverte

Alt ligger utenfor repoet i `C:\IBE160 - Programmering med KI\parallellspor-etterproving-2026-12-06\`, med `00-STATUS-OG-ARBEIDSPLAN.md` som inngang. Mappestrukturen følger mandatet §11.

- **SM-2 (hovedprioritet):**
  - Foreløpig verifikasjonsmatrise med 116 rader: FR-1–30, C-1–8, NFR-1–10, SM-1–4, AR-1–23 (med AD-1–18) og UX-DR1–41.
  - Formater: CSV som kildedata, generert MD og JSON, og et kontrollskript som avviser manglende eller dupliserte ID-er.
  - Hvert krav har sju nivåer, fra planlagt til endelig verifisert. Ingen krav er markert som endelig verifisert.
  - Koblingen krav → story er hentet mekanisk fra `epics.md`.
  - I tillegg: mangelliste og en oversikt over manuelle kontroll-ID-er (A–H, R1–R18, B25, 3.10).
- **Story 3.10:**
  - Tilleggssjekkliste med 28 punkter (T-CRUD, T-ANA, T-PERS, T-FEIL) for det sjekklisten i PR #31 ikke dekker: data i planfila, analyse per testdokument, persistens og meldinger.
  - Konsolidert oversikt over alle manuelle kontrollområder.
- **C-5 og SM-1:**
  - Testpakker med formål, forutsetninger, deltakerark uten løsningshint, observatørinstruks, vurderingskriterier, avviksmal og sluttrapportmal.
  - SM-1 har i tillegg en fiktiv startplan på 9 aktiviteter og en observatørfasit hentet fra demo-svaret til TEST-02.
- **SM-4:**
  - Opplegg innenfor vedtatt metode, med åpne valg som beslutningspunkter.
  - Excel-mal (.xlsx), oppgavetekst, skjemaer for tid og feil, observatørskjema og rapportmal.
  - Skåringsverktøy som foreslår matching mot fasit v0.3 og bare leser fasiten.
- **Prosess og README:**
  - Oversikt over 47 KI-logger med kontrollstatus, utkast utenfor repoet, hull med eier, og henvisninger til hendelser som kan brukes i refleksjonen (selve refleksjonen er ikke skrevet).
  - README-forslag som delta mot utkastet i PR #30.
- **Styring:**
  - 20 beslutningspunkter (BP-01–BP-20).
  - Kildeoversikt med commit og hash.
  - Mekaniske kontrollresultater og løpende arbeidslogg.

## Hva vi endret og hvorfor

Lars har ennå ikke gått gjennom leveransene i detalj. Avsnittet skiller derfor mellom det Lars har bestemt, og det KI rettet etter egenkontroll. Ingen av punktene endrer vedtatte krav, arkitektur, eval-fasit eller testmetodikk.

**Lars' beslutninger underveis**
- **Arbeidet holdes utenfor repoet** (prompt 1). Derfor ligger matrisen og sjekklistene utenfor repoet, og integreringen venter på BP-06, BP-08 og BP-19.
- **Ingen formell review på Lars' vegne** (prompt 2). Reviewene av #16, #32 og #34 er derfor levert som ferdige tekster, og Lars poster dem selv.
- **Ready for review for #18, #20, #24, #27, #28 og #29** (prompt 3), forutsatt en ny kontroll. Kontrollen 07.12 09.48 fant uendrede heads, grønn CI og ingen konflikter, og PR-ene ble merket Ready.
- **Prøveintegrasjonen beholdes** (prompt 3), slik at Lars kan undersøke appen senere.
- **Fremdrift før fullstendighet** (prompt 3). Reelle blokkeringer i Lars' stories rettes, men tidligere tester og reviews gjentas ikke uten konkret grunn.

**KI-rettinger etter egenkontroll, og hvorfor**
- **Reviewteksten til #34:** «rebase» er endret til «merge `main` inn», fordi prosjektregelen forbyr destruktive Git-operasjoner uten avtale.
- **Prøveintegrasjonen:**
  - Det trinnvise forsøket er forkastet, fordi det bygget videre på en uferdig merge.
  - Fletteskriptet for `sprint-status.yaml` er rettet, fordi nøkler med æøå ga feil status.
  - Begge er beholdt som logg, slik at feilen kan etterprøves.
- **#34 D1:** Underagentens funn er etterkontrollert mot `epics.md` og AD-8. Anbefalingen ble å beholde koden og rette `epics.md`, ikke å endre koden, fordi arkitekturspinen styrer *hvordan*.
- **Konflikter i #17 og #21 (07.12):** De oppsto da den andre økten pushet. Begge ble løst for hånd og ikke med union-regelen fra prøveintegrasjonen. Begrunnelsen står under «Begrensninger ved automatisk konflikthåndtering».

## Testing

Det er ikke kjørt tester av appen (`npm test`, `typecheck` eller `build`), og appen er ikke startet. Mandatet åpnet for det i et isolert arbeidsområde, men det trengtes ikke for leveransene. Disse mekaniske kontrollene ble kjørt:

- `python -I SM-2/render_matrise.py`: kompletthetskontroll av 116 krav-ID-er mot PRD og epics. **Resultat:** OK. Dette gjelder dekning i matrisen, ikke endelig kravverifikasjon; ingen krav er markert som endelig verifisert.
- `skaar_sm4.py` mot syntetiske planer laget fra fasitverdiene i scratchpad. Planene var identiske med fasiten for TEST-01–04, eller endret på kjente måter, og én ble lest fra en utfylt `.xlsx`. **Resultat:** 20/20, 24/24, 20/20 og 27/27 riktige par. Den endrede planen ga de forventede 5 feilene. Detaljer i `SM-4/verktoy/SELVTEST.md`.
- Startplanen for SM-1 ble validert med Python mot feltreglene (datoregel, kategori, obligatoriske felt). Den er **ikke** lastet inn i appen.
- `git diff --stat` mellom de kontrollerte commitene og dagens heads, for gjenbruk av manuelle resultater.
- `gh pr list` og `gh pr checks` (21.14): alle 21 åpne PR-er har grønne sjekker, ingen har godkjent review, og #16 og #32 har konflikt.
- SHA-256 av fasit v0.3 før og etter arbeidet: 18 filer, identiske hasher.
- `git status` i repoet ved start og slutt: Bare den usporede `.lnk`-fila. HEAD gikk fra d6e211a til d3c0d3a på grunn av en sesjonslogg-commit fra en parallell økt kl. 21.20, ikke fra dette arbeidssporet (se `kontrollresultater/git-status.md`).

## Kontroll og avvik

**Kontrollert av KI underveis:**
- Påstander om koden er kontrollert mot `git show` på navngitte commiter.
- Testdekning er kontrollert mot `describe`/`it`-titler. Antall tester er ikke oppgitt, siden `it.each` gjør en titteltelling misvisende.

**Egne feil som ble funnet og rettet** (ført i `ARBEIDSLOGG.md`):
1. NFR-9-testdokumentet var tildelt feil eier. Testplanen §2 legger det til 4.3.
2. En tabell i tilleggssjekklista hadde ulikt antall kolonner.
3. Skåringsverktøyet tolket først fasitens `verdi: ""` + `status: manglende` som en feil. Oppdaget ved egenkontroll.
4. Antall logger på main og på brancher var feiltalt (29/18; riktig er 30/17).
5. Klokkeslett i arbeidsloggen var anslått uten å sjekke klokka. Rettet etter filtidene.
6. Et oppdateringsskript stoppet på en syntaksfeil før noen fil var endret.

**Avvik fra planen:**
- En annen økt (Lars, 06.12 kl. 20.30–21.13) registrerte nye manuelle resultater på 78f1fee mens dette arbeidet pågikk.
- De er tatt inn kl. 21.20. Gjenbruksanbefalingen for #13/#14/#17 er dermed overtatt av hendelsene (BP-18 bortfalt).
- Agentens automatiske verifikasjon fra den økten er holdt atskilt fra Lars' manuelle resultater (BP-20).

**Kontekst:** Økten gikk gjennom én kontekstkomprimering (automatisk sammendrag). Arbeidet fortsatte fra sammendraget og fra filene som allerede var skrevet.

**Ikke gjort, i tråd med mandatet:**
- ingen endring i repoet, ingen commit eller push, ingen branchbytte;
- ingen endring i fasiten, sprintstatusen eller andres brancher;
- ingen eksterne eller simulerte brukertester, og ingen logger skrevet i ettertid;
- ingen refleksjonsrapport.

Sesjonslogg-skillen (CLAUDE.md) ble ikke brukt, fordi den committer i repoet og mandatet forbyr commit. Arbeidsloggen utenfor repoet dekker samme behov.

## Tillegg 1: nattmandat 06.–07.12 (samme økt)

### Prompt 2 (ordrett, sendt 21.50, uten kutt)

> # Utvidet nattmandat – etterprøving, PR-klargjøring og code review
>
> ## 1. Hensikt
>
> Jeg ønsker at du arbeider selvstendig gjennom natten og ferdigstiller mest mulig relevant arbeid frem mot innlevering av Sambandet v1.
>
> Elias gjennomfører samtidig en omfattende nattøkt med teknisk implementasjon, særlig Story 4.3, Story 4.4, eval-verktøyet og teknisk ferdigstilling av eval-fasiten.
>
> Jeg vil være tilgjengelig rundt kl. 07.00 mandag 7. desember for en kort gjennomgang, nødvendige beslutninger og godkjenninger før jeg drar på jobb. Jeg vil ikke kunne gjennomføre omfattende programmeringsarbeid på dagtid.
>
> Prioriter derfor å redusere behovet for min aktive involvering mest mulig.
>
> ## 2. Fullfør pågående arbeid
>
> Ferdigstill det opprinnelige mandatet for parallellsporet for etterprøving, kravsporbarhet og prosessdokumentasjon.
>
> Arbeidsmappe:
>
> C:\IBE160 - Programmering med KI\parallellspor-etterproving-2026-12-06\
>
> Fortsett fra siste stoppunkt. Ikke gjenta arbeid som allerede er gjennomført.
>
> Ferdigstill avsluttende kontroller, KI-loggutkast, beslutningspunkter, arbeidslogg og sluttrapport.
>
> Gå deretter direkte videre til resten av mandatet uten å avvente min godkjenning.
>
> ## 3. Klargjør mine PR-er
>
> Gjennomfør git fetch og undersøk oppdatert Git- og GitHub-status.
>
> Ved siste kontroll hadde jeg 18 åpne PR-er, hvorav 14 var Draft og fire ventet på godkjenning.
>
> Gjennomgå samtlige og vurder:
>
> - Implementasjon og akseptansekriterier.
> - Gjennomført testing og dokumentasjon.
> - Tidligere reviews og åpne funn.
> - CI-status.
> - Avhengigheter og merge-rekkefølge.
> - Reelle blokkeringer for Ready for review, Approve og merge.
>
> Bruk tidligere nattarbeid, manuelle kontroller og automatisert verifikasjon. Ikke gjenta arbeid uten konkret behov.
>
> Gjennomfør nødvendige, avgrensede rettelser i mine egne stories og dokumenter der disse følger av vedtatte krav og tidligere beslutninger. Test endringene og commit dem lokalt på riktig branch.
>
> Ikke dupliser eller overskriv arbeid fra andre Claude-contexts.
>
> Klargjør flest mulig av mine PR-er for Ready for review og menneskelig godkjenning.
>
> Skill mellom obligatoriske krav, reelle feil, avhengigheter og mindre forbedringsforslag som kan utsettes.
>
> ## 4. Review Elias og Sebastians PR-er
>
> Gjennomfør selvstendig KI-assistert code review av relevante PR-er fra Elias og Sebastian.
>
> Start med:
>
> - PR #32 – Story 4.1.
> - PR #34 – Story 4.2.
> - PR #16 – KI-logg, sesjonslogg og review-rapporter.
>
> Følg BMAD code review og prosjektets etablerte arbeidsregler. Bruk separate, ferske reviewer-contexts der workflowen krever det.
>
> Kontroller krav, arkitektur, akseptansekriterier, implementasjon, testdekning, sikkerhet, feilhåndtering, integrasjon og prosessdokumentasjon.
>
> Gjennomfør nødvendige automatiserte tester i isolerte worktrees.
>
> For hver PR skal du levere:
>
> - Reviewrapport med konkrete, verifiserte funn.
> - Faktiske testresultater og testet commit.
> - Anbefaling om Approve eller Request changes.
> - Ferdig formulert GitHub-review.
> - Eventuelle gjenværende godkjenningsvilkår.
>
> Ikke stopp for min godkjenning mellom hver review.
>
> Ikke gjennomfør formell menneskelig godkjenning på mine vegne.
>
> ## 5. Parallelt arbeid fra Elias
>
> Elias arbeider gjennom natten. Prosjektstatusen kan derfor endre seg mens du arbeider.
>
> Ved naturlige overganger mellom arbeidsoppgaver skal du gjennomføre git fetch og kontrollere om det har kommet:
>
> - Nye PR-er.
> - Nye commits på eksisterende PR-er.
> - Rettelser av tidligere review-funn.
> - Nye CI-resultater.
> - Endringer i relevante avhengigheter.
> - Nye tekniske beslutninger eller dokumentasjon.
>
> Dersom Elias publiserer nye review-klare stories, skal du inkludere disse i arbeidsplanen og gjennomføre review så langt mandatet og tilgjengelig kapasitet tillater.
>
> Dersom en PR endres etter at du har reviewet den, vurder de nye endringene målrettet fremfor å gjenta hele reviewen.
>
> Ikke review uferdig arbeid som fremdeles er under aktiv utvikling, med mindre det finnes et konkret behov.
>
> Ikke endre Elias eller Sebastians aktive brancher eller forstyrre deres arbeid.
>
> Vær oppmerksom på at arbeid som bare finnes lokalt på Elias sin PC, ikke nødvendigvis er tilgjengelig for deg.
>
> ## 6. Øvrig nyttig arbeid
>
> Dersom de prioriterte oppgavene er ferdige, fortsett med relevant arbeid som reduserer gjenværende belastning før innlevering:
>
> - Lokale prøveintegrasjoner av ferdige stories.
> - Oppdatert merge-rekkefølge og kritisk sti.
> - Avgrensede rettelser i mine egne stories.
> - Oppdatering av SM-2-matrisen med nye, verifiserte resultater.
> - Klargjøring av Story 3.9 og 3.10.
> - Klargjøring av NFR-6, SM-1, SM-3, SM-4 og C-5 innenfor vedtatt metodikk.
> - Dokumentasjon og koordinering med Elias og Sebastian.
>
> Prioriter arbeid som faktisk bringer prosjektet nærmere innlevering. Ikke opprett nye arbeidsområder eller gjennomfør unødvendige analyser bare for å fylle natten.
>
> ## 7. Fullmakt og begrensninger
>
> Du har fullmakt til å gjennomføre undersøkelser, BMAD-workflows, KI-assistert review, automatiserte tester, lokale prøveintegrasjoner, dokumentasjonsarbeid og avgrenset implementasjon i mine egne stories.
>
> Bruk følgende beslutningsnivåer:
>
> - FORTSETT: Gjennomfør selvstendig innenfor vedtatte rammer.
> - REVIEW: Ferdigstill arbeidet for etterfølgende menneskelig kontroll.
> - BESLUTNING: Dokumenter og parker forhold som krever menneskelig godkjenning eller gruppevedtak.
>
> Et blokkert beslutningspunkt skal ikke stoppe resten av nattøkten.
>
> Følgende begrensninger gjelder:
>
> - Ikke endre vedtatte krav, arkitektur, faglig eval-fasit eller testmetodikk uten godkjenning.
> - Ikke overskriv eksisterende arbeid.
> - Ikke overta andre gruppemedlemmers stories.
> - Ingen destruktive Git-operasjoner.
> - Ingen push, merge eller formell PR-godkjenning.
> - Ingen manuell endring av story-status.
> - Ingen simulert menneskelig godkjenning.
> - Ingen betalte modellkjøringer.
> - Ingen unødvendige nye review- eller testrunder.
>
> ## 8. Kontinuitet ved forbruksgrense
>
> Arbeid gjennom alle relevante oppgaver så lenge det finnes nyttig arbeid innenfor mandatet.
>
> Opprett og vedlikehold:
>
> 90-GJENOPPTAKELSE.md
>
> Denne skal fortløpende inneholde:
>
> - Gjennomført arbeid.
> - Pågående oppgave.
> - Neste oppgave.
> - Åpne beslutningspunkter.
> - Relevante filer, brancher og commits.
> - Status på reviews og tester.
>
> Sikre arbeidet ved naturlige stoppunkter.
>
> Dersom forbruksgrensen nås og Claude Code automatisk gjenopptar økten ved neste nullstilling, skal du fortsette direkte fra siste dokumenterte stoppunkt.
>
> Ikke avslutt mandatet bare fordi en femtimerskvote er brukt opp.
>
> Ikke gjenta tidligere undersøkelser etter gjenopptakelse eller context compaction.
>
> Bruk bare ordinær, tilgjengelig abonnementskapasitet. Ikke øk kostnadsgrenser eller aktiver ekstra betalt forbruk.
>
> ## 9. Dokumentasjon og morgenrapport
>
> Opprett en undermappe:
>
> PR-klargjoring-og-review/
>
> Lagre relevante PR-oversikter, reviewrapporter, GitHub-reviewutkast, testresultater og merge-anbefalinger der.
>
> Oppdater eksisterende arbeidslogg, KI-loggutkast og sluttrapport fortløpende.
>
> Opprett også en egen fil:
>
> 00-MORGENRAPPORT-LES-FORST.md
>
> Denne skal være kort og prioritert, og holdes oppdatert gjennom natten slik at den kan leses kl. 07.00 selv dersom nattarbeidet ikke er helt avsluttet.
>
> Morgenrapporten skal inneholde:
>
> 1. Hva som er ferdigstilt gjennom natten.
> 2. Oppdatert prosjektstatus, inkludert tilgjengelig arbeid fra Elias.
> 3. Hvilke av mine PR-er som kan markeres Ready for review.
> 4. Hvilke av Elias og Sebastians PR-er som anbefales godkjent.
> 5. Ferdige reviewtekster og nødvendige beslutninger.
> 6. Anbefalt merge-rekkefølge.
> 7. Kritiske blokkeringer og gjenværende risiko.
> 8. Hva jeg konkret må gjøre før jeg drar på jobb.
> 9. Hva Claude kan fortsette med selvstendig etter morgenens avklaringer.
> 10. Feil, avvik og beslutninger du har tatt innenfor mandatet.
>
> Prioriter morgenens handlinger slik:
>
> - MÅ: Avklaringer og handlinger som er nødvendige for videre fremdrift.
> - BØR: Viktige, men ikke umiddelbart blokkerende forhold.
> - KAN VENTE: Forhold som ikke trenger min oppmerksomhet før senere.
>
> Forbered konkrete beslutningsforslag og ferdige prompter der dette reduserer tiden jeg trenger å bruke om morgenen.
>
> Målet er at jeg skal kunne gjennomgå morgenrapporten, gi nødvendige godkjenninger og instrukser og deretter la prosjektarbeidet fortsette med minst mulig aktiv involvering fra meg.
>
> Start med å fullføre det opprinnelige oppdraget. Gå deretter direkte videre gjennom nattmandatet.

### Hva KI leverte (natt)

Alt ligger i `PR-klargjoring-og-review/`, med `00-MORGENRAPPORT-LES-FORST.md` som inngang.

- **Review av Elias' PR-er:**
  - #32 og #34: `bmad-code-review` i to ferske underagenter, med svarene på HALT-punktene gitt på forhånd av mandatet. Ingen patcher, ingen statusendringer og ingen skriving til repoet eller GitHub.
  - #16: inline (bare dokumentasjon).
  - Hver rapport har testresultater, verifiserte funn, anbefaling og en GitHub-reviewtekst. Lars poster selv.
- **Lars' 18 PR-er:** oversikt med Ready-anbefaling og vilkår, delt i obligatorisk / feil / avhengighet / kan vente.
- **Prøveintegrasjon** av 19 PR-er i en detached worktree, med dokumenterte konfliktløsninger og ett nytt konfliktfunn (#17 ↔ 2.1–2.4) med ferdig løsning.
- **SM-2-matrisen** er oppdatert, og ingen nivåer er endret.

### Testing (natt)

| Hva | Resultat |
|---|---|
| #32 `33eeb7d` | `npm ci`, typecheck grønn, `vitest` 517/517, build grønn |
| #34 `8da8566` | typecheck grønn, 562/562, build grønn |
| Prøveintegrasjon `63e0c8f` | typecheck grønn, 1975/1975, build grønn |
| P4 i #32 | Kontrollert med et `node`-skript: en variabel med blandet skrivemåte arves av barneprosessen |

Ingen e2e eller nettlesertester. Ingen kall mot ekte modell.

### Kontroll og avvik (natt)

**Koordinatoren har etterkontrollert:**
- #34 D1 mot `epics.md` og AD-8;
- #32 P4 i praksis.

**Egne feil:**
1. Prøveintegrasjonen ble først kjørt trinnvis med feil håndtering av en uferdig merge. Resultatet er forkastet og kjørt på nytt.
2. Fletteskriptet for `sprint-status.yaml` gjenkjente ikke nøkler med æøå. Det er rettet og kjørt på nytt.
3. Tidsstempler ble igjen anslått i stedet for hentet med `date`. Det er rettet.

**Avvik:** En annen Claude-økt committet dokumentasjon av den manuelle kontrollen lokalt kl. 23.12 på `feat/1-3`, `feat/1-5` og `feat/1-6`. Det arbeidet er ikke rørt.

**Ikke gjort:** ingen push, merge, Approve, statusendring, betalt modellkjøring eller endring i Elias' eller Sebastians brancher.

**Lokale objekter:** Nye detached worktrees under `worktrees/` (`review-pr-32`, `review-pr-34`, `proveintegrasjon-natt-0712`), med lokale merge-commits bare i den siste. De kan fjernes med `git worktree remove` når Lars ønsker det.

## Prøveintegrasjon er ikke merge

Ordet «integrasjon» brukes om to forskjellige ting i denne loggen:

| | Lokal prøveintegrasjon | Merge på arbeidsbranch | Merge på GitHub |
|---|---|---|---|
| Hvor | Detached worktree `worktrees/proveintegrasjon-natt-0712`, lokale merge-commits (slutt 63e0c8f). Ingen branch | Lars' egne brancher i egne worktrees (`feat/1-6`, `feat/2-1`) | PR mot base på origin |
| Gjort i økten | Ja, 06.12 natt (grønn slutt-tilstand kl. 23.23). Beholdt for Lars' undersøkelse | Ja, 07.12: 46ccb1a og 3d96851. Bare dokumentasjon, committet lokalt. 46ccb1a ble pushet av en annen økt etter Lars' godkjenning der. 3d96851 er ikke pushet | **Nei.** Ingen PR er merget, og ingen base er endret |
| Formål | Se om alle 19 PR-er kan leve sammen (typecheck, tester og build), og finne konflikter tidlig | Fjerne konkrete konflikter som blokkerer en PR | – |
| Konflikthåndtering | Automatiske regler (under) | Manuell, per seksjon | – |
| Gyldighet | Indikasjon. Resultatet kan ikke flyttes direkte over i en ekte merge | Gyldig når Lars har kontrollert og pushet | – |

Grønt resultat i prøveintegrasjonen (1975/1975) betyr at *koden* i de 19 PR-ene kan settes sammen og bestå testene med de dokumenterte konfliktløsningene. Det betyr ikke at dokumentasjonen i resultatet er riktig flettet, at merge-rekkefølgen er prøvd steg for steg på GitHub, eller at noen PR er godkjent.

## Begrensninger ved automatisk konflikthåndtering

Prøveintegrasjonen (`verktoy/proveintegrasjon.sh`) løste konflikter i dokumentasjon mekanisk. Det er gjort med vilje, bare for prøven, og har kjente svakheter.

**`sprint-status.yaml` (`flett_sprint_status.py`, «mest fremskredne status per nøkkel»):**
- **Bryter med regelen i AGENTS.md.** Regelen sier at den siste gyldige, dokumenterte statusen skal bevares, og at en legitim tilbakeføring (f.eks. `review` → `in-progress` etter code review) ikke skal overskrives. Skriptet velger alltid den høyeste statusen og ville overskrive en slik tilbakeføring.
- **Ser ikke etter kilde.** Det sjekker ikke om statusen er satt av en workflow eller dokumentert noe sted.
- **Kommentarer kan forsvinne.** Frittstående kommentarlinjer som bare finnes i «theirs», blir borte. For felles nøkler beholdes kommentaren fra «ours».
- **Usikre posisjoner og datoer.** Nye nøkler plasseres heuristisk etter nærmeste kjente nabo. `last_updated` velges ved strengsammenligning.
- **Første versjon var feil.** Den gjenkjente ikke nøkler med æøå, og 3.7a ble stående som `backlog`. Feilen er rettet.
- **Konsekvens:** Den flettede fila (`proveintegrasjon/sprint-status-flettet.yaml`) er **ikke** et forslag til status. Ekte konflikter i `sprint-status.yaml` skal løses for hånd etter AGENTS.md, og stoppes ved tvil.

**Markdown (`git merge-file --union`):**
- Union beholder begge sidenes linjer uten å forstå strukturen. Det kan gi:
  - doble overskrifter;
  - to motstridende statuslinjer for samme punkt;
  - avkryssede og uavkryssede utgaver av samme punkt i `issues.md`;
  - lister i feil rekkefølge.
- Union melder aldri en semantisk konflikt. Testene dekker ikke dokumentasjonen, så feil her blir ikke oppdaget.
- I det trinnvise forsøket ga union følgekonflikter i `README.md`. Forsøket ble derfor erstattet med slutt-tilstanden (2.6-headen).
- **Konsekvens:** Dokumentasjonsfilene i prøveintegrasjonen er ikke kontrollert, og skal ikke kopieres videre. Konflikten i `deferred-work.md` på #17 og #21 (07.12) ble løst for hånd: begge seksjonene beholdt hele, kronologisk rekkefølge, ingen konfliktmarkører igjen, kontrollert med `grep`.

**Kodekonflikter** ble ikke løst automatisk. De tre kjente kodekonfliktene ble løst med versjoner som allerede er prøvd (`activities.ts`: 2.x-siden; `0246f70`; `3d52227`) og så verifisert med typecheck, tester og build.

## Tillegg 2: dagmandat 07.12 (samme økt)

### Meldinger fra Lars 07.12 (ordrett)

07.59: «Fortsett» (etter morgenrapporten).

09.46, prompt 3, uten kutt:

> Fortsett fra siste dokumenterte stoppunkt. Les morgenrapporten, arbeidsloggen og gjenopptakelsesfilen dersom contexten er komprimert.
>
> Jeg ønsker nå å prioritere fremdrift og reduksjon av antallet blokkerte PR-er.
>
> **1. KI-logg**
>
> Ferdigstill KI-loggutkastet med følgende presiseringer:
>
> - Skill mellom lokale prøveintegrasjoner og faktiske merger på arbeidsbrancher eller GitHub.
> - Dokumenter begrensningene ved automatisk konflikthåndtering i sprint-status.yaml og Markdown-filer.
> - Fyll ut «Hva vi endret og hvorfor» basert på faktiske beslutninger og gjennomført arbeid.
> - Behold skillet mellom automatisert testing, manuell testing og ikke gjennomført testing.
>
> Klargjør loggen for publisering på en egnet dokumentasjonsbranch. Behold menneskelig kontrollstatus uendret frem til endelig godkjenning.
>
> **2. PR-klargjøring**
>
> Jeg godkjenner at #18, #20, #24, #27, #28 og #29 markeres Ready for review, forutsatt at en oppdatert kontroll ikke avdekker nye blokkeringer.
>
> Kontroller om dokumentasjonscommitene for #13, #14 og #17 allerede er pushet av den andre økten. Ikke dupliser arbeidet.
>
> **3. Review**
>
> Oppdater status for #16, #32 og #34 mot deres nyeste commits.
>
> Behold ferdige reviewtekster for min formelle godkjenning. Gjennomfør målrettet ny review dersom Elias har publisert endringer som påvirker tidligere funn.
>
> Undersøk også om Elias eller Sebastian har publisert nye review-klare PR-er.
>
> **4. Videre arbeid**
>
> Jeg er på jobb og har begrenset tilgjengelighet. Fortsett derfor selvstendig med:
>
> - Avgrenset retting av reelle blokkeringer i mine stories.
> - PR-klargjøring.
> - Review av nytt arbeid fra Elias og Sebastian.
> - Teknisk integrasjon.
> - Oppdatering av SM-2-matrisen med faktisk verifiserte resultater.
> - Klargjøring av gjenværende etterprøving.
>
> Ikke gjenta tidligere undersøkelser, tester eller reviews uten konkret behov.
>
> Parker beslutninger som krever menneskelig godkjenning, og fortsett med uavhengige oppgaver.
>
> Ingen merge, formell menneskelig PR-godkjenning, endring av vedtatte krav eller faglig eval-fasit uten nødvendig godkjenning.
>
> Behold prøveintegrasjonen slik at jeg kan undersøke applikasjonen senere.
>
> Oppdater arbeidsloggen og gjenopptakelsesfilen fortløpende. Fortsett ved neste kvotenullstilling dersom forbruksgrensen nås og automatisk gjenopptakelse er tilgjengelig.
>
> Avslutt først når det ikke gjenstår nyttig, selvstendig arbeid innenfor mandatet.

*(06.12 kl. 23.10 kom i tillegg en automatisk melding fra Claude Code om at bruksgrensen var nullstilt. Den er ikke skrevet av Lars.)*

### Hva KI leverte (dag)

- **M1 kontrollert:**
  - Commitene med de manuelle kontrollene for #13, #14 og #17 var allerede pushet av den andre økten (origin = lokal). Arbeidet er ikke gjort på nytt.
  - Ingen kommentar om dem er postet på PR-ene.
- **Ready for review:** #18, #20, #24, #27, #28 og #29 (09.48), etter ny kontroll av heads, CI og mergeability.
- **To blokkeringer rettet lokalt.** Pushen fra den andre økten gjorde #17 og #21 CONFLICTING i `deferred-work.md`.
  - Rettet med merge-commitene 46ccb1a (`feat/1-6`) og 3d96851 (`feat/2-1`). Bare dokumentasjon.
  - 46ccb1a ble pushet 07.12 av en parallell Claude-økt etter Lars' godkjenning der. #17 er nå MERGEABLE med grønn CI. 3d96851 er **ikke pushet** og venter på Lars.
  - Den parallelle økten har fått en melding om #21, for å unngå dobbeltarbeid.
  - Følgekonflikter er kontrollert: #25, #22 og #14 er rene.
- **Status for reviewene:** #16, #32 og #34 har uendrede heads siden reviewene. Det finnes ingen nye PR-er eller brancher fra Elias eller Sebastian, så ingen ny review er gjort.
- **Denne loggen:** ferdigstilt og lagt på den lokale branchen `docs/ki-logg-2026-12-06-parallellspor`. Ikke pushet.
- **SM-2-matrisen:**
  - Sju rader (FR-1, FR-2, FR-8, FR-9, FR-14, NFR-1 og NFR-7) har fått dokumentasjonskilden for de manuelle resultatene 06.12 som nå er i repoet.
  - N4 og N8 er ført som utsatt til 3.10.
  - Ingen nivåendring, og ingen rader er satt til endelig verifisert.
- **Kontrollpakke for #27–#29:** `kontrollpakke-2x-07-12.md`, utenfor repoet. Den viser hvilke manuelle kontroller som må tas på 63e89f3, og hvorfor.
- **Ferdige prompter P4–P7** for det som venter på Lars: push, kommentar til Sebastian, Ready for #21, #22, #25 og #26, og den manuelle kontrollen.
- **Overvåking:** Origin sjekkes hvert 5. minutt for nye commits og PR-er.

### Kontroll og avvik (dag)
- **Uten testkjøring:** Begge merge-commitene endrer bare `.md`-filer og `.logs/`. Diffen mot origin er kontrollert, og ingen filer i `client/`, `server/`, `shared/` eller `tests/` er endret. Derfor er testene ikke kjørt på nytt, i tråd med mandatet («ikke gjenta … uten konkret behov»).
- **Egne feil (dag):**
  1. Oppdateringsskriptet for SM-2 var ikke idempotent: NFR-7 ble endret to ganger ved andre kjøring. Feilen ble oppdaget ved en bevisst kontrollkjøring nummer to. Matrisen er gjenopprettet fra backup, vakten rettet og diffen kontrollert celle for celle.
  2. Klokkeslett ble anslått («ca. 10.00» i stedet for 09.51). Rettet etter `date`.
  3. Første utkast av kontrollpakken sa at G3 kunne gjenbrukes. Det ble rettet etter `git diff --stat`, som viste endringer i `App.tsx`.
- **Ikke gjort:** push, merge, Approve, statusendring, endringer i Elias' eller Sebastians brancher, eller kommentarer på GitHub. Den eneste handlingen på GitHub var `gh pr ready` for de seks PR-ene Lars godkjente.

## Samlet testoversikt (hele økten)

**Automatisert, kjørt av KI i denne økten**
| Hva | Commit | Resultat |
|---|---|---|
| #32 (4.1): typecheck, `vitest`, build | `33eeb7d` | grønn, 517/517, grønn |
| #34 (4.2): typecheck, `vitest`, build | `8da8566` | grønn, 562/562, grønn |
| Prøveintegrasjon av 19 PR-er: typecheck, `vitest`, build | `63e0c8f` (lokal) | grønn, 1975/1975, grønn |
| P4 i #32: arv av miljøvariabler på Windows | node-skript | bekreftet |
| SM-2-matrisen: dekning, alle 116 krav-ID-er finnes uten duplikater (ikke endelig kravverifikasjon) | – | 116/116 OK |
| SM-4-skåring mot syntetiske planer | – | som forventet (`SELVTEST.md`) |
| SM-1-startplan mot feltreglene | – | OK (ikke lastet inn i appen) |
| CI på GitHub (ikke kjørt av KI, bare lest) | heads 07.12 | grønn på de seks Ready-PR-ene |

**Manuelt, ikke av KI**
- Lars' manuelle kontroll 06.12 (Edge og Narrator, `78f1fee`) er gjort i en annen økt og dokumentert der (`manuell-kontroll-*.md`). Denne økten har bare lest og referert resultatene.
- Agentens automatiske nettleserdiagnose fra den økten er holdt atskilt (BP-20).

**Ikke gjennomført**
- e2e og nettlesertester. Appen er ikke startet i denne økten.
- Kall mot ekte modell (ingen betalte kjøringer).
- Ny manuell kontroll av 2.4–2.6, selv om klientkoden er endret siden 5.12.
- Brukertester for C-5, SM-1 og SM-4.
- Steg-for-steg-merge på GitHub.
- Tester etter de to dokumentasjonsmergene 07.12 (ikke nødvendig, se over).

## Tillegg 3: ettermiddagen 07.12 (samme økt)

Modellen ble byttet til Claude Sonnet 5.5 av Lars under en forbruksgrense, med effort medium og senere low. Reviewen av #35 ble startet med Claude Opus 5.5.

### Prompter (ordrett)

Etter forbruksgrensen:

> Fortsett fra siste dokumenterte stoppunkt når forbruksgrensen nullstilles.
>
> Gjenoppta den avbrutte BMAD code reviewen av PR #35. Gjenbruk allerede gjennomførte undersøkelser og testresultater.
>
> Dokumenter den reproduserte tidsavbruddsfeilen i eval-skript.test.ts som et konkret review-funn. Vurder en avgrenset økning av tidsgrensen for den aktuelle testen fremfor endring av global testkonfigurasjon.
>
> Ikke gjennomfør flere fullstendige testkjøringer med mindre det er nødvendig for å verifisere nye funn.
>
> Ferdigstill reviewrapporten og GitHub-reviewteksten. Kontroller deretter nye PR-er, commits og reviews fra Sebastian og Elias, og fortsett innenfor tidligere mandat.
>
> Prioriter reell fremdrift, PR-klargjøring og integrasjon.
>
> Jeg har begrenset tilgjengelighet på dagtid. Ikke stopp for rutinemessige avklaringer. Parker obligatoriske menneskelige beslutninger og fortsett med uavhengig arbeid.
>
> Ved ny forbruksgrense skal arbeidet sikres og gjenopptas automatisk ved neste nullstilling dersom dette støttes.

Senere samme dag:

> Fortsett fra siste dokumenterte stoppunkt.
>
> Jeg ønsker nå å prioritere konkrete handlinger som reduserer antallet blokkerte PR-er.
>
> 1. Ferdigstill den gjenstående sikkerhetskontrollen av PR #35. Etterprøv øvrige vesentlige review-funn som ennå ikke er kontrollert. Ikke gjenta allerede gjennomført testing.
>
> 2. Utarbeid en konkret anbefaling for teknisk tilpasning av eval-fasit v0.3. Jeg ønsker primært at Elias håndterer nødvendige tekniske formatendringer eller konvertering, uten at faglige verdier, vurderinger eller forventede resultater endres. Vis nøyaktig hva som må endres og hvorfor. Ikke endre fasiten nå.
>
> 3. Presenter de ferdige GitHub-reviewtekstene for #16, #32, #34 og #35 samlet, slik at jeg kan ta stilling til alle fire samtidig.
>
> 4. Jeg godkjenner push av den klargjorte konfliktløsningen for #21, forutsatt at du kontrollerer at bare relevante og godkjente endringer følger med. Kontroller CI og mergebarhet etterpå.
>
> 5. Kontroller status på de seks PR-ene som tidligere ble godkjent for Ready for review: #18, #20, #24, #27, #28 og #29. Ferdigstill eventuell gjenstående klargjøring innenfor tidligere mandat.
>
> 6. Gjennomfør git fetch og undersøk nye PR-er, commits og reviews fra Sebastian og Elias.
>
> 7. Gjennomgå P5–P7 i morgenrapporten. Gjennomfør det som ligger innenfor eksisterende fullmakt, og presenter nødvendige menneskelige beslutninger samlet.
>
> Fortsett deretter med nyttig, selvstendig arbeid innenfor tidligere mandat. Prioriter integrasjon, PR-klargjøring og fjerning av reelle blokkeringer.
>
> Ikke endre vedtatte krav, arkitektur, testmetodikk eller faglig eval-fasit. Ikke merge eller foreta formell menneskelig godkjenning på mine vegne.
>
> Unngå gjentatte fullstendige testkjøringer, unødvendige analyser og passiv overvåking som bruker KI-kapasitet uten å gi fremdrift.
>
> Oppdater arbeidsloggen, morgenrapporten og gjenopptakelsesfilen fortløpende.

### Hva KI leverte
- Review av #35 (rapport og GitHub-tekst, ikke postet) og etterkontroll av funnene.
- Prøveintegrasjon av #35 (949518a, lokal): typecheck og build grønne, server/shared 1004/1005 (kjent tidsavbrudd).
- Anbefaling for fasit v0.3 med prototype-patch. Prøvd i egen worktree: typecheck grønn, 190/190 eval-tester, byte-like kopier av TEST-01–04 lest uten feil. Fasiten er ikke endret.
- Push av `feat/2-1` (3d96851), godkjent av Lars. #21 er MERGEABLE med grønn CI.
- Oppdatert én foreldet linje i PR-beskrivelsen til #20, #27, #28 og #29. Tidligere tekst er lagret.

### Hva vi endret og hvorfor
- Anbefalingen for fasitformatet ble endret fra delt tilpasning til at bare innleseren endres, fordi Lars ønsket at Elias tar de tekniske endringene og at faglige verdier ikke røres.

### Kontroll og avvik
- Reviewagenten for #35 ble stoppet av en forbruksgrense (feilmeldingen nevnte «monthly spend limit»). Verktøykallene er kontrollert etterpå: bare rapportfiler skrevet.
- **Ikke gjort:** merge, review på GitHub, kommentarer, Ready for #21/#22/#25/#26, endring av andres brancher, ekte modellkall.

## Tillegg 4: arbeidsmandatet 07.12 kl. 13.39–15.30 (samme økt, Claude Sonnet 5.5)

### Prompter (ordrett)

> # Selvstendig arbeidsmandat – neste 30–60 minutter
>
> Jeg blir utilgjengelig en stund. Fortsett fra siste stoppunkt med utgangspunkt i eksisterende arbeidslogg, morgenrapport og gjenopptakelsesfil.
>
> Målet er maksimal fremdrift mot ferdig, integrert og testet applikasjon. Prioriter konkrete handlinger fremfor ytterligere kartlegging og rapportering.
>
> ## 1. Gjennomfør godkjente beslutninger
>
> Jeg godkjenner følgende:
>
> - Be om review fra Sebastian på #13, #14, #17 og relevante PR-er i #24–#29, og fra Elias på #18, #20 og #33.
> - Kommenter på #13, #14 og #17 at testdokumentasjonen er publisert, og presenter gjenværende UX-avklaringer.
> - Publiser verifiserte review-funn fra #16, #32, #34 og #35 som GitHub-kommentarer, slik at Elias kan begynne nødvendige rettelser. Ikke registrer formell Approve eller Request changes.
> - Marker #21, #22, #25 og #26 som Ready for review dersom obligatoriske vilkår er oppfylt.
> - Ferdigstill KI-loggutkastet fra parallellsporet og publiser det gjennom en Draft PR. Behold menneskelig kontrollstatus uavklart.
> - Send Elias det tekniske fasitforslaget og den verifiserte patchen gjennom en egnet GitHub-kommentar eller annen tilgjengelig prosjektkanal.
>
> Jeg beslutter at eval-fasit v0.3 skal beholdes uendret. Elias tilpasser innleseren. Alle 91 aktiviteter, faglige verdier, forventede resultater og filhasher skal bevares.
>
> Kontroller oppdatert status før handlingene og unngå duplikater.
>
> ## 2. Fjern blokkeringer og klargjør integrasjon
>
> Gjennomgå mine gjenværende PR-er og fjern reelle blokkeringer innenfor vedtatte krav.
>
> Du har fullmakt til å:
>
> - Rette mindre feil i mine stories.
> - Løse merge-konflikter i mine brancher.
> - Gjennomføre nødvendig testing og KI-assistert code review.
> - Committe og pushe verifiserte endringer på mine brancher.
> - Opprette Draft PR-er, markere PR-er Ready for review og be om reviewere.
> - Publisere verifiserte tekniske kommentarer.
> - Gjennomføre lokale prøveintegrasjoner.
>
> Kontroller at konfliktløsninger bevarer nyere funksjonalitet og gyldig dokumentasjon. Oppdater merge-rekkefølgen etter faktisk prosjektstatus.
>
> Gjennomfør git fetch ved naturlige overganger og følg opp nytt arbeid fra Elias og Sebastian. Gjennomfør målrettet review av nye eller endrede review-klare PR-er.
>
> Behold prøveintegrasjonen på 63e0c8f urørt. Bruk isolerte worktrees ved parallelt arbeid.
>
> ## 3. Forbered sluttkontroll
>
> Når integrasjonsarbeidet er ferdig eller blokkert, prioriter:
>
> - Klargjøring av manuelle kontroller for Story 2.4–2.6.
> - Story 3.9 og 3.10.
> - Automatisert nettlesertesting.
> - NFR-6 og måleopplegg.
> - SM-2, C-5, SM-1 og SM-4.
> - Nødvendig testdata, testmiljø og prosessdokumentasjon.
>
> Gjenbruk eksisterende arbeidsgrunnlag. Gjennomfør praktiske forberedelser og automatiserte kontroller som reduserer mitt senere arbeid. Oppdater kravsporbarheten med faktisk verifiserte resultater.
>
> ## 4. Fullmakt og begrensninger
>
> Arbeid selvstendig innenfor prosjektets BMAD-workflows, AGENTS.md, CLAUDE.md og vedtatte krav.
>
> Ikke stopp for rutinemessige tekniske avklaringer. Parker beslutninger som krever menneskelig godkjenning, og fortsett med uavhengige oppgaver.
>
> Følgende krever fortsatt godkjenning:
>
> - Merge av PR-er og formell menneskelig PR-godkjenning.
> - Sebastians UX-beslutninger.
> - Endring av krav, arkitektur eller testmetodikk, inkludert motstriden mellom AD-8 og epics.md og arkitekturavviket i Story 4.4.
> - Menneskelig godkjenning av KI-logger og obligatoriske manuelle kontroller.
>
> Ikke endre andre gruppemedlemmers brancher eller eval-fasiten. Ingen destruktive Git-operasjoner, simulerte menneskelige kontroller, betalte modellkjøringer eller økning av forbruksgrenser.
>
> ## 5. Effektivitet og kontinuitet
>
> Arbeid sammenhengende i omtrent 30–60 minutter dersom det finnes nyttige oppgaver.
>
> Prioriter:
>
> 1. Fjerne PR-blokkeringer.
> 2. Klargjøre integrasjon.
> 3. Følge opp nytt arbeid fra Elias og Sebastian.
> 4. Forberede sluttkontroll.
> 5. Ferdigstille nødvendig dokumentasjon.
>
> Ikke gjenta tidligere undersøkelser, reviews eller tester uten konkret behov. Ikke bruk kapasitet på passiv overvåking, kosmetiske forbedringer eller unødvendige rapporter.
>
> Hold arbeidsloggen, KI-loggen og gjenopptakelsesfilen oppdatert. Ved forbruksgrense skal arbeidet gjenopptas ved neste nullstilling dersom automatisk gjenopptakelse er tilgjengelig.
>
> Når jeg kommer tilbake, ønsker jeg én kort rapport med gjennomført arbeid, publiserte endringer, testresultater, gjenværende blokkeringer, kritisk sti, nødvendige beslutninger og eventuelle avvik eller selvstendige valg.
>
> Ikke avslutt etter første oppgave. Fortsett så lenge det finnes nyttig arbeid innenfor mandatet, men ikke konstruer nye oppgaver bare for å fylle tiden.
>
> Start umiddelbart.

Etter et avbrudd: «fortsett der du slapp».

### Hva KI leverte
- Publisert på GitHub, etter godkjenningen i prompten: reviewforespørsler, kommentarer på #13, #14, #17, #16, #32, #34, #35 og #21 (ingen formell review), fasitforslag med patch til #35, og Ready for #21, #22, #25 og #26.
- #21 lagt oppå #17, og 2.x-stabelen (#25–#29) og `feat/1-6` synkronisert med merge-commits.
- Full integrasjon 9f5a19f: typecheck og build grønne, 2169/2170 tester (kjent tidsavbrudd fra #35).
- Automatiske nettlesertester (Edge og Chrome 158): 8/8 funksjonsscenarioer, tilleggsscenarioene B3–B7, C1, C3, C4 og C7 uten feil og C3/C4 likt med 06.12. Foreløpig NFR-6-måling under 100 ms.
- Ren henting og `npm run demo` uten `.env`: svarer, og TEST-01–04 gir forslag.

### Hva vi endret og hvorfor
- Merge-rekkefølgen: #21 kommer nå etter #17, fordi konflikten ellers måtte løses under merge til `main`.
- Eval-fasit v0.3 holdes uendret (Lars' beslutning i prompten).

### Kontroll og avvik
- Konfliktløsningene er kontrollert: kodefilene hadde byte-identiske input med den tidligere løsningen, og alle seksjoner i `deferred-work.md` er hele. Union-fletting ble brukt bare på `deferred-work.md` og `issues.md`.
- Egne feil, rettet: tilleggsskriptet traff «Januar» med selektoren `/forkast|ja/`; første ren-klone-prøve testet feil branch; første analysekall ble sendt som multipart.
- Nettverks- og sertifikatfeil ved push og fetch ca. 14.00: prøvd på nytt senere, uten å endre sertifikatkontrollen.
- Nettlesertestene er agentkjøringer og teller ikke som manuell kontroll.
- **Ikke gjort:** merge, formell review, endring av andres brancher, fasit, krav eller arkitektur, ekte modellkall.


## Avslutning av contexten (07.12)

### Prompt (ordrett)

> Avslutt denne contexten.
>
> Oppdater 90-GJENOPPTAKELSE.md med endelig status, gjennomførte beslutninger, publiserte endringer, relevante commits, worktrees, testresultater, gjenværende blokkeringer og nødvendige menneskelige beslutninger.
>
> Inkluder nøyaktige filstier til arbeidsgrunnlaget som neste Claude-context trenger.
>
> Kontroller at alt relevant arbeid er bevart, og at KI-logg og sesjonslogg er oppdatert.
>
> Ikke gjennomfør ytterligere undersøkelser, testing, implementasjon eller GitHub-endringer. Avslutt med en kort bekreftelse.

KI oppdaterte gjenopptakelsesfila og loggene. Loggcommitene fra avslutningen er lokale og ikke pushet. Ingen testing eller GitHub-endringer.

## Oppfølging 2026-12-08

- PR-ene fra Lars som er omtalt over (#13, #14, #17, #21, #24, #25–#29) er merget til `main` 08.12 etter Approve fra Elias, med grønn CI. #22 og #23 er ikke merget.
- Manuelle kontroller som sto som ikke gjennomført, er tatt senere (07.12 og K1–K6 08.12). Brukertester for C-5, SM-1 og SM-4 gjenstår.
- Story 1.5, 1.6 og 2.5 er foreslått `done` i #49. Merget kode er ikke det samme som ferdig story.

## Menneskelig kontroll 2026-12-09

Lars Tellef Risøy kontrollerte og godkjente loggen 2026-12-09. Presisering: 116/116 gjelder dekning i SM-2-matrisen, ikke endelig kravverifikasjon. Alle dokumenterte feil, rettelser, begrensninger og historiske testresultater er beholdt.

## KI-kvalitetskontroll 2026-12-08

Utført av Claude (Claude Sonnet 5.5), ikke av et menneske. Alle ni brukermeldingene i transkriptet er gjengitt i sin helhet etter automatisk sammenligning (mellomrom og sitattegn sett bort fra). Modellangivelsen er rettet etter transkriptet. Testtall og påstander er ikke etterprøvd på nytt mot rådata.

