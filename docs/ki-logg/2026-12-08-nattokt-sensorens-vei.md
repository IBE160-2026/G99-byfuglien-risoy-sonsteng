# 2026-12-08 — Nattøkt: sensorens vei, tilgjengelighet og integrasjon

- **Deltakere:** Lars Tellef Risøy (ga oppdraget; ikke til stede under arbeidet)
- **KI-verktøy:** Claude Code, Claude Sonnet 5.5
- **Kontrollert av:** Lars Tellef Risøy, 2026-12-09 (godkjent med presiseringer)

## Oppgave

Bringe Sambandet v1 nærmere innlevering: Story 3.9 og 3.10, integrasjonstesting, kravverifikasjon og overlevering.

## Prompt (ordrett)

> ❯ # Nattøkt 08.–09.12.2026 – Sambandet v1
>
>   ## Oppdrag og intensjon
>
>   Arbeid selvstendig gjennom natten for å bringe Sambandet v1 så nær innleveringsklar tilstand som mulig.
>
>   Ferdigstill stories der det er mulig, og gjennomfør mest mulig av det gjenstående arbeidet på øvrige stories. Prioriter faktisk implementasjon, integrasjon, feilretting og oppfyllelse av akseptansekriterier.
>
>   Vi har allerede brukt betydelig kapasitet på review, testing og dokumentasjon. Gjennomfør obligatorisk kvalitetssikring, men unngå overlappende reviews, gjentatte tester og rapportproduksjon som ikke bidrar til ferdigstilling.
>
>   Jeg er ikke tilgjengelig før i morgen tidlig.
>
>   ## Kontekst og koordinering
>
>   Les først CLAUDE.md, AGENTS.md og:
>
>   - `C:\IBE160 - Programmering med KI\nattarbeid-2026-12-08\90-OVERLEVERING.md`
>   - `C:\IBE160 - Programmering med KI\nattarbeid-2026-12-08\KONTROLL-KVELD.md`
>
>   Verifiser faktisk Git/GitHub-status. Hent øvrig kontekst fra relevante prosjektartefakter ved behov.
>
>   Bruk separate worktrees og unngå konkurrerende arbeid.
>
>   En annen context håndterer eksisterende KI-logger, #49, #22, #23, #42, review av #46–#48, publisering av eval-fasit og formell ferdigstilling av tidligere arbeid. Ikke dupliser dette.
>
>   Sebastian arbeider med 3.3b–3.7b. Elias har ansvar for Epic 4 og koordinerer 3.8 med Sebastian. Elias rapporterer at #46–#48 er pushet med grønn CI, men har nådd forbruksgrensen. Ikke forutsett ytterligere leveranser fra ham i natt.
>
>   Utnytt nye leveranser og integrasjonsmuligheter etter hvert som de blir tilgjengelige.
>
>   ## Prioriteringer
>
>   Arbeidsrekkefølgen er veiledende. Prioriter til enhver tid det som bringer hele produktet nærmest ferdigstillelse.
>
>   ### P1 – Ferdigstill stories
>
>   Prioriter særlig Story 3.9 og 3.10. Gjennomfør gjenstående implementasjon, testing og obligatoriske BMAD-workflows.
>
>   For stories med eksterne avhengigheter skal alt tilgjengelig, uavhengig arbeid gjennomføres.
>
>   **Story 3.9 – Sensorens vei**
>
>   - Gjør sensor selvhjulpen gjennom en tydelig norsk README.
>   - Bruk demo-modus som primær demonstrasjonsvei uten API-nøkkel. Forklar vanlig modus separat.
>   - Verifiser installasjon og oppstart fra ren klone.
>   - Ferdigstill nødvendige testdokumenter og forbered C-5.
>   - Ikke innfør nye teknologier eller installasjonsmekanismer uten nødvendig godkjenning.
>
>   **Story 3.10 – Tilgjengelighet**
>
>   - Følg opp tidligere utsatte tilgjengelighetsfunn.
>   - Rett reelle problemer med tastaturnavigasjon, fokus, tilgjengelige navn, kontrast, zoom og layout.
>   - Gjenbruk eksisterende testbevis, inkludert bestått K1–K6.
>   - Forbered nødvendige menneskelige kontroller av Narrator og projektor.
>   - Ikke redesign applikasjonen eller utvid scope.
>
>   ### P2 – Systemintegrasjon og feilretting
>
>   Gjennomfør risikobasert testing av den samlede applikasjonen i isolerte integrasjonsmiljøer.
>
>   Prioriter hele brukerflyten fra opprettelse og administrasjon av aktiviteter til dokumentanalyse, gjennomgang av KI-forslag, godkjenning, forkasting og lagring.
>
>   Utnytt tilgjengelige leveranser fra Sebastian og Elias, også før formell merge dersom isolert prøveintegrasjon er hensiktsmessig.
>
>   Rett bekreftede feil innenfor mitt ansvarsområde. For feil utenfor mitt mandat, dokumenter reproduksjon og anbefalt rettelse slik at ansvarlig gruppemedlem kan følge opp.
>
>   ### P3 – Kravverifikasjon og sluttesting
>
>   Gjennomfør gjenstående tilgjengelig kravverifikasjon i samsvar med testplanen.
>
>   - Prioriter uverifiserte akseptansekriterier, dataintegritet, sikkerhet og integrasjonsrisiko.
>   - Gjennomfør tilgjengelige deler av NFR-6 etter vedtatt metode: 300 fiktive aktiviteter, 10 kalibreringsmålinger og 30 formelle målinger i Edge og Chrome. Formelle målinger krever at alle vedtatte testforutsetninger er oppfylt.
>   - Ferdigstill forberedelser til C-5 og SM-1–SM-4.
>   - Klargjør nødvendige menneskelige kontroller slik at de kan gjennomføres direkte i morgen.
>
>   Ikke erstatt obligatorisk menneskelig verifikasjon med automatiserte tester.
>
>   ### P4 – Øvrig ferdigstillingsarbeid
>
>   Når ovennevnte arbeid er gjennomført eller blokkert, identifiser selv annet produktivt arbeid innenfor mitt ansvarsområde.
>
>   Prioriter gjenstående stories, konkrete krav og mangler mot sensorveiledningen og innleveringskravene.
>
>   Klargjør relevant faktagrunnlag til refleksjonsrapporten, men ikke skriv personlige refleksjoner på våre vegne.
>
>   ## Beslutninger og fullmakter
>
>   Jeg beslutter følgende:
>
>   - Du kan selv ta ordinære tekniske beslutninger innenfor vedtatt arkitektur, krav og ansvarsområde.
>   - Du kan gjennomføre entydige mindre UX-presiseringer innenfor vedtatte designrammer.
>   - Du kan rette bekreftede feil i felleskomponenter innenfor mitt mandat, med nødvendig koordinering.
>   - Du kan rette relevante reviewfunn og avvise irrelevante funn med kort faglig begrunnelse.
>   - Du kan selv godta entydige tekniske og dokumentasjonsmessige løsninger dersom de er i samsvar med prosjektkravene og du ikke har vesentlig usikkerhet.
>   - Eksisterende fullmakter til implementasjon, testing, konfliktløsning, commits, push og PR-opprettelse på egne brancher videreføres.
>
>   Følg BMAD, TDD, Definition of Done og obligatoriske kvalitetsporter. Gjenbruk gyldige reviews og testbevis. Avgrens etterkontroll til faktiske endringer der prosjektreglene tillater det.
>
>   Mine forhåndsbeslutninger erstatter ikke obligatoriske menneskelige checkpoints eller formelle godkjenninger.
>
>   Ingen direkte push til main, destruktive Git-operasjoner, uautoriserte merger, endringer på andres brancher, uautoriserte kravendringer, betalte modellkjøringer, ekte forsvarsdokumenter eller ekstra betalt KI-forbruk.
>
>   Bevar frosset systeminstruksjon og faglig eval-fasit. Ikke sett stories til done før samtlige ferdigstillingskrav er oppfylt.
>
>   ## Selvstendig arbeidsform
>
>   Ikke stopp hele nattøkten for å stille spørsmål.
>
>   Dersom du er usikker, mangler fullmakt eller møter et obligatorisk menneskelig stoppunkt, skal du klargjøre beslutningsgrunnlaget, gi en anbefaling, parkere oppgaven og fortsette med annet arbeid.
>
>   Samle nødvendige beslutninger til i morgen. Ikke be om avklaringer du selv kan foreta innenfor mandatet.
>
>   Bruk Sonnet Medium til teknisk arbeid og Low til rutinemessige oppgaver der dette er tilgjengelig. Hent kontekst ved behov, bruk ferske contexts der BMAD krever det, og unngå unødvendige underagenter.
>
>   Ta hensyn til at parallelle contexts deler kvote og maskinressurser.
>
>   ## Dokumentasjon og overlevering
>
>   Bruk følgende arbeidsmappe:
>
>   `C:\IBE160 - Programmering med KI\nattarbeid-2026-12-09`
>
>   Bevar fremdriftslogg, testbevis, beslutningsgrunnlag og KI-loggutkast.
>
>   KI-loggen skal følge gjeldende mal og inneholde faktiske prompter, leveranser, beslutninger, endringer, testresultater, prosessavvik og relevante commits. Kontroller loggen mot transkript og Git-historikk. Rett entydige dokumentasjonsmangler selv, men behold obligatorisk menneskelig godkjenning åpen.
>
>   Lever en kort morgenrapport med:
>
>   - Ferdigstilte stories og konkret fremdrift på øvrige stories.
>   - PR-er, commits, testbevis og integrasjonsstatus.
>   - Rettede feil og gjenstående blokkeringer.
>   - Nødvendige menneskelige kontroller og godkjenninger.
>   - Samlet beslutningsliste med anbefalinger.
>   - Prioritert restarbeid.
>
>   Skill tydelig mellom implementert, verifisert, godkjent, merget og formelt ferdigstilt.
>
>   ## Suksesskriterier
>
>   Suksess måles i ferdigstilte stories, fungerende funksjonalitet, oppfylte krav, rettede feil og fjernede blokkeringer – ikke antall reviews, rapporter eller testkjøringer.
>
>   Fortsett selvstendig så lenge produktivt arbeid gjenstår innenfor mandatet og tilgjengelige ressurser tillater det. Ikke vent passivt på nye leveranser eller utfør arbeid bare for å fylle natten.
>
>   Sikre kontrollert overlevering ved kvote- eller kontekstbegrensninger.
>
>   Start direkte med nødvendig kontekstinnhenting og gjennomføring.

