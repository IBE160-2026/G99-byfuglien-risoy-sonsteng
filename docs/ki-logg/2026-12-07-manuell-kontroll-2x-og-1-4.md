# 2026-12-07 — Manuell kontroll 2.x og 1.4, PR-godkjenninger og klargjøring av nattøkt

Skrevet av KI i den påfølgende nattøkten ut fra transkriptet og overleveringen.

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (med underagenter)
- **Kontrollert av:** Lars Tellef Risøy (2026-12-08)

## Oppgave

Veilede manuell kontroll av 2.x-stabelen og Story 1.4, få #20 inn, klargjøre PR-status, registrere beslutninger og overlevere til nattøkten.

## Prompt (ordrett)

**1.**

> # Sambandet v1 – manuell kontroll, PR-status og ferdigstilling
> 
> Les CLAUDE.md, AGENTS.md og:
> 
> `C:\IBE160 - Programmering med KI\parallellspor-etterproving-2026-12-06\90-GJENOPPTAKELSE.md`
> 
> Prioriter avsnittet «GJELDENDE STATUS» og bruk relevante arbeidsdokumenter som er angitt der. Ikke gjenta tidligere undersøkelser eller gyldig gjennomført testing.
> 
> Vi er nå i sluttfasen. Siste samlede prøveintegrasjon hadde 2214 av 2214 beståtte tester, men Elias har siden publisert nye commits og review-kommentarer.
> 
> ## 1. Innledende statuskontroll
> 
> Gjennomfør `git fetch --all --prune` og en kort statuskontroll av samtlige åpne PR-er på GitHub.
> 
> Elias har opplyst at han:
> - Har oppdatert og pushet #16, #32, #34, #35 og #37.
> - Har godkjent #20 og #23.
> - Har vurdert P1/P2 på #17 positivt, men avventer D1 og Sebastians avklaringer.
> - Arbeider frem til kl. 22.00 med synkronisering av branch-stabelen og review av #13, #14 og #22.
> - Har oppdatert KI-instruksjonen til v2.
> - Har generert TEKNISK-03 med skript, klart for min godkjenning som dataeier.
> 
> Kontroller faktisk status, inkludert:
> - Formelle godkjenninger og om disse fortsatt er gyldige etter nye commits.
> - CI, merge-konflikter, draft-status, base-branch og avhengigheter.
> - Nye review-kommentarer og blokkeringer.
> - Definition of Done, inkludert akseptansekriterier, manuelle kontroller og KI-logg.
> 
> Prioriter spesielt #18, #19, #20, #23 og #24 med tanke på umiddelbar merge, men inkluder samtlige åpne PR-er.
> 
> Presenter en kort tabell med PR, eier, status, om den kan merges nå, hva som eventuelt gjenstår, og hvem som må handle.
> 
> Identifiser hvilke merger som vil frigjøre flest avhengigheter, og hvilke PR-er Elias eller Sebastian eventuelt kan godkjenne eller merge.
> 
> Ikke forstyrr Elias sitt pågående arbeid eller endre hans aktive brancher. Den innledende statuskontrollen skal være kort og uten endringer i kode, brancher, PR-er eller testmiljø. Presenter eventuelle umiddelbare merge-muligheter for meg før vi går videre.
> 
> ## 2. Manuell kontroll og etterprøving
> 
> Kontroller tilgjengelig minne, testmiljøet og testserveren på commit `bc90898`.
> 
> Bruk den gjeldende kontrollpakken:
> 
> `kontroll-2x\KONTROLLPAKKE-manuell.md`
> 
> Veiled meg gjennom følgende i prioritert rekkefølge:
> 
> 1. De fire manuelle kontrollblokkene for Story 2.4–2.6, én blokk om gangen.
> 2. Gjenværende manuelle kontroller av Story 1.4.
> 3. Formell NFR-6-verifikasjon etter vedtatt testmetodikk.
> 
> Registrer mine faktiske testobservasjoner, inkludert kjente avvik. Ikke registrer bestått uten tilstrekkelig verifikasjon, og ikke erstatt obligatoriske menneskelige kontroller med automatiserte tester. Tidligere uttrykkelig godkjente unntak gjelder fortsatt.
> 
> Bevar eksisterende worktrees, testgrunnlag og prøveintegrasjoner. Vurder om nye commits påvirker gyldigheten av tidligere kontroller, og gjenta bare berørte kontroller ved konkret behov.
> 
> ## 3. Menneskelige godkjenninger og beslutninger
> 
> Klargjør følgende for min kontroll:
> 
> - Ventende KI-logger, inkludert #36 og nye review-kommentarer.
> - TEKNISK-03, inkludert samsvar mellom dokumentinnhold, tekstuttrekk og eval-fasit.
> - Bekreftelse på at KI-instruksjon v2 er fryst før eval-fasiten publiseres. Dokumenter versjon og commit.
> - Klargjøring av eval-fasit v0.3 med 91 aktiviteter, inkludert filhash og teksthash. Ikke endre fasitens innhold uten min godkjenning.
> - Arkitekturunntaket i #35, beskrevet i `sprint-change-proposal-2026-12-07-eval-komposisjon.md`. Presenter behovet, alternativene, konsekvensene og din anbefaling før jeg tar stilling.
> - Gjenværende UX-avklaringer og andre beslutningspunkter.
> 
> Samle beslutninger der det er hensiktsmessig. Skill mellom beslutninger jeg kan ta selv, og beslutninger som krever godkjenning fra Elias, Sebastian eller gruppen.
> 
> ## 4. PR-review, integrasjon og merge
> 
> Etter kl. 22.00, eller dersom Elias bekrefter at arbeidet hans er ferdig tidligere, innhent oppdatert GitHub-status og gjennomfør målrettet re-review av hans nye commits.
> 
> Kontroller følgende foreløpige avhengighetsrekkefølge mot faktisk GitHub-status:
> 
> - **#16 og #32:** Gjennomgå og klargjør for merge til main.
> - **#34:** Gjennomgå etter #32, inkludert presiseringen av analysesperren i `epics.md`.
> - **#35:** Kontroller Windows-testen, fasitinnleseren, eval-komposisjonen og gjenværende verifikasjon.
> - **#37:** Gjennomfør uavhengig review av robusthet mot ubetrodd innhold, prompt injection og testdekning mot spesifikasjonen.
> 
> Følg samtidig opp:
> - #20 og merge-konflikten i `sprint-status.yaml`.
> - #13, #14, #17, #21, #22 og #23.
> - #25–#31 og gjenværende kontroller.
> - Øvrige åpne PR-er og nye kommentarer.
> - Sebastians fremdrift på klientflyten 3.3b–3.8.
> 
> Gjennomfør rutinemessige rettelser, konfliktløsning på mine brancher, testing, commit, push og PR-klargjøring innenfor tidligere godkjente fullmakter.
> 
> Merge fortløpende når nødvendige menneskelige godkjenninger foreligger, avhengighetene er oppfylt og samtlige relevante vilkår i Definition of Done er verifisert. Gjennomfør nødvendige regresjons- og integrasjonstester etter merger.
> 
> Ikke vent unødvendig med merge av uavhengige, ferdige PR-er.
> 
> ## 5. Fullmakter og arbeidsregler
> 
> Tidligere beslutninger og godkjente fullmakter gjelder fortsatt.
> 
> - Følg BMAD, TDD og bmad-code-review. Bruk bmad-correct-course ved vesentlige endringer.
> - Ingen destruktive Git-operasjoner, force push eller commits direkte på main.
> - Ingen endringer i andre gruppemedlemmers aktive brancher.
> - Ingen betalte modellkjøringer med ANTHROPIC_API_KEY uten min uttrykkelige godkjenning.
> - Ingen formelle GitHub-godkjenninger på mine vegne uten min uttrykkelige bekreftelse.
> - Ikke simuler menneskelig kontroll eller godkjenning.
> - Skill mellom teknisk implementert, teknisk verifisert, menneskelig godkjent, merget og formell BMAD-status `done`.
> - Dokumenter faktiske resultater, beslutninger og gjenværende avvik.
> 
> ## 6. Arbeidsform
> 
> Hovedprioriteten er ferdigstilling, integrasjon, kravoppfyllelse og etterprøvbarhet før innlevering.
> 
> Hold arbeidsformen effektiv. Gi meg konkrete instruksjoner, samle beslutninger og unngå omfattende rapportering, gjentakelser og mikrostyring.
> 
> Prioriter arbeid som frigjør kritiske avhengigheter. Dersom en oppgave er blokkert, fortsett med annet produktivt arbeid innenfor mandatet.
> 
> Start med den korte GitHub-statuskontrollen, presenter eventuelle umiddelbare merge-muligheter, og gå deretter direkte over til klargjøring av manuell kontrollblokk 1.

