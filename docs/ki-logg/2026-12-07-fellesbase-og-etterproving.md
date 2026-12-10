# 2026-12-07 — Fellesbase for 3.3b og automatisert etterprøving

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5)
- **Kontrollert av:** Lars Tellef Risøy (2026-12-08)

## Oppgave

Etablere fellesbase for 3.3b og etterprøve egne PR-er automatisk.

## Prompter (ordrett)

### Prompt 1

> Oppstart – Sambandet v1 – ferdigstilling 07.12.2026
> Vi er i BMAD fase 4 og nærmer oss innlevering. Tidligere context har gjennomført omfattende implementasjon, PR-klargjøring, KI-assistert review, prøveintegrasjon og forberedelse av etterprøving.
> Les CLAUDE.md, AGENTS.md og relevante styringsdokumenter. Orienter deg deretter primært gjennom arbeidsgrunnlaget i:
> C:\IBE160 - Programmering med KI\parallellspor-etterproving-2026-12-06
> Prioriter:
>     • 90-GJENOPPTAKELSE.md
>     • 00-MORGENRAPPORT-LES-FORST.md
>     • 01-SLUTTRAPPORT.md
>     • ARBEIDSLOGG.md
>     • 02-BESLUTNINGSPUNKTER.md
>     • PR-klargjoring-og-review/
>     • SM-2/
> Bruk også relevant arbeidsgrunnlag fra nattarbeid-2026-12-05.
> Gjennomfør git fetch og kontroller hva som har endret seg siden siste arbeidsøkt. Ikke gjenta tidligere undersøkelser eller tester.
> Siste kjente status
>     • Mine implementerte stories er i hovedsak teknisk klargjort for review.
>     • Reviewforespørsler er sendt til Elias og Sebastian.
>     • Tekniske review-funn for #16, #32, #34 og #35 er publisert.
>     • Eval-fasit v0.3 beholdes uendret. Elias tilpasser innleseren.
>     • Siste prøveintegrasjon, 9f5a19f, har grønn typecheck og build, og 2169 av 2170 beståtte tester. Den feilende testen er knyttet til #35.
>     • Automatiserte nettlesertester er gjennomført.
>     • Foreløpig NFR-6-måling er under 100 ms, men formell verifikasjon gjenstår.
>     • KI-loggen fra parallellsporet ligger i Draft PR #36.
>     • Kjerneflyten 3.3b–3.8 var ved siste kontroll ikke tilgjengelig på origin.
> Prioriteringer
>     1. Følg opp nye PR-er, reviews og rettelser fra Elias og Sebastian.
>     2. Få ferdige stories godkjent og integrert i riktig rekkefølge.
>     3. Veiled meg effektivt gjennom gjenstående manuelle kontroller av 2.4–2.6. Anbefalt testcommit fra forrige økt er bc90898. Kontroller at testgrunnlaget fortsatt er gyldig.
>     4. Avklar og ferdigstill #23 og #36.
>     5. Forbered og gjennomfør samlet etterprøving når nødvendig funksjonalitet er tilgjengelig.
>     6. Ferdigstill kravsporbarhet, testdokumentasjon, README og øvrig innleveringsgrunnlag.
> Behold tidligere godkjente fullmakter til avgrensede rettelser i mine stories, commit, push, konfliktløsning, PR-klargjøring, automatisert testing og KI-assistert review.
> Merge, formelle PR-godkjenninger, menneskelige kontroller og vesentlige endringer i krav, arkitektur eller testmetodikk krever fortsatt nødvendig godkjenning.
> Ikke endre andre gruppemedlemmers brancher eller eval-fasiten.
> Prioriter faktisk ferdigstilling fremfor nye omfattende analyser. Utfordre mine beslutninger dersom de medfører risiko for kravoppfyllelse eller innlevering. Samle nødvendige beslutninger og presenter konkrete anbefalinger.
> Start med en kort orientering og presenter deretter de viktigste oppgavene jeg bør gjennomføre nå.
> Viktig ved overtakelse fra forrige context:
>     • To avsluttende loggcommits ligger lokalt på docs/ki-logg-2026-12-06-parallellspor og er ikke pushet til PR #36. Kontroller innholdet og push dersom bare relevante dokumentasjonsendringer følger med.
>     • Worktrees proveintegrasjon og proveintegrasjon-2 har uferdige merger.
>     • Branchen integrasjon/natt-2026-12-04 har fem lokale commits.
>     • Ikke rydd opp, slett eller endre disse eldre arbeidsområdene uten konkret behov og godkjenning.
>     • Behold de fungerende prøveintegrasjonene på 63e0c8f og 9f5a19f.
>     • Les 90-GJENOPPTAKELSE.md før øvrige arbeidsdokumenter. Den inneholder siste status og anbefalt leserekkefølge.
> Prioriter deretter å klargjøre testmiljøet for mine gjenstående manuelle kontroller av Story 2.4–2.6. Jeg ønsker å gjennomføre disse så effektivt som mulig, med samme arbeidsform som ved de manuelle kontrollene av Epic 1.

