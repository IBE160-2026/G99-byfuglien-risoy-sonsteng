# 2026-12-08 — Code review av PR #13 (Story 1.3)

- **Deltakere:** Sebastian Byfuglien
- **KI-verktøy:** Claude Code (Claude Opus 5.5) i VS Code med `bmad-code-review` og fire reviewunderagenter (blind-hunter, edge-case-hunter, verification-gap, acceptance-auditor)
- **Kontrollert av:** Lars Tellef Risøy, 2026-12-10

## Oppgave

Uavhengig `bmad-code-review` av PR #13 (Story 1.3, Lars' branch `feat/1-3-arshjul`) i en fersk økt, i en egen review-worktree med detached HEAD på `66d6633`. Målet var å vurdere om PR-en kan godkjennes etter gruppens ferdigdefinisjon. Ingen kode eller prosjektfiler skulle endres.

## Prompt (ordrett)

1.
> Get-Location
> git status
> git rev-parse --short HEAD

2.
> npm ci

3.
> /bmad-code-review PR #13 (Story 1.3)

4.
> Go.
>
> Jeg godkjenner reviewgrunnlaget og oppstart av alle fire reviewerne.
>
> Gjenbruk tidligere gyldige reviewresultater ved triage. Unngå dobbeltarbeid, men ikke begrens reviewernes uavhengighet.
>
> Kontroller særskilt hvorfor spesifikasjonen allerede har status: done når formell Approve og enkelte verifikasjoner gjenstår. Vurder dette mot gruppens gjeldende ferdigdefinisjon.
>
> Husk også mine tidligere føringer om UX-beslutninger, testbevis, KI-logg, CI, typecheck, test og build.
>
> Presenter funn med alvorlighetsgrad, dokumentert begrunnelse og anbefalt håndtering.
>
> Svar på norsk bokmål.
>
> Ikke endre kode, spesifikasjoner eller sprintstatus. Ingen commits, push, Approve eller merge.
>
> Stopp ved neste menneskelige beslutningspunkt.

5.
> Mine beslutninger ved CHECKPOINT:
>
> **B1: Alternativ 2, med følgende presiseringer.**
>
> Disse UX-beslutningene ble tatt tidligere i dag, 08.12, og gjelder fortsatt:
>
> - M1–M7 godkjennes slik de står.
> - Fanetittelen skal være «Sambandet – Årshjul».
> - Projektorkontroll E1 utsettes til Story 3.10, med Lars som eier og status uverifisert.
> - Jeg opphever mitt tidligere tilleggsvilkår om projektorkontroll før Approve.
> - Automatisert funksjonell verifikasjon av A7 og A8 godkjennes som metode.
> - Selve testresultatene godkjennes først når de er etterprøvbare og gyldige for aktuell kode.
> - Formell NFR-6-verifikasjon gjenstår.
>
> **B2: Alternativ 1.**
>
> Jeg gjennomfører selv den manuelle kontrollen av årshjulet ved 1920 × 1080, med maksimert nettleservindu uten utviklerverktøy.
>
> Gi meg en konkret, trinnvis veiledning for denne kontrollen, inkludert hvordan vi registrerer viewport, skjermskalering, nettleserzoom og faktisk rulling uten at målingen påvirker resultatet.
>
> **Reviewfunn:**
>
> - R1: Godkjent rettelse. Dokumenter RED–GREEN ved å skjerpe testen før stubben korrigeres.
> - R2: Godkjent rettelse. Bevar tidligere testintensjon.
> - R3: Godkjent rettelse.
> - R4: Godkjent rettelse, inkludert nødvendig samsvar mellom spec og dokumentert kontrollstatus.
> - R5: Godkjent rettelse, forutsatt at årstallet fortsatt er tilgjengelig gjennom hjulets tilgjengelige navn.
> - U1: Godkjent utsettelse.
> - Øvrige utsatte og avviste funn: Jeg støtter triageringen basert på presentert begrunnelse.
>
> Statusforskjellen mellom spec og sprint-status tas til etterretning. Ikke start en egen correct-course-prosess for dette nå.
>
> Godkjenning av rettelsene er ikke et mandat til å endre Lars' branch.
>
> Vi arbeider fortsatt i en review-worktree med detached HEAD.
>
> Jeg skal arbeide mest mulig selvstendig denne uken. Skill derfor mellom:
>
> 1. Kontroller jeg kan gjennomføre selv nå.
> 2. Rettelser jeg kan overta dersom Lars gir mandat.
> 3. Forhold som faktisk krever Lars.
>
> Utarbeid en kort, kopierbar melding til Lars med nye reviewfunn og nødvendige rettelser. Ikke gjenta tidligere koordineringsmeldinger.
>
> Ta vare på reviewresultatene og mine faktiske beslutninger slik at de senere kan dokumenteres i KI-logg og relevante prosjektartefakter. Ikke rekonstruer manglende historiske logger som om de ble skrevet da arbeidet ble gjennomført.
>
> Ikke endre kode eller prosjektfiler i review-worktreen.
>
> Ingen commits, push, Approve eller merge.
>
> Start nå med veiledning for den manuelle kontrollen B2. Deretter avslutter vi denne reviewøkten og går videre med Story 3.3b dersom #13 fortsatt er blokkert.
>
> Minimer tokenbruk.