**2.**

> Jeg godkjenner at du fletter origin/main inn i branchen for #20, løser konflikten i sprint-status.yaml i samsvar med siste gyldige dokumenterte BMAD-status, gjennomfører nødvendige tester, committer og pusher.
> 
> Kontroller deretter CI, om Elias sin godkjenning fortsatt er gyldig, og klargjør gjenværende KI-logg for min kontroll. Ikke merge før Definition of Done er oppfylt.
> 
> Registrer også følgende i arbeidsoversikten:
> 
> - Frysebeslutningen for KI-instruksjon v2 må dokumenteres gjennom en egen PR. Bevar referansen til blob fa4554e og relevant commit.
> - Funnet om ukjente kategorikoder i #22 må undersøkes og følges opp.
> - Identifiser nøyaktig hvilke manuelle kontroller som gjenstår på #13 og #14, slik at vi kan frigjøre klientstabelen så raskt som mulig.
> - Følg opp eventuelle nye godkjenninger fra Elias og Sebastian.
> 
> Ikke forstyrr Elias sitt pågående arbeid eller endre testgrunnlaget på bc90898.
> 
> Kjente UX-avvik skal fortsatt inngå i vurderingen av akseptansekriteriene, selv om vi ikke trenger å dokumentere samme funn flere ganger.
> 
> Fortsett deretter med manuell kontrollblokk 1. Veiled meg konkret gjennom kontrollene, ett punkt om gangen, slik at jeg kan rapportere faktiske observasjoner.

**3.**

> Klargjør en kort, samlet melding til Sebastian med alle gjenstående beslutningspunkter for #13 og #14. Inkluder din anbefaling per punkt, begrunnelse og eventuelle konsekvenser for kravoppfyllelse og Definition of Done.
> 
> Skill mellom UX-presiseringer, alternative verifikasjonsmetoder og eventuell utsettelse av obligatoriske kontroller. Ikke send meldingen.
> 
> Vi fortsetter samtidig med H1.

**4.**

> H1: Bestått. Aktivitetsblokkene lå over riktige dager ved både 100 % og 125 % zoom. Ingen problematisk overlapp eller avkorting ble observert.
> 
> Registrer resultatet. Hent Edge-versjon, skjermoppløsning og Windows-skalering automatisk dersom mulig.
> 
> Vis meg hele meldingen til Sebastian i kopierbart format, slik at jeg kan sende den.
> 
> Jeg støtter i hovedsak anbefalingene dine, men eventuelle utsatte kontroller skal fortsatt stå som uverifiserte med tydelig sporbarhet, eier og oppfølging i Story 3.10. Alternative verifikasjonsmetoder må gi tilstrekkelig bevis for det aktuelle akseptansekriteriet.
> 
> Fortsett deretter direkte med H2.

**5.**

> H2: Bestått. Fokusringen er hel ved tastaturnavigasjon på både aktivitetsblokker og «+N flere». Ingen fokusring vises etter ren musebruk. Ingen avvik observert. Fortsett med H3.

**6.**

> H3: Bestått. Dagsoversikten er synlig og tilgjengelig ved 125 % zoom. Fokus returnerer korrekt til «+N flere» etter lukking med både mus og Esc. Ingen avvik observert. Fortsett med H4.

**7.**

> H4: Bestått i både del A og B. Ingen vannrett rulling, og knappene nederst ser ryddige ut. Fokus returnerer korrekt til aktivitetsblokken og raden. Det kjente avviket med vertikal rulling er fortsatt til stede. Begge midlertidige aktiviteter er slettet. Kontroller at testdataene er tilbake til utgangspunktet, og fortsett med G1.

**8.**

> G1: Bestått. Hele kalenderrutenettet vises med alle uker og datoer. Meldingen om tom måned vises og lyder: «[sett inn melding]». Ingen avvik observert. Fortsett med G3.

**9.**

