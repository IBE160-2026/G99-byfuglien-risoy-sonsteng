# 2026-12-02 — Story 1.5: spesifikasjon og uavhengig kontroll

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5) med `bmad-build`; ChatGPT som uavhengig kontrollagent
- **Kontrollert av:** Lars Tellef Risøy

## Oppgave

Avklare om Story 1.5 kan startes før Story 1.3, og lage en spesifikasjon som deler arbeidet i det som kan bygges nå og det som venter på 1.3.

## Prompt (ordrett)

Den første prompten under ble gitt etter en generell statusrapport fra KI-en og styrte arbeidet til vurderingen av Story 1.5.

> Vi avventer videre arbeid med testplanen og testdokumentene.
>
> Neste oppgave er Story 1.5 – Opprette aktivitet i skjema (`1-5-opprette-aktivitet-i-skjema`), som skal gjennomføres med bmad-build.
>
> Innhent relevant kontekst fra styrende prosjektfiler og kontroller:
>
> - Gjeldende story-status og akseptansekriterier.
> - Avhengigheten til Story 1.3.
> - Hvilke deler av Story 1.5 som eventuelt kan implementeres uavhengig av Story 1.3.
> - Risiko for overlapp eller konflikter med pågående arbeid fra øvrige gruppemedlemmer.
> - Anbefalt branch og fremgangsmåte.
>
> Gi en kort, begrunnet anbefaling om hvorvidt vi bør starte implementeringen nå.
>
> Avvent min beslutning før implementering.

> Godkjenner alternativ A.
>
> Opprett anbefalt branch fra origin/main og gjennomfør spesifikasjonsarbeidet med bmad-build for Story 1.5. Behold én formell story, men skill mellom implementering som kan gjennomføres nå, og integrasjon som avhenger av Story 1.3.
>
> Foreslåtte grensesnitt og ansvarsfordeling mot Story 1.3 skal behandles som foreløpige antakelser frem til de er avklart med Sebastian.
>
> Jeg tar dialogen med Sebastian.
>
> Avvent min godkjenning av spesifikasjonen før implementering.

> ChatGPT har gjennomført en uavhengig kontroll av spesifikasjonen mot samtlige 14 akseptansekriterier i Story 1.5.
>
> Konklusjon: KORRIGERING – avgrensede presiseringer før godkjenning. Hovedretningen, arkitekturen og delingen i del A og B støttes.
>
> **Beslutninger:**
> - Spørsmål 1: Alternativ A. Sperr Avbryt og Esc under pågående lagring, med synlig status.
> - Spørsmål 2: Alternativ A. Klientfrist på 30 sekunder, dokumentert som teknisk designbeslutning.
>
> **Kontrollfunn som skal følges opp:**
>
> 1. AC3: Spesifikasjonens datovelger avviker fra ordlyden i epics.md. Følg eksisterende akseptansekriterium om inneværende måned uten forhåndsvalgt dato.
> 2. AC11: Kontroller hvilke garantier PlanStore-køen faktisk gir dersom klienten avbryter ventingen før serverens skriveoperasjon er avsluttet. Ikke behandle timeout eller «ikke funnet» som bekreftet lagringsfeil. Sørg også for en avgrenset ventetid ved etterfølgende GET. Ikke innfør idempotensnøkler eller serverendringer.
> 3. AC5: Sikre testdekning for bevarte avsnitt i lagret aktivitet. Gjenbruk eksisterende servertester dersom de er tilstrekkelige.
> 4. AC12: Sikre testdekning for raske, gjentatte lagringstrykk.
> 5. AC13: Presiser Avbryt/Esc før lagring, under lagring og ved ukjent utfall.
> 6. AC14: Sikre testdekning for ren tekst i tittel, ansvarsområde og merknader.
> 7. Kontroller at årsaker til deaktiverte kontroller er tilgjengelige for skjermleser.
>
> Vurder kontrollfunnene kritisk. Ikke innfør nye funksjoner eller utvid scope. Dersom et funn allerede er tilstrekkelig ivaretatt, dokumenter dette fremfor å gjøre unødvendige endringer.
>
> Oppdater spesifikasjonen og dokumenter den uavhengige ChatGPT-kontrollen i samsvar med prosjektets logginstrukser.
>
> Rapporter kort hvordan funnene er håndtert, og avvent endelig godkjenning før implementering.
>
> Fortsett i gjeldende bmad-build-workflow, steg 2 – spesifikasjon. Behandle nedenstående som tilbakemelding fra menneskelig godkjenning og uavhengig LLM-as-a-Judge før spesifikasjonen fryses.
>
> Ikke start en ny workflow eller bruk bmad-correct-course med mindre du identifiserer et faktisk behov for å endre vedtatt planleggingsgrunnlag. Synliggjør i så fall behovet før videre arbeid.

