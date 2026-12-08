# 2026-12-06 — Story 4.4: evalueringsverktøy (npm run eval)

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5); i tillegg en autonom Claude Code-økt natt til 7.12 i samme arbeidstre
- **Kontrollert av:** Elias Wahlquist Sønsteng (godkjent 2026-12-07)

## Oppgave

Lage verktøyet som måler KI-kvaliteten mot fasit (Story 4.4), som grunnlag for SM-3 og modellvalg. I samme økt ble PR #17 reviewet.

## Prompt (ordrett)

> Vi starter en ny, ren økt søndag 6.12. Gjør følgende steg for steg:
>
> 1. Kjør git fetch og sjekk oppdatert status på main, åpne og nylig mergede PR-er (#8–#10, #12–#17, #32, #34 og eventuelle nye PR-er fra Lars/Sebastian) samt reviewstatus og CI.
> 2. Hvis PR #17 (Story 1.6) eller en annen klar PR fra Lars/Sebastian mangler uavhengig review: kjør bmad-code-review mot dens faktiske base og vis meg funnene før noe postes på GitHub.
> 3. Gå deretter videre til Story 4.4 (Måling av KI-kvalitet mot fasit / evalueringsverktøyet) fra feat/4-2-tidsgrense-retry (opprett branch feat/4-4-evalueringsverktoy fra feat/4-2-tidsgrense-retry).
> 4. Les relevante deler av epics.md, ARCHITECTURE-SPINE.md, _bmad/custom/bmad-build.toml og Lars' vedtatte eval-oppsett (TEST-01–04, 5 kjøringer per dokument/modell, adskilt dokumenthash og normalisert teksthash, samt sjekk om Lars har pushet fasitfiler). Skriv specen for Story 4.4 og STOPP ved CHECKPOINT 1 slik at jeg kan godkjenne den før du skriver tester (TDD / G4) og produksjonskode. Ikke push eller post noe på GitHub uten mitt klarsignal.

Senere i økten, i rekkefølge: «fortsett», «Godkjenn og fortsett» (CHECKPOINT 1), «hva mener du med månedlig forbruksgrense? [...]» og «Jeg fullfører». Valg på spørsmålskort: «Bare kode og tester», «Ja, kjør subagentene», «A: Skriptet kobler selv», «A: Begge påkrevd», «A: Utsett begge», «Behold hele specen».

Nattøktens prompt er ikke gjengitt her.

## Hva KI leverte

Spec for 4.4, tester, `scripts/eval.ts`, `scripts/eval/`, en valgfri `onBruk`-hook i `server/adapters/anthropic/index.ts`, `eval` i `package.json`, README-avsnitt og `eval-rapporter/.gitkeep`. Review av PR #17 med fire reviewlag (ingenting postet). Detaljer: sesjonsloggen `.logs/elias-wahlquist-sonsteng/986-2026-12-07-09-58-00-story-4-4-evalueringsverktoy.md`.

## Hva vi endret og hvorfor

Elias valgte ved CHECKPOINT 1 at eval-skriptet kobler pipelinen selv (dokumentert unntak fra regelen om `server/main.ts`), og at fasiten har både `filhash` og `teksthash`. Nattøkten skrev om `scripts/eval/fasit.ts` og committet koden mens den interaktive økten arbeidet; omskrivingen er beholdt. Rapporten ble rettet 7.12 fordi den ikke viste forslag og fasit side om side og ikke beskrev matchingen.

## Testing

Test først: testene var røde før modulene fantes, og de 6 rapporttestene fra 7.12 var røde før rettelsen. Testen som sammenligner eval med `POST /api/analyze` ble skrevet etter koden. 7.12: `npm run typecheck`, `npm test` (723 tester) og `npm run build` grønne; `npm run eval` uten nøkkel ga kode 1 og norsk melding. En eksempelrapport med falsk modell ble lest. Ikke testet mot ekte modell eller ekte fasit. CI er ikke kjørt.

## Kontroll og avvik

To KI-økter skrev i samme arbeidstre samtidig, noe som ble oppdaget da `fasit.ts` endret seg. Story 4.4 har ikke hatt uavhengig code review. Ingen fasitfil er pushet, så første akseptansekriterium er ikke oppfylt.

## Tillegg 2026-12-07: nattøktens prompt og en rettelse

**Kontrollert av Elias Wahlquist Sønsteng (godkjent 2026-12-07).** Tillegget er skrevet av Claude Code etter review av PR #35.

**Rettelse:** `eval-rapporter/.gitkeep` fantes fra før og er ikke levert i denne økten.

**Nattøktens prompt (ordrett, hentet fra den lokale økthistorikken 2026-12-07):**

````text
Nattøkt – teknisk ferdigstilling av Sambandet v1

1. Hensikt
Jeg ønsker at du gjennomfører en omfattende, selvstendig nattøkt med mål om å ferdigstille mest mulig av mitt tekniske ansvarsområde i Sambandet v1, redusere gjenværende risiko og klargjøre prosjektet for integrasjon, testing og innlevering.
Jeg vil ikke være tilgjengelig for løpende avklaringer. Arbeid derfor selvstendig innenfor mandatet nedenfor.

VIKTIG DRIFTSREGEL FOR AUTONOM NATTKJØRING:
- Du skal ALDRI stoppe og vente på brukerinput, godkjenning av spec (CHECKPOINT 1) eller svar på interaktive spørsmålskort (ikke kall AskUserQuestion eller tilsvarende verktøy som blokkerer på svar fra bruker).
- Når en BMAD-workflow normalt ville stoppet ved CHECKPOINT 1 eller stilt et avklaringsspørsmål: velg det mest arkitekturkonforme og anbefalte alternativet selv, merk beslutningen tydelig med [SELVSTENDIG GODKJENT – KREVER ETTERKONTROLL] i spec, arbeidslogg og 02-BESLUTNINGSPUNKTER.md, og gå direkte videre til tester (TDD) og implementering.
- Ikke vent på ekstern CI eller menneskelig review; arbeid lokalt på isolerte brancher og worktrees.

2. Oppstart
Les CLAUDE.md, AGENTS.md og relevant prosjektgrunnlag.
Gjennomfør git fetch og kartlegg:
- Gjeldende Git- og GitHub-status, åpne PR-er, CI og reviews (inkludert mine eksisterende PR-er #8, #9, #10, #32 og #34, samt lokalt påbegynt branch feat/4-4-evalueringsverktoy).
- Status for mine stories og deres avhengigheter.
- Nye endringer og beslutninger fra Lars og Sebastian.
- Gjenværende arbeid og kritisk sti frem mot innlevering.
- Tidligere arbeid med eval-fasit, tekniske avklaringer og eventuell kontroll i Gemini.
Bruk nyeste relevante prosjektgrunnlag, også fra åpne PR-er. Skill mellom godkjente beslutninger og forslag.
Opprett en prioritert arbeidsplan og gå direkte videre til gjennomføring. Ikke gjenta arbeid som allerede er tilstrekkelig gjennomført.

3. Prioriterte arbeidsområder

A – Teknisk ferdigstilling av eval-fasit
Lars har faglig godkjent eval-fasit v0.3 med 91 aktiviteter fordelt på fire dokumenter og 29 faglige beslutninger (F1–F29).
Bruk overleveringsgrunnlaget fra Lars, tidligere tekniske undersøkelser og eventuelle Gemini-resultater.
Ferdigstill de tekniske avklaringene knyttet til:
1. Entydig utledede datoer.
2. Alternative verdier og separat vurdering av feltstatus.
3. D24 og ugyldig datoperiode.
4. JSON-format og kompatibilitet.
5. Tekstnormalisering, teksthasher og kildeankre.
6. Informasjonstap i vedlegg A, TEST-03.
7. C15 og alternative éndagsperioder.
Implementer tekniske løsninger der disse følger av vedtatte krav og ligger innenfor mitt ansvarsområde.
Klargjør fasiten for teknisk låsing og bruk i eval-verktøyet. Gjennomfør mekanisk validering og integritetskontroll før og etter arbeidet.
Teknisk format kan tilpasses dersom det faglige innholdet bevares og dette kan dokumenteres. Faglige eller metodiske endringer krever godkjenning fra Lars.

B – Story 4.4 og SM-3
Ferdigstill evalueringsverktøyet i henhold til gjeldende akseptansekriterier, arkitektur og vedtatt SM-3-metodikk i testplanens §7.1 og §7.2 (bygg videre på eksisterende spec-utkast og branch feat/4-4-evalueringsverktoy dersom denne finnes lokalt, uten å endre åpne PR-brancher for 3.1–3.3a, 4.1 eller 4.2).
Prioriter:
- Integrasjon med applikasjonens faktiske analysepipeline (uten å skape unødige merge-konflikter mot server/main.ts i åpne PR-er; dokumenter eventuelt arkitekturunntak tydelig og verifiser med test at API og eval bruker samme pipeline).
- Matching og skåring mot fasit.
- Alternative verdier, datoer, feltstatus og kanttilfeller.
- Feilhåndtering, variasjon, tidsmåling, tokenforbruk og kostnadsberegning.
- Etterprøvbare rapporter.
- Automatiserte tester uten API-nøkkel eller nett (bruk deterministiske test-/mock-adaptere; ANTHROPIC_API_KEY er ikke tilgjengelig lokalt i natt).
Klargjør et komplett kjøregrunnlag for faktiske modellkjøringer, inkludert kommandoer, konfigurasjon, omfang og kostnadsgrunnlag.
Ikke velg modell eller gjennomfør betalte kjøringer uten uttrykkelig godkjenning.

C – Story 4.3 og øvrige egne stories
Ferdigstill Story 4.3 om robusthet mot ubetrodd innhold og prompt injection på egen isolert feature-branch (med utgangspunkt i nyeste relevante grunnlag fra Epic 4, og også verifiserbar uten live API-nøkkel).
Gjennomgå deretter mine øvrige stories:
- Lukk relevante review-funn.
- Ferdigstill manglende implementasjon.
- Kontroller akseptansekriterier.
- Gjennomfør nødvendige tester og regresjonskontroller.
- Klargjør storyene for review og integrasjon.
Prioriter tekniske avhengigheter som blokkerer andre gruppemedlemmer eller prosjektets kritiske sti.

D – Teknisk integrasjon og kvalitetssikring
Gjennomfør lokale prøveintegrasjoner av relevante stories i isolerte worktrees (f.eks. under /tmp/ eller utenfor hovedarbeidstreet, og rydd opp midlertidige worktrees på en trygg måte eller dokumenter dem tydelig).
Undersøk merge-rekkefølge, konflikter, API-kontrakter, delte typer, valideringsregler og avhengigheter.
Gjennomfør en målrettet teknisk kvalitets- og sikkerhetskontroll. Prioriter reelle funksjonsfeil, sikkerhetsproblemer, dataintegritet, feilhåndtering og kravoppfyllelse fremfor kosmetiske forbedringer.
Kjør relevante tester, typecheck og build. Dokumenter hvilke commits som faktisk er testet.
Identifiser og dokumenter eventuelle feil i andre gruppemedlemmers arbeid, men ikke overta deres stories eller endre deres aktive brancher.

E – PR-klargjøring og etterprøving
Klargjør mine stories og PR-er for menneskelig review.
For hver story skal det fremgå:
- Implementasjonsstatus.
- Oppfylte og gjenstående akseptansekriterier.
- Faktiske testresultater.
- Branch og commit.
- Åpne funn og beslutninger.
- Avhengigheter og gjenværende godkjenningsvilkår.
Utarbeid et teknisk verifikasjonsgrunnlag som Lars kan bruke i sin samlede SM-2-matrise. Ikke dupliser hans testplanarbeid.
Utarbeid korte meldinger til Lars og Sebastian med relevante resultater, avklaringer, reviewbehov og anbefalt merge-rekkefølge (ren tekst uten Markdown-tegn som ** eller # i selve meldingsutkastene til gruppechatten).

4. Fullmakt og beslutningsnivå
Du har fullmakt til å gjennomføre BMAD-workflows, implementere mine stories, teste, feilsøke, foreta rutinemessige tekniske valg, opprette lokale brancher og worktrees, prøveintegrere og committe eget arbeid lokalt.
Bruk følgende kontrollnivåer:
- FORTSETT: Arbeid innenfor vedtatte rammer. Gjennomfør selvstendig.
- REVIEW: Gjennomfør eller klargjør arbeidet, men merk det for min etterfølgende kontroll.
- BESLUTNING: Forhold som krever menneskelig godkjenning, gruppevedtak eller avklaring med fagansvarlig. Dokumenter problemstillingen, alternativer og anbefaling.
Dersom et punkt krever beslutning, parker det og fortsett med uavhengige oppgaver. Ikke stopp hele nattøkten.
Følg BMAD, TDD og prosjektets etablerte arbeidsregler. Gjennomfør kodegjennomgang i separat, fersk context der workflowen krever det (bruk én målrettet gjennomgang fremfor mange tunge parallelle underagenter slik at tokenkvoten rekker gjennom hele nattøkten).

5. Begrensninger
- Ikke endre den faglig godkjente eval-fasiten eller originaldokumentene.
- Ikke tilpass fasit eller evalueringsmetodikk etter modellresultater.
- Ikke endre vedtatte krav, arkitektur eller MVP-scope uten nødvendig godkjenning og correct-course-prosess.
- Ikke overta andre gruppemedlemmers stories.
- Ikke overskriv eksisterende arbeid eller rør commits på eksisterende åpne PR-brancher (#8, #9, #10, #32, #34) med mindre det gjelder isolerte review-fikser på riktig branch som tydelig loggføres.
- Ingen destruktive Git-operasjoner (ingen reset --hard, push --force, branch -D eller sletting av ucommittet arbeid).
- Ingen push, merge eller commits direkte på main (hold alt nytt arbeid i natt lokalt på egne feature-brancher uten å pushe til GitHub, slik at jeg kan godkjenne før push).
- Ingen manuell endring av story-status.
- Ingen simulert menneskelig godkjenning.
- Ingen betalte modellkjøringer uten godkjenning.
- Ingen ekte eller sensitive dokumenter fra Forsvaret.
- Ingen unødvendig refaktorering eller dokumentasjon.
Skill mellom lokal verifikasjon, GitHub CI, KI-assistert review og menneskelig godkjenning.

6. Arbeidslogg og kontinuitet
Opprett en separat mappe utenfor repository (på samme nivå som repoet, i ~/nattarbeid-elias-2026-12-06/):
~/nattarbeid-elias-2026-12-06/
Mappen skal minimum inneholde:
- 00-STATUS-OG-ARBEIDSPLAN.md
- 01-ARBEIDSLOGG.md
- 02-BESLUTNINGSPUNKTER.md
- 90-GJENOPPTAKELSE.md
- 99-SLUTTRAPPORT.md
- kontrollresultater/
- ki-logg-utkast/
Opprett øvrige filer og mapper etter behov.
Oppdater arbeidsplanen, arbeidsloggen og gjenopptakelsesfilen fortløpende etter hver milepæl (ikke vent til slutt). Sørg for at arbeidet kan fortsette etter context compaction eller nullstilling av forbruksgrensen uten å gjenta tidligere undersøkelser.
Før KI-logg og sesjonslogg i henhold til prosjektets regler. KI-loggene skal være klare for menneskelig kontroll, ikke godkjennes på mine vegne.

7. Sluttrapport
Lever en selvstendig sluttrapport (både i ~/nattarbeid-elias-2026-12-06/99-SLUTTRAPPORT.md og som avsluttende svar) som inneholder:
- Gjennomført arbeid og konkrete leveranser.
- Status per story og PR.
- Status for eval-fasit, tekniske avklaringer og SM-3.
- Faktiske test- og integrasjonsresultater.
- Lokale commits og brancher.
- Gjenværende blokkeringer og kritisk sti.
- Beslutninger jeg, Lars eller Sebastian må ta.
- Arbeid som krever menneskelig review.
- Feil, avvik, usikkerheter og selvstendige tekniske valg.
- Prioritert arbeidsplan for neste dag.
Rapporten skal kunne overleveres direkte til Gemini for kritisk kontroll.

8. Gjennomføring og stoppkriterium
Arbeid gjennom alle relevante arbeidsområder. Tilpass rekkefølgen etter faktiske avhengigheter og kritisk sti.
Ikke avslutt etter første ferdige story. Ikke bruk store deler av nattøkten på planlegging når det finnes gjennomførbart implementeringsarbeid.
Prioriter maksimal reell fremdrift innenfor vedtatte rammer.
Dersom forbruksgrensen nås, skal arbeidet være sikret og kunne gjenopptas fra siste dokumenterte stoppunkt via ~/nattarbeid-elias-2026-12-06/90-GJENOPPTAKELSE.md.
Avslutt først når alt nyttig og gjennomførbart arbeid innenfor mandatet er ferdigstilt, eller gjenværende arbeid krever menneskelige beslutninger eller eksterne avhengigheter.
Start nå.
````

Nattøkten stoppet på forbruksgrensen før den hadde fullført planen (se sesjonsloggen `.logs/elias-wahlquist-sonsteng/986-2026-12-07-09-58-00-story-4-4-evalueringsverktoy.md`).