### Prompt 2

> # Selvstendig arbeidsmandat – neste to timer
> 
> Jeg blir utilgjengelig i omtrent to timer. Utsett mine manuelle kontroller til jeg kommer tilbake, og fortsett selvstendig med annet nyttig arbeid.
> 
> Bruk 15. desember som foreløpig planleggingsfrist. Eksakt innleveringstidspunkt er ikke bekreftet.
> 
> ## 1. Review og integrasjon
> 
> Prioriter faktisk ferdigstilling og integrasjon.
> 
> - Følg opp nye PR-er, commits, reviews og rettelser fra Elias og Sebastian.
> - Gjennomfør nødvendige KI-assisterte reviews og publiser verifiserte tekniske funn.
> - Rett reelle blokkeringer i mine egne PR-er, inkludert commit og push.
> - Jeg gir fullmakt til å merge PR-er som har nødvendige menneskelige godkjenninger, grønn CI, oppfylte akseptansekriterier og komplett Definition of Done.
> - Oppdater avhengige PR-baser og mine brancher etter merge. Kontroller ny CI og unngå konflikt med andre aktive arbeidsøkter.
> - Gjennomfør lokale prøveintegrasjoner når nytt arbeid blir tilgjengelig.
> 
> Ikke gjenta tidligere undersøkelser eller testing uten konkret behov.
> 
> ## 2. Etterprøving
> 
> Bruk ledig kapasitet til å ferdigstille praktiske testforberedelser og gjennomføre relevant automatisert verifikasjon.
> 
> Prioriter:
> 
> - Automatiser det som ikke uttrykkelig krever menneskelig kontroll i 2.4–2.6 og Story 1.4, inkludert F2–F8.
> - Undersøk C4-observasjonen mot det faktiske akseptansekriteriet. At det ikke er en regresjon, betyr ikke nødvendigvis at kravet er oppfylt.
> - Klargjør og gjennomfør NFR-6-målinger innenfor vedtatt metodikk.
> - Kontroller #23 mot min tidligere beslutning om 300 aktiviteter fordelt på 2025–2027 og 30 målinger i Edge og Chrome. Dersom innholdet samsvarer med godkjent metodikk, ferdigstill klargjøringen.
> - Ferdigstill praktiske forberedelser for C-5, SM-1, SM-4 og Story 3.10.
> - Oppdater SM-2-matrisen med faktisk verifiserte resultater.
> - Kontroller README, oppstartsprosedyre og innleveringsgrunnlag mot tilgjengelig implementasjon.
> 
> Gjenbruk eksisterende kontrollpakker, skript, testdata og dokumentasjon. Prioriter praktisk gjennomføring fremfor flere rapporter.
> 
> Behold eller klargjør testmiljøet på bc90898 slik at jeg kan fortsette mine manuelle kontroller umiddelbart når jeg kommer tilbake.
> 
> ## 3. Kritisk sti
> 
> Følg særlig opp Sebastians kjerneflyt 3.3b–3.8 og Elias sine gjenværende stories og review-rettelser.
> 
> Dersom nytt arbeid blir publisert, prioriter nødvendig review, integrasjon og testing av dette fremfor mindre viktige oppgaver.
> 
> Undersøk hvilke avhengigheter jeg kan bidra til å fjerne. Ikke overta andre gruppemedlemmers stories uten godkjenning.
> 
> ## 4. Fullmakt og begrensninger
> 
> Tidligere godkjente fullmakter gjelder fortsatt, med tillegg av merge-fullmakten ovenfor.
> 
> Ikke stopp for rutinemessige tekniske beslutninger. Parker forhold som krever menneskelig godkjenning, og fortsett med uavhengig arbeid.
> 
> Ikke endre vedtatte krav, arkitektur, testmetodikk eller eval-fasit. Ikke simuler menneskelige kontroller eller godkjenninger. Behold KI-logg #36 som Draft frem til min kontroll.
> 
> Ingen destruktive Git-operasjoner, endringer i andres aktive brancher eller ekstra betalt modellforbruk.
> 
> Følg BMAD og prosjektets arbeidsregler.
> 
> ## 5. Effektivitet
> 
> Arbeid selvstendig i omtrent to timer dersom det finnes nyttige oppgaver.
> 
> Prioriter fremdrift i denne rekkefølgen:
> 
> 1. Review, merge og fjerning av blokkeringer.
> 2. Integrasjon av ny funksjonalitet.
> 3. Faktisk automatisert verifikasjon.
> 4. Praktiske forberedelser til menneskelige kontroller.
> 5. Ferdigstilling av innleveringsgrunnlaget.
> 
> Ikke bruk kapasitet på passiv overvåking, dobbeltarbeid eller kosmetiske forbedringer. Gjennomfør git fetch ved naturlige overganger.
> 
> Hold logger og gjenopptakelsesfil oppdatert. Fortsett ved neste kvotenullstilling dersom automatisk gjenopptakelse er tilgjengelig.
> 
> Når jeg kommer tilbake, ønsker jeg én kort rapport med gjennomført arbeid, mergede og oppdaterte PR-er, testresultater, gjenværende blokkeringer, nødvendige beslutninger og en klargjort prosedyre for mine manuelle kontroller.
> 
> Ikke avslutt etter første oppgave. Fortsett så lenge det finnes verdifullt arbeid innenfor mandatet, men ikke konstruer oppgaver bare for å fylle tiden.
> 
> Start nå.