Økta ble avbrutt av bruksgrensen og fortsatt med den automatiske meldingen: «Your claude.ai usage limit has reset. Continue the task you were working on when the limit was reached; do not repeat work that is already complete.»

## Hva KI leverte

- PR #30 (3.9): flettet `main`, bygget opp README med sensorens vei, teknisk forkontroll fra ren klone (`077c765`, `9790418`, `cd66489`).
- PR #31 (3.10): flettet `main`, oppdaterte sjekklisten med utsatte skjermleserfunn og kort runde (`76d9749`, `91542fa`).
- PR #51 (nytt, utkast): SM-1-oppgaver, SM-4-opplegg, SM-2-kryssliste (`c5cbc6d`).
- Lokalt: integrert bygg `1425485`, nettleserprøve, foreløpig NFR-6-måling, startskript for kalibrering, morgenrapport og faktagrunnlag.
- Ingen produktkode endret.

## Hva vi endret og hvorfor

Ingen menneskelig gjennomgang ennå. Agentens egne valg: ingen kodeendring for vannrett rulling ved 960 px (bevisst minstediameter) eller axe-funnet på månedsnavnene (historisk vurdering: lav alvorlighet, ingen endring anbefalt; skal etterprøves målrettet mot gjeldende krav, se Åpne forhold); `bmad-code-review` av #45 ikke startet (annen eier, menneskelig checkpoint).