6.
> Vi avslutter nå reviewøkten for PR #13.
>
> Registrer mine faktiske resultater fra B2 i reviewnotatet utenfor repoet.
>
> R6 godkjennes som nødvendig rettelse, i tillegg til tidligere godkjente R1–R5.
>
> Bevar reviewfunnene, mine beslutninger, gjennomførte tester og gjenstående blokkeringer.
>
> Utarbeid et utkast til KI-logg for denne reviewøkten basert på faktiske prompter, funn og menneskelige beslutninger. Review og kvalitetssikring er relevant KI-bruk selv om ingen kode er endret.
>
> Klargjør også sesjonsloggen utenfor repoet dersom dette er nødvendig for å unngå commit på detached HEAD. Dokumentasjonen skal senere innarbeides på en egnet branch i samsvar med gruppens arbeidsregler.
>
> PR #13 skal ikke godkjennes før gjenstående kvalitetsporter er oppfylt.
>
> Ikke endre filer i repositoryet. Ingen commits, push, Approve eller merge.
>
> Jeg fortsetter nå med mitt eget arbeid på 3.3b i den eksisterende utviklingsmappen G99-byfuglien-risoy-sonsteng. Vi avventer ikke Lars før dette arbeidet starter.
>
> Avslutt med en kort statusrapport.

Underagentenes prompter fulgte malene i `.claude/skills/bmad-code-review/customize.toml` (`review_layers`), med stiene til diffen, påstandsfilen og spesifikasjonen satt inn.

## Hva KI leverte

- En diff `origin/main...66d6633` (27 filer, +2472/−27) og en påstandsfil (PR-teksten og commitene). Fire uavhengige reviewlag, og triage med kontroll av hvert funn i koden.
- **Funn:**
  - R1 (middels): DemoMerke-testen kjørte i feiltilstand fordi stubben svarte `activities` i stedet for `aktiviteter`. Feilen kom inn ved merge `ab3bedb` 5.12.
  - R2: svekket påstand om toppfeltet.
  - R3: to punkter for 4.2 under feil overskrift i `deferred-work.md`.
  - R4: punktet om fokusringen er ikke lukket etter den manuelle kontrollen, og specen sier fortsatt «ikke utført».
  - R5: årstallet i sentrum mangler `aria-hidden`.
  - R6: fanetittelen avviker fra beslutningen.
  - U1 (utsatt): året leses ved å klippe datostrengen i `App.tsx`.
  - 10 funn avvist med begrunnelse.