### Prompt 3

> Jeg blir utilgjengelig nå. Jeg ønsker minst 30 minutter med produktivt, selvstendig arbeid dersom det finnes relevante oppgaver. Ikke avslutt bare fordi eksisterende PR-er venter på menneskelig godkjenning.
> 
> Prioriter praktisk programmering, testing og ferdigstilling fremfor ytterligere statuskartlegging.
> 
> Gjennomfør følgende:
> 
> 1. Implementer rettelsen av skjermlesernavnet med [U] i Story 2.2 og 2.3 dersom dette følger direkte av vedtatte krav og ligger innenfor mitt ansvarsområde. Test, commit og push. Hvis rettelsen krever UX-godkjenning, klargjør den lokalt.
> 
> 2. Undersøk og utvikle konkrete løsningsforslag for demo-merket i toppfeltet og plasseringen av knappene ved lange merknader. Implementer og test forslagene i en isolert worktree. Behold dem klare for Sebastians vurdering uten å endre vedtatt UX.
> 
> 3. Gjennomfør NFR-6-verifikasjon så langt vedtatt metodikk tillater automatisering, inkludert testmengde, målinger, rådata og resultatberegning. Klargjør eventuelle gjenværende menneskelige kontroller.
> 
> 4. Gjennomgå Story 3.9 og 3.10 grundig. Implementer og test gjenstående tekniske oppgaver som ligger innenfor mitt ansvarsområde og ikke er avhengige av Sebastians klientflyt. Klargjør PR-ene så langt som mulig.
> 
> 5. Utvikle gjenbrukbare automatiserte ende-til-ende-tester for den sammenhengende brukerreisen, inkludert dokumentanalyse, aktivitetshåndtering, persistens og feilscenarioer. Gjennomfør det som allerede kan testes, og klargjør resten for integrasjon når klientflyten blir tilgjengelig.
> 
> 6. Undersøk om du kan forberede tekniske komponenter, test-fixtures, API-integrasjon eller integrasjonstester som reduserer arbeidet med 3.3b–3.8, uten å overta eller endre Sebastians aktive stories.
> 
> 7. Følg opp nye PR-er, commits og godkjenninger fra Elias og Sebastian. Review og merge der tidligere godkjente vilkår er oppfylt.
> 
> 8. Ferdigstill KI-loggutkastene, kravsporbarheten og nødvendige deler av innleveringsgrunnlaget.
> 
> Tidligere fullmakter gjelder fortsatt, inkludert commit, push, PR-klargjøring og merge av ferdig godkjente PR-er.
> 
> Dersom en oppgave er blokkert, gå direkte videre til neste. Undersøk om blokkeringene kan reduseres gjennom isolerte prototyper, tekniske forberedelser eller automatiserte tester.
> 
> Ikke endre vedtatte krav, arkitektur, testmetodikk eller eval-fasit. Ikke simuler menneskelig testing eller godkjenning. Ikke overskriv andre gruppemedlemmers arbeid.
> 
> Behold testmiljøet for mine manuelle kontroller.
> 
> Arbeid selvstendig i 30–120 minutter dersom det finnes produktivt arbeid. Ikke bruk tiden på passiv overvåking, gjentatte rapporter eller unødvendig testing.
> 
> Oppdater logger og gjenopptakelsesgrunnlag fortløpende, og presenter én samlet sluttrapport.
> 
> Start direkte med implementasjon.

## Hva KI leverte
- Pushet de to ventende loggcommitene på #36.
- Klargjorde manuell kontroll 2.4–2.6 med utvidet fiktiv testfil (den gamle kunne ikke prøve H1, H3, H4).
- Rettet en testfeil og avklarte C4: 24/24 i Edge og Chrome.
- Automatiske kontroller F2–F6 og H1–H4; fant at demo-merket bryter toppfeltet i F2.
- #23: kontrollert mot testplan 3.1, merket Ready, review bedt om.
- Opprettet og pushet `integrasjon/base-3-3b` (9062369), med konfliktløsninger fra tidligere prøvd integrasjon og samlet README-status.
- NFR-6-måleark, SM-2-oppdatering, meldingsutkast til Sebastian.