## Testing

**Lokalt gjennomført av KI:** typecheck, `npm test`, `npm run build`, ren klone av 3.9, `npm run demo`, `POST /api/analyze`, nettleserprøve med axe og foreløpig NFR-6.
**CI-status avlest fra GitHub (ikke kjørt av KI):** grønn på #30, #31 og #51 (morgenrapporten).

- Integrert bygg: `npm run typecheck`, `npm test` (2308/2308), `npm run build` grønne.
- Ren klone av 3.9: `npm ci`, typecheck, `npm test` (2196/2196), `npm run demo`, `POST /api/analyze` med sju testdokumenter.
- Playwright i hodeløs Edge med axe: opplasting og forkasting; ingen brudd i F6, F7 eller dialogen.
- NFR-6, automatisk og ukalibrert, Edge og Chrome: alle under 1 s.
- Ikke testet: Node 26 lokalt, Narrator, projektor, formell NFR-6, ekte språkmodell.

## Kontroll og avvik

- Ingen review er kjørt på endringene. `bmad-build` ble ikke brukt for dokumentendringene i 3.9 og 3.10.
- KI-logg mangler menneskelig godkjenning.

## Menneskelig kontroll 2026-12-09

Lars Tellef Risøy kontrollerte og godkjente loggen 2026-12-09 med presiseringer.

## Åpne forhold

- Axe-funnet `label-content-name-mismatch` på hjulets 12 måneder skal etterprøves målrettet mot gjeldende krav; lav alvorlighet er ikke i seg selv grunnlag for å avvise det.
- Ingen review og ingen `bmad-code-review` er kjørt på #30, #31 eller #51; `bmad-build` ble ikke brukt for dokumentendringene i 3.9 og 3.10.
- Menneskelige kontroller gjenstår: Narrator, projektor, formell NFR-6, ekte språkmodell, Node 26 lokalt.
- #45 mangler `bmad-code-review` og Approve.