> ## G3 – Resultat av manuell kontroll
> 
> G3: Bestått.
> 
> - Fokus etter åpning av desember: Sidetittelen.
> - Fokus etter overgang til januar: Sidetittelen «Januar 2027».
> - Riktig knappetekst «Til årsvisning (2027)»: Ja.
> - Synlig fokusring på januar etter retur: Ja.
> 
> Registrer resultatet og avslutt manuell kontrollblokk 1.
> 
> ## Nytt UX-forbedringspunkt – månedsnavigasjon
> 
> Under den manuelle kontrollen identifiserte jeg at månedsnavnene og pilene i månedsnavigasjonen ser ut til å utføre nøyaktig samme handling. Dette gir unødvendig redundans i grensesnittet og potensielt flere Tab-stopp.
> 
> Jeg har fått muntlig godkjenning fra Sebastian som UX-ansvarlig 07.12.2026 til å endre dette.
> 
> Jeg beslutter følgende løsning:
> 
> - Kombiner venstrepil og foregående månedsnavn til én navigasjonsknapp.
> - Kombiner neste månedsnavn og høyrepil til én navigasjonsknapp.
> - Behold gjeldende måned som tydelig sidetittel.
> - Kun ett Tab-stopp per navigasjonsretning.
> - Behold eksisterende visuell identitet, tilgjengelighet, fokuslogikk og navigasjon over årsskiftet.
> 
> ## Arbeidsspor A – Selvstendig UX-forbedring
> 
> Organiser dette som parallelt arbeid i en isolert worktree eller subagent, slik at jeg kan fortsette de manuelle kontrollene uten å vente på implementasjonen.
> 
> 1. Kontroller om observasjonen stemmer med faktisk implementasjon, inkludert antall knapper og Tab-stopp.
> 2. Vurder endringen mot PRD, EXPERIENCE.md, DESIGN.md, epics.md og akseptansekriteriene for Story 2.1 (#21).
> 3. Behandle endringen som en godkjent UX-presisering dersom den ligger innenfor vedtatte rammer. Bruk bmad-correct-course dersom endringens karakter krever det. Stopp for ytterligere godkjenning dersom endringen går utover Sebastians muntlige godkjenning eller mitt mandat.
> 4. Dokumenter observasjonen fra menneskelig testing, begrunnelsen for endringen og Sebastians muntlige godkjenning.
> 5. Implementer endringen med TDD.
> 6. Gjennomfør bmad-code-review i separat context, nødvendige regresjonstester, typecheck og build.
> 7. Oppdater relevante story-spesifikasjoner, prosjektartefakter og KI-loggutkast.
> 8. Commit og push til riktig branch innenfor eksisterende fullmakter, forutsatt at dette ikke forstyrrer annet aktivt arbeid.
> 9. Identifiser hvilke avhengige brancher som må synkroniseres, og hvilke tidligere manuelle kontroller som må gjentas.
> 10. Klargjør resultatet for min avsluttende menneskelige kontroll.
> 
> Jeg godkjenner implementasjon av denne endringen. Jeg trenger ikke godkjenne rutinemessige tekniske delbeslutninger underveis.
> 
> Bevar eksisterende testmiljø på bc90898, testserveren på port 3000 og gjeldende testdata. Bruk separat testmiljø og eventuelt en annen port ved behov. Ta hensyn til maskinens begrensede tilgjengelige RAM.
> 
> Ikke endre andre gruppemedlemmers aktive brancher, gjennomfør destruktive Git-operasjoner eller foreta formelle menneskelige godkjenninger.
> 
> ## Arbeidsspor B – Manuell kontroll og ferdigstilling
> 
> Dette er hovedsporet jeg skal arbeide med sammen med deg.
> 
> Fortsett i følgende rekkefølge:
> 
> 1. Avslutt manuell kontrollblokk 1 og registrer de faktiske resultatene.
> 2. Presenter KI-loggutkastene som gjenstår for #20, slik at jeg kan kontrollere og godkjenne dem.
> 3. Ferdigstill og merge #20 når samtlige vilkår i Definition of Done er oppfylt.
> 4. Veiled meg gjennom manuell kontrollblokk 2, 3 og 4, ett kontrollpunkt om gangen.
> 5. Gjennomfør gjenværende kontroller av Story 1.4 og formell NFR-6-verifikasjon.
> 6. Fortsett øvrig ferdigstilling, PR-review og integrasjon i samsvar med tidligere arbeidsmandat.
> 
> Ikke gjenta allerede gyldige kontroller uten konkret behov.
> 
> ## Koordinering mellom arbeidssporene
> 
> Arbeidsspor A skal så langt praktisk mulig gjennomføres selvstendig og parallelt med arbeidsspor B.
> 
> Jeg ønsker primært å bli involvert i UX-endringen når:
> 
> - Det oppstår en vesentlig beslutning utenfor eksisterende fullmakter.
> - Det oppstår en reell blokkering.
> - Implementasjonen er klar for avsluttende menneskelig kontroll.
> 
> Ikke avbryt den manuelle kontrollen med løpende rapportering fra arbeidsspor A. Samle heller resultatene og presenter dem ved en naturlig overgang.
> 
> Dersom faktisk parallell kjøring ikke er mulig på grunn av tilgjengelige ressurser eller verktøy, prioriter arbeidsspor B og klargjør arbeidsspor A for senere selvstendig gjennomføring.
> 
> Tidligere beslutninger, fullmakter og arbeidsregler gjelder fortsatt.
> 
> Start med å registrere G3, etablere det parallelle arbeidssporet og deretter presentere KI-loggene for #20.

**10.**

> Jeg har kontrollert KI-logg 1 og godkjenner den med følgende rettelser:
> 
> - Fjern de tekniske pasted_content-markørene uten å endre selve promptteksten.
> - Rett motsetningen mellom formuleringen om at alle stoppunkter ble lagt frem for meg, og at koordinatoren valgte steg 7 i Story 2.4 på grunnlag av mitt mandat. Skill tydelig mellom mine direkte beslutninger og beslutninger KI tok innenfor fullmakten. Avklar også om dette var et obligatorisk menneskelig stoppunkt, og dokumenter eventuelt prosessavvik.
> - Inkluder prompt 6 ordrett dersom den er tilgjengelig.
> - Presiser at opplysningene om PR-godkjenninger, story-status og gjenværende verifikasjon gjelder arbeidet ved avslutningen av den aktuelle økten.
> 
> Under «Hva vi endret og hvorfor» legger du inn følgende:
> 
> Jeg prioriterte å rette identifiserte funksjonelle feil og prosessavvik før videre integrasjon, slik at vi hadde et tilstrekkelig og etterprøvbart grunnlag for godkjenning av PR-ene. Jeg ga KI fullmakt til å gjennomføre tekniske rettelser, testing og dokumentasjon selvstendig innenfor vedtatte rammer, men beholdt kontrollen over vesentlige beslutninger og menneskelige godkjenninger.
> 
> Jeg godkjenner loggen med disse rettelsene. Dersom avklaringen av BMAD-stoppunktet avdekker et vesentlig nytt forhold, presenter dette før endelig ferdigstilling.
> 
> Registrer meg som kontrollør med godkjenningsdato 07.12.2026.
> 
> Presenter deretter KI-logg 2 i sin helhet.

**11.**

> Jeg har kontrollert KI-logg 2 og godkjenner den.
> 
> Presiser at /effort-kommandoen er forkortet dersom den ikke er gjengitt ordrett.
> 
> Under «Hva vi endret og hvorfor» legger du inn følgende:
> 
> Jeg ønsket å utnytte tiden jeg ikke selv var tilgjengelig til selvstendig implementasjon, testing og kvalitetssikring innenfor tydelige fullmakter. Jeg beholdt de tekniske rettelsene og gyldige testbevisene fra nattøkten, men godtok ikke at obligatoriske BMAD-stoppunkter ble hoppet over. Derfor besluttet jeg å gjennomføre nye reviews og etterkontroller i ferdigstillingsøkten gjennom B24.
> 
> Registrer meg som kontrollør med godkjenningsdato 07.12.2026.
> 
> Før opp etterfølgende menneskelig bekreftelse av steg 7 i Story 2.4 som et åpent punkt som behandles ved ferdigstilling av #27. Ikke registrer dette som tidligere gjennomført.
> 
> Ferdigstill begge KI-loggene, commit og push på #20-branchen. Unngå duplisering av loggene i senere PR-er.
> 
> Kontroller deretter grønn CI, gyldig PR-godkjenning, Definition of Done og korrekt BMAD-status. Jeg godkjenner merge av #20 dersom alle vilkårene er oppfylt.
> 
> Fortsett direkte med manuell kontrollblokk 2, ett punkt om gangen. La den parallelle UX-forbedringen fortsette selvstendig.

**12.**

> Bekreftet. Jeg godkjenner reviewomfanget a4140dd..073d2bf. Gjennomfør bmad-code-review i egen, fersk context parallelt med de manuelle kontrollene. Kontroller også at den etterfølgende commiten 5fceb39 ikke inneholder endringer som faller utenfor reviewomfanget.
> 
> Behold #20 på vent til CI er grønn.

**13.**

> H5: Bestått.
> 
> - Del A: Lagringsmeldingen var synlig uten manuell rulling.
> - Del B: Lagringsmeldingen var synlig uten manuell rulling, også med lavt vindu og lang merknad.
> 
> Gjenopprett testdataene og fortsett med neste kontrollpunkt i blokk 2.
> 
> Vi tar beslutningspunktet fra UX-reviewen etter at blokk 2 er gjennomført.
> 
> Følg opp CI på main etter merge av #20, samt korrekt statusovergang for Story 3.7a.

**14.**

> H7, del B: Avvik observert.
> 
> Meldingen «FIKTIV travel dag 6 er slettet.» vises, men jeg må rulle opp på siden for å se den. Siden flyttes ikke automatisk til toppen etter sletting. Jeg har ikke verifisert den faktiske plasseringen av tastaturfokus.
> 
> Jeg foretrekker at brukeren beholder rulleposisjonen etter sletting, slik at vedkommende kan fortsette arbeidet der han eller hun var.
> 
> Jeg foreslår derfor følgende UX-forbedring:
> 
> - Meldingsstripen skal være synlig øverst i brukerens synsfelt, også når brukeren har rullet nedover kalenderen.
> - Når brukeren ruller opp til meldingsstripens ordinære plassering under toppfeltet, skal den stoppe der.
> - Behold eksisterende «Lukk»-knapp, visuell identitet og meldingsvarighet.
> - Behold vedtatte fokusregler og aria-live.
> - Meldingsstripen skal ikke skjule viktige kontroller eller tastaturfokus.
> 
> Undersøk bruk av CSS position: sticky eller en tilsvarende egnet løsning.
> 
> Vurder kritisk:
> 
> 1. Om dette bør løses i den felles meldingskomponenten, slik at også andre bekreftelser får tilsvarende funksjonalitet.
> 2. Om faktisk tastaturfokus følger akseptansekriteriene etter sletting.
> 3. Om dagsoversikten forblir åpen etter sletting når dagen fortsatt inneholder aktiviteter.
> 4. Om forbedringen kan behandles som en UX-presisering, eller om den krever bmad-correct-course og godkjenning fra Sebastian.
> 5. Hvilke stories, PR-er og tidligere tester som påvirkes.
> 
> Registrer H7 del B som ikke bestått på synlighetskriteriet. Ikke anta at øvrige kriterier er bestått.
> 
> Klargjør forbedringsforslaget som et parallelt arbeidsspor, men avvent eventuell nødvendig UX-godkjenning før implementasjon.
> 
> Gjenopprett testdataene og fortsett den manuelle kontrollpakken. Ikke la dette blokkere øvrige kontroller.

**15.**

> G2 og H9: Bestått. Grensesnittet er forståelig i gråtoner. Dager utenfor måneden, aktivitetskategorier, «+N flere», markeringer og tastaturfokus kan identifiseres uten farger. Ingen avvik observert. Fargeemuleringen er deaktivert.
> 
> Jeg godkjenner at G5 utsettes til kontroll av den oppdaterte stabelen etter UX-endringen i #21.

**16.**

> h7 del a er er gjennomført og OK. 
> 
> 
> B: Alternativ 1. Jeg godtar løsningen foreløpig. Kontroller pilenes plassering visuelt under G5 på oppdatert stabel.
> 
> C: Alternativ 1. Utfør begge dokumentasjonsrettelsene.
> 
> D: Jeg godkjenner at avslutningssteget for 3.7a klargjøres gjennom korrekt BMAD-workflow på egen status-branch med PR. Avklar først om den allerede godkjente KI-loggen fra 04.12 bør følge denne PR-en inn i main, uten å duplisere loggen i #19. Behold obligatoriske stoppunkter og øvrige kvalitetsporter.
> 
> Gjennomfør dette parallelt der det er hensiktsmessig. Prioriter fortsatt gjennomføring av den manuelle kontrollpakken.

**17.**

> G8: Gjennomført.
> 
> - Sidetittel – måned og år: Forståelig.
> - Kolonneoverskrifter – ukedager: Forståelig.
> - Radoverskrifter – ukenummer: Forståelig.
> - Markert måned i årshjulet: Forståelig.
> 
> Merknad: Egen måned leses ikke opp.
> 
> Jeg ønsker ikke å bruke unødvendig mye tid på optimalisering av Narrator utover vedtatte tilgjengelighetskrav og akseptansekriterier. Vurder derfor observasjonen mot disse. Registrer G8 som bestått med merknad dersom kravene er oppfylt. Hvis ikke, registrer det konkrete avviket.
> 
> Navigasjonsknappene kontrolleres på oppdatert stabel.
> 
> Fortsett med neste kontrollpunkt.

**18.**

> Jeg velger alternativ 3 ved avslutningssteget (steg 7) for både Story 2.1 og 3.7a.
> 
> Behold Story 2.1 som review frem til resterende kvalitetsporter er oppfylt. Viderefør UX-rettelsene gjennom avhengige brancher med nødvendige regresjonstester.
> 
> PR #38 avventer uavhengig godkjenning før merge.
> 
> G8 er gjennomført som rapportert. Vurder merknaden om Narrator mot vedtatte akseptansekriterier. Jeg ønsker å prioritere oppfyllelse av kravene fremfor ytterligere optimalisering av skjermleserfunksjonaliteten.
> 
> Fortsett direkte med neste manuelle kontrollpunkt.

**19.**

> G9: Bestått med merknader.
> 
> - Ctrl+Alt+piltaster fungerer først etter at jeg har klikket inne i månedstabellen.
> - 23. februar leses omtrent som «2, kolonne man, kolonne 2 av 8».
> - 1. april leses omtrent som «1 4, uke 14, rad 7 av 7».
> - Narrator varierer mellom å lese opp kolonnenummer og radnummer, avhengig av hvilken retning jeg navigerer fra.
> 
> Forskjellen mellom datoene er forståelig.
> 
> Kontroller om behovet for å klikke inne i tabellen skyldes Narrators navigasjonsmodus eller et faktisk tilgjengelighetsavvik i applikasjonen. Ikke bruk unødvendig tid på forbedringer utover vedtatte krav.
> 
> Registrer observasjonene og fortsett med neste kontrollpunkt.

**20.**

> G11: Bestått.
> 
> Ved overgang til 2028 leser Narrator først opp 2029, ettersom knappen for neste år har tastaturfokus. Deretter leses meldingen «Ingen aktiviteter er lagt inn i 2028» opp automatisk, uten ytterligere navigasjon.
> 
> Ingen avvik observert. Fortsett med neste kontrollpunkt.

**21.**

> H10: Gjennomført med ett avvik.
> 
> 1. Aktivitetsnavn: Forståelig.
> 2. Flerdagsaktivitet: Vinterøvelsen leses ikke opp på 6. mars. Dagen kan dermed fremstå som ledig. Jeg måtte bruke Tab for å komme inn i tabellen før Ctrl+Alt+piltastene fungerte.
> 3. «+N flere»: Bestått.
> 4. Dagsoversikt: Bestått.
> 5. Aktivitetsdetaljer: Bestått.
> 
> Undersøk steg 2 mot vedtatte akseptansekriterier. Dersom det er et konkret kravbrudd, registrer nødvendig rettelse. Dersom det kun er en forbedringsmulighet, dokumenter den uten å utvide omfanget unødvendig.
> 
> Fortsett med neste manuelle kontrollpunkt.

**22.**

> Jeg godtar vurderingen av H10, steg 2, som en forbedringsmulighet fremfor et kravbrudd. Dokumenter funnet som oppfølging i 3.10.
> 
> Før vi fortsetter, ønsker jeg å begrense resterende skjermlesertesting til det som er nødvendig for å oppfylle vedtatte krav i v1.
> 
> - Behold nødvendige kontroller i H11.
> - Unngå å gjenta allerede tilstrekkelig verifiserte forhold.
> - Vurder om enkelte kontroller kan verifiseres likeverdig gjennom eksisterende automatiserte tester.
> - Utelat supplerende kontroller som går utover vedtatte krav, dersom dette er innenfor mitt mandat.
> - Begrens eventuell gjentakelse av skjermlesertesting i Chrome til det som faktisk er påkrevd.
> 
> Ikke endre vedtatte kvalitetskrav eller omgå obligatoriske menneskelige kontroller. Dersom en avgrensning krever godkjenning fra Sebastian, presenter dette kort.
> 
> Jeg ønsker ikke en ny omfattende gjennomgang eller rapport. Presenter den kortest mulige resterende kontrollpakken og fortsett direkte med nødvendige tester.
> 
> Prioriter ferdigstilling fremfor ytterligere optimalisering av skjermleserfunksjonaliteten.

**23.**

> OK. Jeg godkjenner at Narrator-kontrollen av advarsel sammen med feltfeil utsettes og dokumenteres som uverifisert i 3.10, innenfor mitt mandat.
> 
> H11 del A: Bestått med merknad.
> 
> - Lagringsbekreftelse: Lest automatisk.
> - Forkaste endringer: Lest automatisk.
> - Slettebekreftelse: Lest automatisk.
> - Slettemelding: Lest automatisk.
> 
> Merknad: Slettemeldingen leses opp med betydelig forsinkelse. Narrator leser først opp sidetittelen og annet innhold øverst på siden, før den kunngjør at aktiviteten er slettet.
> 
> Dokumenter observasjonen, men ikke prioriter kodeendring dersom dette ikke er et brudd på vedtatte krav.
> 
> Registrer resultatene og klargjør del B.

**24.**

> H11 del B: Bestått.
> 
> Feilmeldingen leses opp automatisk, dialogen forblir åpen og aktiviteten er fortsatt i kalenderen.
> 
> Narrator leste opp: [gjengivelse av feilmeldingen].
> 
> Dialogen er lukket med «Avbryt». Fjern skrivebeskyttelsen, kontroller testdataene og avslutt blokk 3. Fortsett med Chrome-kontrollene.

**25.**

> Chrome H1 og H2: Bestått. Rutenettet og aktivitetsblokkene vises korrekt ved både 100 % og 125 % zoom. Ingen overlapp. Fokusringen er hel ved tastaturnavigasjon, og det vises ingen fokusring etter ren musebruk. Ingen avvik observert. Fortsett med punkt 2.

**26.**

> Chrome H3 og H4: Bestått. Dagsoversikten er synlig, fokus returnerer korrekt, og det er ingen vannrett rulling. Det kjente avviket med loddrett rulling er fortsatt til stede. Ingen nye avvik. Fortsett direkte med punkt 3 uten å vente på bakgrunnsagenten.

**27.**

> Chrome punkt 3: Bestått.
> - Del A: Redigering fungerer, og fokus returnerer til aktivitetsblokken.
> - Del B: Slettingen fungerer, og fokus ser ut til å havne på månedsoverskriften. Det vises imidlertid ingen fokusring rundt overskriften.
>   Undersøk om dette skyldes at overskriften mottar programmatisk fokus uten synlig fokusmarkering, og om dette er i samsvar med NFR-7 og akseptansekriteriene.
>   Registrer observasjonen som et mulig tilgjengelighetsavvik.
> - Del C: Sletting fungerer, dagsoversikten forblir åpen, og fokus returnerer til dagsoversiktens overskrift.
> Fokusringen er synlig gjennom tastaturnavigasjonen. Ingen nye avvik.
> 
> Gjenopprett testdataene og avslutt blokk 4. Fortsett direkte med neste tilgjengelige manuelle kontroll uten å vente på bakgrunnsagenten.

**28.**

> G3 – Chrome, 882a390:
> 
> - Fokusring på desemberoverskriften: Bestått.
> - Fokusring på januaroverskriften: Bestått.
> - Ett Tab-stopp per navigasjonsretning: Bestått.
> - Fokusring på januar i årshjulet: Bestått.
> - Fokusring på månedsoverskriften etter sletting: Avvik.
> 
> Jeg godkjenner den nye månedsnavigasjonen basert på Chrome-kontrollen.
> 
> Manglende fokusring etter sletting er nå observert på både tidligere og oppdatert stabel. Registrer dette som et reproduserbart avvik og undersøk årsaken mot NFR-7.
> 
> Klargjør eventuell rettelse som parallelt arbeid, uten å forstyrre det pågående testmiljøet.
> 
> Gjenopprett testdataene og fortsett direkte med G3 og G5 i Edge.

**29.**

> G3 og G5 – Edge, 882a390:
> - G3 – Tastaturnavigasjon og fokus: Bestått
> - G5 – 1440 px, stabil klikkflate: Bestått
> - G5 – 1366 px, ingen overlapp: Avvik
> Observasjon av pilene: Størrelsen på månedene (altså nanvne) er annerledes så blokkene flytter seg
> Registrer resultatene og fortsett direkte med manuell kontroll av Story 1.4 uten å vente på bakgrunnsagenten.

**30.**

> F2 – Story 1.4: Bestått. Alle forventede aktivitetstall vises korrekt ved 1920 × 1080 og 100 % zoom. Ingen tall eller tekst er kappet, og teksten holder seg innenfor sektorgrensene. Ingen nye avvik. Fortsett med neste kontrollpunkt.

**31.**

> F3 – Story 1.4: Bestått. Jeg brukte nettleserzoom på 125 % med Ctrl + to ganger etter å ha lukket DevTools. Ingen overlapp eller kappet tekst observert. Fortsett med neste kontrollpunkt.

**32.**

> Alt så bra ut.2. 1366: venstre, 1024: venstre, 800: venstre  3:tegnfroklaring høyre.

**33.**

> # Avslutning av kveldsøkten og koordinering av nattøkt 07.–08.12.2026
> 
> Elias starter en autonom arbeidsøkt kl. 02.00 i natt. Hans økt skal re-verifisere #21 og #22 samt integrere og merge Epic 4-stabelen når nødvendige godkjenninger foreligger.
> 
> Jeg ønsker å utnytte dette til å oppnå størst mulig samlet fremdrift i natt.
> 
> ## Prioriteringer før jeg legger meg
> 
> 1. Fullfør resterende nødvendige manuelle kontroller av Story 1.4.
> 2. Presenter samlet de gjenstående beslutningspunktene fra kveldens arbeid, herunder:
>    - Navigasjonsknapper ved 1366 px.
>    - Manglende fokusring etter sletting.
>    - Sticky meldingsstripe.
>    - Eventuelle øvrige åpne UX-punkter.
> 3. Kontroller status for den pågående feilsøkingsagenten. Ikke start dobbelt arbeid.
> 4. Kontroller Elias' reviewfunn på #21 og #22. Vi har allerede synkronisert navigasjonsrettelsen gjennom #25–#29 med grønn CI. Avklar om Elias' to regresjonsfunn på #21 fortsatt gjelder.
> 5. Prioriter klargjøring av reviewgrunnlaget for Elias' PR-er i følgende rekkefølge: #16, #32, #34, #37 og #35. Bruk fersk context for uavhengig review der det er påkrevd.
> 6. Presenter korte, beslutningsklare anbefalinger, slik at jeg kan gjennomføre nødvendige menneskelige godkjenninger før jeg legger meg.
> 7. Avklar særlig gruppevedtaket om eval-komposisjon i #35, commit cb3908f. Ikke anta at vedtaket er godkjent uten dokumentasjon.
> 
> Elias kan gjennomføre kaskademerge i natt dersom #16 og #32 er merget og øvrige PR-er har nødvendige godkjenninger. Dette skal derfor prioriteres foran supplerende testing og mindre forbedringer.
> 
> ## Overlevering til ny context
> 
> Opprett en konsentrert overlevering i:
> 
> `C:\IBE160 - Programmering med KI\nattarbeid-2026-12-07\00-overlevering.md`
> 
> Overleveringen skal inneholde:
> 
> - Faktisk status på alle relevante PR-er, inkludert #38.
> - Head-SHA, base, CI, godkjenninger og avhengigheter.
> - Resultater fra kveldens manuelle kontroller og åpne avvik.
> - Godkjente beslutninger og gjenstående beslutningspunkter.
> - Status og eventuelle resultater fra aktive underagenter.
> - Oversikt over testservere, worktrees og testdata.
> - Status for KI-logger, eval-fasit og TEKNISK-03.
> - Gjenstående NFR-6-kalibrering og verifikasjon.
> - Oppdatert prioritert arbeidsrekkefølge for nattøkten.
> - Relevant informasjon om kvote, kontekstforbruk og ressursbruk.
> 
> Ikke gjenta omfattende tidligere kartlegging. Bruk eksisterende dokumentasjon og rapporter kun endringer og det som er nødvendig for videre arbeid.
> 
> Bevar alle eksisterende beslutninger, godkjenninger, testbevis og arbeidsregler.
> 
> Jeg ønsker å gå over i ny context før selve nattøkten, slik at vi ikke bruker unødvendig kvote på dagens store kontekst.

**34.**

> Beslutninger og godkjenninger 07.12.2026
> Jeg har fått muntlig godkjenning fra Sebastian på samtlige fire punkter som ble lagt frem for ham i kveld. Dokumenter dette i relevante prosjektartefakter og beslutningslogger.
> Jeg beslutter følgende:
> 1. Månedsnavigasjon ved 1366 px
> Jeg godkjenner at den stabile klikkflaten vi allerede har ved 1440 px, også skal gjelde ved 1366 px.
>     • Behold én samlet navigasjonsknapp per retning, bestående av månedsnavn og pil.
>     • Behold ett Tab-stopp per retning.
>     • Knappene skal ikke flytte seg når månedsnavnet endres ved 1366 eller 1440 px.
>     • Mindre bevegelse av pilen innenfor den stabile klikkflaten er akseptert.
>     • Behold eksisterende fokuslogikk, visuell identitet og responsivitet.
>     • Unngå overlapp ved mindre skjermbredder.
> Sebastian har muntlig godkjent denne UX-endringen.
> 2. Manglende fokusring etter sletting
> Jeg godtar anbefalingen om å utsette videre menneskelig feilsøking til i morgen.
> Behold avviket åpent. Klargjør den foreslåtte korte konsolltesten. Ikke registrer kontrollen som bestått.
> 3. Sticky meldingsstripe
> Jeg godkjenner følgende UX-endring, som også er muntlig godkjent av Sebastian:
>     • Den felles meldingsstripen skal følge toppen av brukerens synsfelt når brukeren har rullet nedover siden.
>     • Når brukeren ruller opp til meldingsstripens ordinære plassering under toppfeltet, skal stripen stoppe der.
>     • Brukeren skal kunne beholde rulleposisjonen etter sletting.
>     • Løsningen skal gjelde den felles meldingskomponenten, slik at relevante bekreftelser og meldinger oppfører seg konsistent.
>     • Behold eksisterende visuell identitet, «Lukk»-knapp, meldingsvarighet, aria-live og vedtatte fokusregler.
>     • Meldingsstripen skal ikke skjule viktige kontroller eller tastaturfokus.
> Bruk CSS position: sticky eller en tilsvarende egnet teknisk løsning.
> 4. Eval-komposisjon i #35
> Jeg godkjenner det avgrensede arkitekturunntaket i sprint-change-proposal-2026-12-07-eval-komposisjon.md, commit cb3908f.
> Eval-verktøyet skal kunne koble adapterne selv, som et eksplisitt unntak fra arkitekturregelen om at denne komposisjonen skjer i server/main.ts.
> Sebastian har også muntlig godkjent dette. Sammen med Elias' dokumenterte godkjenning foreligger dermed tilslutning fra alle tre gruppemedlemmene, forutsatt at godkjenningene gjelder samme forslag.
> Dokumenter gruppevedtaket og gjennomfør nødvendig bmad-correct-course eller avslutning av allerede påbegynt workflow. Oppdater ARCHITECTURE-SPINE.md, AGENTS.md og øvrige berørte artefakter i samsvar med vedtaket.
> Ikke utvid unntaket utover eval-verktøyets behov. Unngå unødvendig kodeendring.
> 5. Foreløpig tekst ved tidsavbrudd i #34
> Sebastian har muntlig godkjent den foreløpige teksten ved tidsavbrudd i #34.
> Dokumenter godkjenningen med den eksakte ordlyden fra gjeldende spesifikasjon. Kontroller at implementert tekst samsvarer med den godkjente teksten.
> 6. Øvrige åpne UX-punkter
> D1 i #17, tegnforklaringen og kategorikode i skjermlesernavn beholdes hos Sebastian med mindre det foreligger egne dokumenterte beslutninger.
> Ikke tolk kveldens godkjenninger som en generell godkjenning av alle tidligere åpne UX-punkter.
> Gjennomføring
> Jeg godkjenner implementasjon av endringene i punkt 1 og 3.
> Vurder korrekt BMAD-prosess for hver endring. Gjennomfør TDD, nødvendige reviews, regresjonstester, typecheck og build. Oppdater relevante prosjektartefakter og KI-loggutkast.
> Commit og push innenfor eksisterende fullmakter.
> Organiser arbeidet som selvstendige oppgaver i nattøkten. Ikke forsink kveldens menneskelige godkjenninger med teknisk arbeid som kan gjennomføres senere.
> Identifiser nødvendige, avgrensede menneskelige etterkontroller.
> Elias' PR-er
> Jeg er positiv til anbefalingene fra delta-reviewen, men ønsker følgende avgrensede avklaringer før formell godkjenning:
>     • #16: Presenter KI-loggtillegget fra 05.12 som mangler kontrollmerking.
>     • #32: Bekreft om manglende testing med ekte språkmodell er en tillatt utsatt kontroll eller en uoppfylt kvalitetsport.
>     • #34: Sebastians godkjenning av teksten ved tidsavbrudd foreligger nå.
>     • #37: Behold uten Approve til nødvendige KI-logger er på plass og kontrollert.
>     • #35: Gruppevedtaket om eval-komposisjon er nå godkjent av meg og Sebastian, i tillegg til Elias' tidligere godkjenning. Kontroller øvrige kvalitetsporter.
> Presenter nødvendige avklaringer kort og beslutningsklart. Ikke gjennomfør ny fullstendig review.
> Prioriter å få Elias' PR-er godkjent og frigjort for nattøkten hans kl. 02.00.
> Videre arbeid
>     • La agenten for #13 og #22 fullføre arbeidet.
>     • Oppdater overleveringen til nattøkten med alle beslutninger, muntlige godkjenninger, faktiske PR-godkjenninger og agentresultater.
>     • Legg de godkjente UX-endringene inn i prioritert arbeidsrekkefølge for nattøkten.
>     • Bevar eksisterende testmiljøer frem til de siste manuelle kontrollene er gjennomført.
>     • Fortsett med de siste kontrollene av Story 1.4.
> Ikke start ny context før pågående arbeid er sikret og overleveringen er komplett.
> 
> Prioritering før overgang til nattøkten
> Prioriter følgende i denne rekkefølgen:
>     1. Avklar de siste forholdene for godkjenning av Elias' PR-er.
>     2. Presenter nødvendig beslutningsgrunnlag og KI-logger for min kontroll.
>     3. Gjennomfør formelle PR-godkjenninger og merges etter min uttrykkelige godkjenning og oppfylte kvalitetsporter.
>     4. Fullfør de siste manuelle kontrollene av Story 1.4.
>     5. Sikre resultatene fra pågående underagenter.
>     6. Ferdigstill overleveringen til nattøkten.
> Ikke gjennomfør de nylig godkjente UX-endringene i denne contexten dersom det forsinker punktene ovenfor. Disse kan gjennomføres selvstendig i nattøkten.
> Målet er å frigjøre mest mulig arbeid for Elias' nattøkt kl. 02.00 og klargjøre min egen autonome nattøkt.

**35.**

> Jeg bekrefter at du har forstått Sebastians fire muntlige godkjenninger korrekt.
> 
> Jeg beslutter følgende:
> 
> - #16 (af2d86c): Jeg har kontrollert det fremlagte KI-loggtillegget fra 05.12 og bekrefter at det gjengir hendelsesforløpet korrekt. Dokumenter min kontroll. Jeg godkjenner PR-en.
> - #32 (2965aed): Jeg godkjenner PR-en. Jeg gir uttrykkelig fullmakt til merge med modellkontrollen stående åpen, forutsatt at dette er forenlig med prosjektets vedtatte regler for merge. Story 4.1 skal ikke settes til done før resterende kvalitetsporter er oppfylt.
> - #34 (6cedaa1): Jeg godkjenner PR-en. Sebastians muntlige godkjenning gjelder teksten «Analysen tok for lang tid og ble avbrutt. Planen er uendret. Prøv igjen. Demo-modus finnes for støttede testdokumenter.»
> - #35 (f5ee4f2): Jeg godkjenner PR-en. Gruppevedtaket om eval-komposisjonen dokumenteres og gjennomføres med korrekt BMAD-prosess. Live eval beholdes som åpen kontroll, og Story 4.4 skal ikke settes til done.
> - #37: Avvent godkjenning til KI-loggene er på plass og kontrollert.
> - #38 og #39: Klargjør for uavhengig godkjenning fra Elias eller Sebastian. Ingen merge før denne foreligger.
> 
> Registrer mine uttrykkelige godkjenninger på de angitte head-SHA-ene. Dersom nye commits er kommet til, avklar om tidligere review fortsatt er gyldig før godkjenning eller merge.
> 
> Merge #16 og #32 når nødvendige kvalitetsporter er oppfylt, med den avgrensede fullmakten for #32 som beskrevet ovenfor.
> 
> Overlat videre integrasjon av Elias' brancher til hans nattøkt.
> 
> Legg konfliktløsningen på #14, de godkjente UX-endringene og øvrig teknisk restarbeid inn i overleveringen til nattøkten.
> 
> Fortsett deretter direkte med de siste tre manuelle kontrollene av Story 1.4.

**36.**

> Story 1.4 – siste manuelle kontroller:
> F5 – Gråtoner: Bestått
> F6 – Fokusring: Bestått
> F7 – Skjermleser: Bestått
> Behold F9 projektor som uverifisert. Oppdater overleveringen og avslutt eksisterende context kontrollert.

**37.**

> Identifiser de to aktive shell-prosessene og avslutt dem dersom de bare er testservere som ikke lenger trengs. Bevar alle testbevis, lokale commits og overleveringsdokumenter. Ikke start ytterligere arbeid.

**Tillegg 08.12: to meldinger som manglet, sendt mens KI arbeidet.**

Kl. 20.40 UTC:

> Ikke vent på at bakgrunnsagenten blir ferdig før du presenterer neste manuelle kontrollpunkt.
>
> Hovedsporet skal prioritere min manuelle kontroll. Bakgrunnsarbeidet skal fortsette uavhengig så langt det er teknisk mulig.
>
> Registrer testresultatene mine fortløpende og presenter neste kontrollpunkt umiddelbart. Unngå omfattende kartlegging, gjentatte testkjøringer og unødvendig kontekstbruk.
>
> Dersom bakgrunnsarbeidet faktisk blokkerer hovedsporet, identifiser årsaken og foreslå en løsning uten å miste pågående arbeid.
>
> Fortsett direkte med Chrome punkt 2.

Kl. 21.18 UTC (samme minutt som den korte F5–F7-meldingen):

> Story 1.4 – siste manuelle kontroller:
>
> - F5: Bestått. Alle kategorikoder og antall er lesbare i gråtoner. Fargeemuleringen er slått av.
> - F6: Bestått. Fokusringen er hel rundt måneden med kategorimerker.
> - F7: Bestått. Narrator leser månedsnavnet og hele kategorifordelingen.
>
> Ingen nye avvik.
>
> Behold F9 (projektor) som uverifisert og F8 som vurdering utenfor kravene.
>
> Kontroller CI på main etter merge av #16 og #32. Oppdater overleveringen med endelig status, og avslutt økten kontrollert. Ikke start ytterligere arbeidsoppgaver. Vi fortsetter nattøkten i ny context.

## Hva KI leverte

- Fletting av main inn i #20 (merget). Månedsnavigasjon med én knapp per retning på #21 og synk av #25–#29.
- Føring av manuelle resultater, forslag om sticky meldingsstripe, melding til Sebastian, fokusringfeilsøking (ikke reprodusert, ingen kode).
- Agentarbeid: main inn i #13 (`25dd63f`), rettelse av ukjente kategorikoder på #22 (`1af006b`), delta-review av #16, #32, #34, #35, #37.
- Registrering av Lars' godkjenninger av #16, #32, #34, #35; merge av #16 og #32.

## Hva vi endret og hvorfor

Beslutninger tatt av Lars: én navigasjonsknapp per retning; H10 dag 2 er forbedring (3.10); Narrator «advarsel + feltfeil» uverifisert; steg 7 for 2.1 og 3.7a: valg 3. Sebastians fire muntlige godkjenninger gjengitt av Lars (1366, sticky, eval-komposisjon, tidsavbruddstekst).

## Testing

#13: 612/612. #22: 926/926. #21 etter navigasjonsendringen: 1180 tester. Manuelle kontroller: se `manuell-kontroll-pr27-29-2x.md` (#29) og `manuell-kontroll-pr22-1-4.md` (#22).

## Kontroll og avvik

- Resultatfila hadde observasjonstekst for 1.4 F5–F7 som Lars ikke hadde gitt (Lars skrev bare «Bestått»). Fjernet før innlegging i repoet.
- Noen prompter inneholder uutfylte plassholdere («[sett inn melding]», «[gjengivelse av feilmeldingen]»); ordlyden er derfor ikke dokumentert.
- Åpne avvik ved slutten: fokusring etter sletting (ekte Chrome), G5 1366 og H7 B (begge rettet i natt, ikke etterkontrollert).

## Korrigering og oppfølging 2026-12-08

- **Prosessavvik (retting):** punktet over om at observasjonsteksten for 1.4 F5–F7 ikke var gitt av Lars, er feil. Lars ga observasjonene i meldingen kl. 21.18 gjengitt over, og har bekreftet dem 08.12. De ble feilaktig fjernet fra kontrollrapporten, som skal få dem tilbake når #22 integreres.
- K1–K6 bestått (testbygg `0d313b7`). G5 og H7 er dermed etterkontrollert. Fokusringavviket i Chrome ble ikke reprodusert; ingen målrettet rettelse.
- Checkpointene for delta-reviewene av 2.1 og 2.6 er godkjent i etterkant.
- 2.1–2.6-stabelen (#21, #25–#29) er merget til `main` (sist `acc188b`) med grønn CI.