### Andre bolk (selvstendig arbeid)
- Forslag, bare lokalt (`forslag/ux-2x`): kategorikoden i skjermlesernavnet (2.2/2.3), demo-merket på to linjer, faste knapper i detaljvisningen.
- Ny reisetest av kjerneflyten gjennom API-et med fixtures (`test/e2e-kjerneflyt-api`, fc4ac55).
- 3.9: README avstemt mot `main` (f357a49). 3.10: axe-kontroll av kontrast og klikkmål (ikke ført i sjekklisten).
- NFR-6 foreløpig på 9062369: 30 målinger, høyeste 47,6 ms.
- Rettelser etter Elias' review: #17 (2806fb1), ført over til 2.5 (4427562); #18 (e3ebdc3); #20 (beskrivelse).
- Verifisert fasit v0.3 mot #35 (uten commit), teknisk review av #37, kommentarer publisert på #17, #35 og #37.
- Prøveintegrasjon med 4.1–4.4: 2214/2214 (fec6daf, lokal).

## Hva vi endret og hvorfor

Lars besluttet at modellinstruksjonen fryses før eval-fasiten publiseres, at UX-forslagene klargjøres for Sebastian, og at fasit v0.3 holdes uendret. KIs leveranser ble ikke endret manuelt.

## Testing
- Fellesbase: `npm run typecheck`, `npm test` (1832/1832), `npm run build`.
- Nettleserskript i `parallellspor-etterproving-2026-12-06/e2e-0712/` (`c4.mjs`, `visuelt-14.mjs`, `visuelt-2x.mjs`, `topp.mjs`).
- Ingen manuelle kontroller. Agentkjøringene teller ikke som det.

## Menneskelig kontroll
- Ikke utført ennå.

## Begrensninger
- Dokumentfilene i fellesbasen er flettet automatisk.
- F7 bare tilgjengelig navn; Narrator ikke prøvd.

## Avslutning: beslutninger, blokk 1 og avslutning av contexten

> Godt arbeid. Jeg beslutter følgende:
> 
> - Modellinstruksjonen skal fryses før den faglige eval-fasiten publiseres og brukes i evalueringen. Koordiner dette med Elias.
> - Klargjør UX-forslagene for Sebastian.
> - Behold eval-fasit v0.3 uendret.
> - Kontroller og push de ventende sesjonsloggcommitene dersom bare godkjente dokumentasjonsendringer følger med.
> 
> Jeg ønsker nå å gjennomføre de gjenstående menneskelige kontrollene så effektivt som mulig.
> 
> Kontroller tilgjengelig minne og stopp unødvendige testprosesser som tilhører dine egne avsluttede arbeidsoppgaver. Behold alle relevante filer, brancher og worktrees.
> 
> Start testserveren igjen og veiled meg gjennom de manuelle kontrollene i kompakte blokker. Unngå dobbeltarbeid mot tidligere verifikasjon, men behold alle obligatoriske menneskelige kontroller.
> 
> Etterpå tar vi KI-loggene, TEKNISK-03 og de formelle PR-reviewene.
> 
> Start blokk 1.

> Oppdater 90-GJENOPPTAKELSE.md med siste prosjektstatus, beslutninger, publiserte endringer, commits, testresultater og gjenværende blokkeringer.
> 
> Bevar den fullstendige kontrollpakken for de manuelle testene, inkludert testcommit bc90898, testdata, serveroppsett, forventede resultater og kjente avvik.
> 
> Dokumenter også hvilke KI-logger, reviews og beslutninger som venter på min godkjenning.
> 
> Kontroller at arbeidsgrunnlaget og sesjonsloggen er bevart. Ikke gjennomfør ytterligere implementasjon, testing eller GitHub-endringer.
> 
> Avslutt contexten.

KI førte frys-beslutningen i testplanen (63127c6), spurte Elias på #35, pushet forslag/ux-2x og sesjonsloggene, la fram blokk 1 og skrev gjenopptakelse og kontrollpakke. Ingen manuelle kontroller er utført.

## Oppfølging 2026-12-08

- Promptene er sammenlignet med transkriptet; de fem meldingene i økten er med.
- Manuelle kontroller er gjennomført senere (07.12 og K1–K6 08.12).
- Modellinstruksjonen ble frosset på `main` med #37. Fellesbasen er oppdatert siden, uten force push eller omskriving.
- Kontrollene i denne loggen (nettleserskript, foreløpig NFR-6, axe) er automatisert forhåndsverifikasjon. Formell kravverifikasjon, blant annet NFR-6, gjenstår.

