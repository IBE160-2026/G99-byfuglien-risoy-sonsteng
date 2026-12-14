# 2026-12-07 — Synkronisering, review og prøveintegrasjon (kveld)

- **Deltakere:** Elias Wahlquist Sønsteng (ikke til stede under arbeidet)
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5), én tråd uten underagenter
- **Kontrollert av:** Lars Tellef Risøy, 14.12.2026 (se «Menneskelig kontroll» nederst)

## Oppgave

Synke egne branch-stabler, merge det som var godkjent, reviewe åpne klient-PR-er,
prøveintegrere hele kodebasen og tette testhull i Epic 4 mens Elias var borte.

## Prompt (ordrett)

> Du skal arbeide selvstendig, strukturert og sammenhengende frem til kl. 22:00 (eller til kontekstvinduet når 75 %) med ferdigstilling, synkronisering, review og integrasjon av Sambandet v1. Jeg er ikke tilgjengelig ved tastaturet før kl. 22:00 – du skal derfor IKKE stoppe for spørsmål, bekreftelser eller rutinemessige avklaringer underveis.
>
> 1. Nåstatus og orientering
> - Status per kl. 19:00:
>   - PR #18 og #33 er merget til `main`.
>   - PR #20 og #23 er godkjent av meg på GitHub (venter på merge-rekkefølge / rebase fra Lars).
>   - PR #17 er kommentert (avventer Sebastians avklaringer og D1).
>   - Egne åpne PR-er: #16 (review-logg), #32 (Story 4.1), #34 (Story 4.2, analysesperre oppdatert i 955238c), #35 (Story 4.4, eval-komposisjon merket «Avventer gruppevedtak» i cb3908f) og #37 (Story 4.3).
>   - Oppdateringene i `epics.md` og `sprint-status.yaml` er ennå ikke flettet oppover i branch-stabelen (`main` -> 4.1 -> 4.2 -> 4.3 og 4.4), og CI etter siste dokumentasjonspush er ikke verifisert.
> - Start med `git fetch --all --prune`, `gh pr list --state open --json number,title,headRefName,baseRefName,reviewDecision,statusCheckRollup` og les `CLAUDE.md`, `AGENTS.md`, `issues.md` samt siste sesjonslogg. Bruk faktisk GitHub-status som fasit.
>
> 2. Strenge arbeidsregler (absolutte grenser)
> - Prosess: Følg BMAD, TDD (TypeScript, Vitest) og Definition of Done.
> - Git-sikkerhet: Ingen commits eller push direkte på `main`. Ingen destruktive kommandoer (`git reset --hard`, `git push --force`, sletting av andres brancher).
> - API-kostnad: Ingen betalte modellkjøringer med `ANTHROPIC_API_KEY`.
> - Godkjenninger og arkitektur: Ikke simuler menneskelig GitHub-approval, og ikke endre vedtatt arkitektur eller faglig eval-fasit v0.3.
> - KI-logg (`docs/ki-logg/`): Ikke lagre eller commit nye filer i `docs/ki-logg/` uten godkjenning; skriv et ferdig KI-loggutkast til `/tmp/ki-logg-utkast-2026-12-07-kveld.md` og vis det i sluttrapporten.
> - Kvoteøkonomi: Ikke bruk tunge parallelle underagenter. Stopp kontrollert og skriv komplett overlevering hvis kontekstvinduet passerer 75 %.
>
> 3. Prioriterte oppgaver (gjennomfør fortløpende i denne rekkefølgen)
>
> Oppgave A: Synkroniser branch-stabelen og verifiser CI på egne PR-er
> - Flett `origin/main` inn i #16 og #32 (`feat/4-1-...`), løs eventuelle dokumentasjons- eller `sprint-status.yaml`-konflikter rent, kjør tester/typecheck/build og push.
> - Propager endringene videre oppover i stabelen: `4.1` -> `4.2` (#34), og deretter `4.2` -> `4.3` (#37) og `4.2` -> `4.4` (#35). Sørg for at `epics.md`, `sprint-status.yaml` og `issues.md` er konsistente i hele kjeden.
> - Kontroller `gh pr checks` for #16, #32, #34, #35 og #37. Hvis noen sjekk, test, linter eller typecheck feiler, rett feilen med TDD og push på nytt.
>
> Oppgave B: Merge ferdig godkjente PR-er og oppdater avhengige baser
> - Sjekk alle åpne PR-er på GitHub: Dersom noen PR-er (f.eks. #16, #32, #20 eller andre) har faktisk menneskelig `APPROVED`-status fra påkrevd reviewer, grønn CI og ingen konflikter, merge dem i riktig rekkefølge.
> - Dersom #32 blir merget til `main`, oppdater base-branchen på #34 til `main` (og tilsvarende nedover i kjeden hvis flere merges) og verifiser grønn diff/CI.
>
> Oppgave C: Gjennomgå gjenstående åpne PR-er fra Lars og Sebastian (#13, #14, #22 m.fl.)
> - For alle åpne PR-er som mangler min review (spesielt #13, #14, #22 og eventuelle andre i `gh pr list` som blokkerer klientflyten 3.3b–3.8):
>   - Les diff og spec, kjør relevante tester lokalt (uten å endre andres brancher), og kontroller mot BMAD/DoD.
>   - Publiser en konkret, konstruktiv review-kommentar på GitHub med eventuelle funn, testresultat og anbefalt merge-rekkefølge (uten å sette Approve på GitHub).
>   - Forbered ferdige `gh pr review <nr> --approve -b "..."`-kommandoer i sluttrapporten for de PR-ene som er klare til at jeg kan godkjenne dem kl. 22:00.
>
> Oppgave D: Full lokal integrasjonstest (prøvemerge av hele kodebasen)
> - Opprett en midlertidig worktree/branch ut fra `origin/main` (utenfor repoet, f.eks. i `/tmp/sambandet-integrasjon`), og prøvemerg alle åpne Epic 4-brancher (#32, #34, #35, #37) samt ferdige klient-PR-er (#13, #14, #17, #20, #22, #23) lokalt.
> - Kjør full `npm test`, `typecheck`, `build` og en offline/mock-kjøring av evalueringsverktøyet (`npm run eval` uten `ANTHROPIC_API_KEY`) for å avdekke eventuelle skjulte integrasjonskonflikter, typefeil eller manglende feilmeldinger for Sebastians klientflyt (3.3b–3.8).
> - Hvis du finner feil i vår kode (Epic 4), rett dem på riktig feature-branch, kjør tester og push. Dokumenter eventuelle funn i Lars/Sebastians kode tydelig i rapporter og PR-kommentarer.
> - Slett den midlertidige integrasjons-worktreen (`git worktree remove --force ...`) når du er ferdig slik at lokalt repo er helt rent.
>
> Oppgave E: Sluttføring av testdekning og dokumentasjon i Epic 4
> - Gå gjennom eventuelle gjenstående ikke-blokkerende testsvakheter nevnt i spec/review for Story 4.1–4.4 (f.eks. grensetilfeller i 4.3/4.4 eller manglende edge-case-tester) og styrk testsuiten der det gir høy verdi uten å endre krav eller arkitektur.
> - Oppdater `issues.md` og sesjonsloggen på relevant branch med eksakt status på alle PR-er, CI-kjøringer og gjenstående avklaringer.
>
> 4. Avslutning (kl. 22:00 eller ved 75 % kontekst)
> - Sørg for at arbeidskatalogen er ren (`git status` uten ucommittet kode) og at alle egne endringer er pushet til respektive brancher.
> - Avslutt med én oversiktlig sluttrapport til meg som inneholder:
>   1. Gjennomført arbeid og pushede commits per branch/PR.
>   2. Status og CI-resultat på alle åpne og mergede PR-er.
>   3. Resultat fra full lokal integrasjonstest (antall beståtte tester, typecheck, build).
>   4. Ferdige `gh pr review --approve`-kommandoer for PR-er jeg bør godkjenne nå.
>   5. Eventuelle blokkeringer eller beslutninger som krever menneskelig avklaring (f.eks. gruppevedtak på #35, svar fra Sebastian på #17/#34, eller `.docx`-minnegrense).
>   6. KI-loggutkastet for økten (klar til min godkjenning).
>
> Start med Oppgave 1 og jobb sammenhengende gjennom listen nå.

## Hva KI leverte

- `main` flettet inn i #16, #32, #34, #35 og #37; konflikter i `deferred-work.md`
  og `sprint-status.yaml` løst. Ingen PR merget av KI-en.
- `ace2816` (#35): tester for testhullene fra Lars' review, retting av
  «[object Object]» i fasitmeldingen (`scripts/eval/fasit.ts`) og «Annet» hentet
  fra `shared/` (`scripts/eval/feltvurdering.ts`).
- Review-kommentarer på #13, #14, #21 og #22, og en oppfølging på #35.
- Prøveintegrasjon med lokal løsning av konfliktene mellom 1.4, 2.1, 2.x og
  3.7a (ikke pushet).
- Sesjonslogg og `issues.md` på `feat/4-3-prompt-injection-herding` (`acb0123`).

## Hva vi endret og hvorfor

Ikke gjennomgått av noe gruppemedlem ennå.

## Testing

Kjørt lokalt (macOS, Node 24.22.3):

- `npm run typecheck`, `npm test`, `npm run build`: #16 428/428, #32 517/517,
  #34 562/562, #37 591/591, #35 776/776.
- PR-hoder: #13 571/571, #14 872/872, #21 1178/1178, #22 923/923.
- Prøveintegrasjon uten 2.x: 1470/1470. Med #21 og #25–#29: 2212/2212.
- `npm run eval` uten nøkkel (stopper uten kall), `--sjekk-fasit`, og hele
  flyten med demo-svar som stedfortreder og en midlertidig fasit (8/8).
  Dette måler ikke KI-kvalitet.
- Demo-API-et med curl mot den integrerte bygningen.
- CI grønn på alle åpne PR-er med sjekker kl. 19:23.

Ikke testet: nettleser, skjermleser, Windows, kall mot ekte språkmodell.

## Kontroll og avvik

- Funnet i Lars' kode: #22 gir feil sum ved ukjent kategori i planfilen
  (reprodusert med midlertidig test). 2.x mangler `2806fb1` fra #17.
- Integrasjonsworktreen ble lagt i øktens scratchpad-mappe, ikke i
  `/tmp/sambandet-integrasjon`.

## Menneskelig kontroll 14.12.2026

Godkjent med presisering. «Ingen PR merget» er presisert til «Ingen PR merget av KI-en». Menneskelig gjennomgang var ikke utført da økten ble loggført; utsagnene om det står som historikk.

Kontrollen gjelder loggens innhold, beslutninger, dokumenterte resultater, begrensninger og prosessavvik, støttet av KI-assistert gjennomgang (ChatGPT og Claude Code) og maskinell konsistenskontroll. Lars har ikke selv sammenlignet alle prompter mot Elias' originale samtalehistorikk eller gjentatt de historiske testkjøringene. Kontrollen er ingen PR-godkjenning og ingen godkjenning av uutførte tester. Ført inn av KI-agent etter Lars' instruks.