> Godkjenn og stopp.
>
> Spesifikasjonen godkjennes, inkludert den dokumenterte restrisikoen ved ukjent lagringsutfall. ChatGPT har vurdert oppfølgingen av kontrollfunnene som tilfredsstillende.
>
> Sett spesifikasjonen til ready-for-dev i samsvar med bmad-build.
>
> Legg frem utkastet til KI-logg her for godkjenning før det lagres. Deretter ferdigstiller vi loggføring og commit.
>
> Ikke start implementeringen. Del A gjennomføres i en ny arbeidsøkt.

> Godkjenner KI-loggen med tre mindre tillegg:
>
> - Inkluder korrigeringsprompten som styrte deg tilbake til vurderingen av Story 1.5 etter den generelle statusrapporten, dersom den er tilgjengelig ordrett.
> - Dokumenter avviket der bmad-build ikke var registrert som skill, og at workflowfilene derfor ble fulgt direkte.
> - Dokumenter at spesifikasjonens lengde på ca. 5100 tokens mot anbefalte 1600 er bevisst akseptert for å ivareta kravdekningen.
>
> Deretter godkjenner jeg lagring av KI-loggen, ferdigstilling av sesjonsloggen, oppdatering av issues.md og commit som foreslått. Push også branchen til remote.
>
> Ikke start implementeringen.

## Hva KI leverte

- Vurdering av avhengigheter og konfliktrisiko, med anbefaling om å starte nå og ferdigstille etter 1.3.
- `_bmad-output/implementation-artifacts/epic-1-context.md` og `spec-1-5-opprette-aktivitet-i-skjema.md`: én story i del A og B, med testmatrise og foreløpige antakelser mot 1.3.

## Hva vi endret og hvorfor

- Etter ChatGPT-kontrollen: KI-ens egen tolkning av datovelgeren (åpne på inntastet dato) ble fjernet, fordi den avvek fra AC3.
- Lars besluttet at «Avbryt»/Esc sperres under lagring, og en klientfrist på 30 sekunder.
- Testmatrisen ble utvidet med frister, raske gjentatte trykk, «Avbryt»/Esc i tre tilstander, ren tekst i alle tre fritekstfeltene og tilgjengelige årsaker.
- Det ble ikke laget ny servertest for avsnitt (AC5); den eksisterende er tilstrekkelig.

## Testing

- `npm ci`, `npm test` (177 grønne) og `npm run typecheck` på `main` (fe0ebba) før spesifikasjonsarbeidet.
- `npx vitest run tests/server/activities.test.ts tests/server/json-store.test.ts tests/shared/tekst.test.ts`: 60 grønne.
- Engangsskript utenfor repoet mot den faktiske serveren: avbrutt `POST` stopper ikke skrivingen; senere `GET` venter på en skriving som ligger i køen; en `GET` behandlet før skrivekallet er lagt i køen, ser ikke aktiviteten, som lagres etterpå.
- `npm run build` er ikke kjørt. Ingen applikasjonskode er endret.

## Kontroll og avvik

- Avvik: `bmad-build` var ikke registrert som skill i økten (kallet ga «Unknown skill: bmad-build»; økten var startet i mappen over repoet). Claude Code rendret workflowen med `render_skill.py` slik `SKILL.md` angir, og fulgte workflowfilene direkte. Epic-konteksten ble kompilert uten underagent.
- Spesifikasjonen er ca. 5100 tokens mot anbefalt maksimum 1600. Lars har bevisst akseptert lengden for å ivareta kravdekningen.

- ChatGPT kontrollerte spesifikasjonen mot de 14 akseptansekriteriene. Claude Code har bare fått konklusjonen og funnene slik Lars gjenga dem over.
- Claude Code fant i tillegg at kravet i AC10 om at lagringsfeilmeldingen kan nås med tastatur og skjermleser, ikke var uttrykt i spesifikasjonen, og la det til.
- Restrisiko: etter utløpt frist kan en aktivitet i et smalt vindu bli lagret etter at hentingen viste «ikke funnet». Et nytt forsøk kan da gi duplikat.
- Lars godkjente spesifikasjonen 2026-12-02, inkludert restrisikoen, og opplyste at ChatGPT vurderte oppfølgingen av funnene som tilfredsstillende. Spesifikasjonen er satt til `ready-for-dev`; implementeringen er ikke startet.