- **Forklaring av spec `done` mot sprint `review`:** `bmad-build` steg 5 setter `done` i specen automatisk. `sprint-status.yaml` er styrende, og storyen er ikke ferdig etter ferdigdefinisjonen i `AGENTS.md` fordi Approve, manuelle kontroller og KI-logg mangler.
- Trinnvis veiledning for den manuelle kontrollen B2 ved 1920 × 1080. Viewport, skalering og zoom ble målt med utviklerverktøyet i eget vindu, etter den visuelle kontrollen.
- Fordeling av arbeidet: det Sebastian kan gjøre selv, det som krever mandat fra Lars, og det som krever Lars. I tillegg et utkast til melding til Lars.
- Reviewnotat, dette utkastet og et utkast til sesjonslogg, alle utenfor repoet.

## Hva vi endret og hvorfor

*Skrevet av Sebastian med bistand fra ChatGPT, gjennomgått og godkjent av ham (innlimt 10.12.2026, uendret). Dette er hans beslutninger, ikke KI-arbeid.*

Jeg valgte å gjennomføre en uavhengig code review av Lars' implementasjon for å bidra til kvalitetssikring og integrasjon. Jeg prioriterte konkrete funn knyttet til akseptansekriterier, testkvalitet, tilgjengelighet og dokumentasjon fremfor kosmetiske forbedringer. Jeg skilte mellom funn som kunne rettes direkte, forhold som krevde menneskelige beslutninger og forhold som kunne utsettes. Jeg lot Lars beholde eierskapet til sin egen branch og gjennomførte ingen uautoriserte kodeendringer, godkjenninger eller merger. B2 er ikke dokumentert som gjennomført, og jeg vil derfor ikke registrere kontrollen som bestått.

### Dokumentert av KI om beslutninger og avgrensninger (tidligere tekst, uendret; ikke Sebastians egen ordlyd)

- Sebastian tok beslutningene B1 (alternativ 2 med presiseringer) og B2 (alternativ 1, kontrollen utføres selv). Han godkjente R1–R6 og U1, og støttet resten av triagen.
- Workflowens steg som ville ha skrevet funn til specen og `deferred-work.md` og satt storyen til `in-progress`, ble ikke utført, etter Sebastians instruks om ikke å endre filer eller status.
- Godkjenningen av rettelsene er ikke et mandat til å endre Lars' branch. Ingen rettelser er gjort.
- `sesjonslogg`-skillen ble ikke kjørt i repoet, fordi den committer og worktreen sto på detached HEAD. Et utkast ble skrevet utenfor repoet.

## Testing

Kjørt i review-worktreen på `66d6633` 2026-12-08:
- `npm ci`: 227 pakker, 0 sårbarheter. Installasjonsskriptet til esbuild ble ikke kjørt (`allowScripts`), uten følger for bygget.
- `npm run typecheck`: ingen feil.
- `npm test`: 961 av 961 tester besto (50 filer).
- `npm run build`: bygget uten feil.
- CI på `66d6633` (Node 24 og 26): grønn, lest med `gh pr checks 13`.

Ikke testet av KI:
- Manuell kontroll B2: **ikke dokumentert eller bekreftet gjennomført** (registrert av Lars 2026-12-10; ingen resultater er oppgitt i noen kilde, og den er ikke registrert som bestått).
- Påstandene fra reviewlagene ble verifisert ved å lese koden. Det ble ikke gjort mutasjonstester.

## Kontroll og avvik (valgfri)

- Reviewen ble kjørt i en fersk økt av et annet gruppemedlem enn story-eieren, slik `AGENTS.md` krever. Reviewlagene hadde ikke tilgang til øktens kontekst.
- Tidligere resultater (review 3.12, manuell kontroll 6.12) ble gjenbrukt i triagen. Funn som allerede var utsatt eller avvist, ble ikke tatt opp på nytt.
- R1 ble funnet uavhengig av tre lag, og bekreftet i `shared/api.ts:60`.
- KI fant ingen tidligere føringer fra Sebastian lagret fra før økten. Kravene ble derfor vurdert mot `AGENTS.md`.
- Ved øktslutt ba Sebastian om at resultatene fra B2 skulle registreres, men ingen resultater var oppgitt i økten. De er ikke fylt inn.
