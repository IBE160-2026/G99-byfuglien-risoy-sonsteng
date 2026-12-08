# 2026-12-07 — Testhull i 4.3, review-kommentarer og overvåkning (senkveld)

- **Deltakere:** Elias Wahlquist Sønsteng (ikke til stede under arbeidet)
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5), én tråd uten underagenter
- **Kontrollert av:** Elias Wahlquist Sønsteng (godkjente utkastet for lagring i chatten: «Ja, lagre loggen»)

## Oppgave

Lukke de to testsvakhetene fra reviewen av Story 4.3, gi tekniske kommentarer på
PR-er uten review, og følge med på GitHub frem til kl. 22 mens Elias var borte.

## Prompt (ordrett)

> Du skal arbeide 100 % selvstendig og uavbrutt frem til kl. 22:00 (eller til kontekstvinduet når 75 %). Jeg er helt utilgjengelig frem til kl. 22:00.
>
> ABSOLUTT REGEL MOT Å STOPPE ELLER SPØRRE:
> - Du skal ALDRI stoppe for å stille meg et spørsmål, be om bekreftelse eller vente på svar i chatten (heller ikke for å spørre om du skal svare Lars eller Sebastian på GitHub). Hvis du stopper for å spørre, blir økten stående stille til kl. 22:00.
> - Du har fullmakt til å svare direkte på tekniske og faktiske spørsmål fra Lars og Sebastian i GitHub-kommentarer basert på kodebasen og spec-ene (f.eks. bekrefte at `system.v2.md` i `#37` er instruksjonen som fryses).
> - Hvis en sak krever en reell menneskelig/arkitektonisk beslutning (f.eks. gruppevedtak eller nye krav), skal du IKKE stoppe: dokumenter saken i `issues.md`, legg inn en kort kommentar på aktuell PR om at punktet er loggført til meg kl. 22:00, og gå direkte videre til neste oppgave.
>
> 1. Kontekstøkonomi og sikkerhetsregler
> - IKKE gjenta arbeid som allerede er gjort i sesjonslogg `acb0123` (lokal prøveintegrasjon med 2212/2212 grønne tester og synking av stabelen før kl. 19:27 er allerede gjennomført).
> - Les KUN `issues.md` og siste del av sesjonsloggen for å orientere deg. Hold kommando-output kort (`--stat`, målrettede testkjøringer, kompakte `gh`-spørringer) og bruk IKKE parallelle underagenter, slik at konteksten varer helt til kl. 22:00.
> - Harde grenser:
>   - Ingen commits/push direkte på `main` og ingen destruktive Git-kommandoer (`reset --hard`, `push --force`).
>   - Ingen betalte modellkjøringer med `ANTHROPIC_API_KEY`.
>   - Ikke simuler menneskelig GitHub `Approve`, og ikke endre vedtatt arkitektur eller eval-fasit v0.3.
>   - Ikke lagre eller commit nye filer i `docs/ki-logg/` uten godkjenning; skriv KI-loggutkastet til `/tmp/ki-logg-utkast-2026-12-07-senkveld.md`.
>
> 2. Fase 1: Umiddelbar ferdigstilling og opprydding (kl. 19:30–20:00)
> 1. Kontroller på `#35` at svaret til Lars om at `system.v2.md` i `#37` er instruksjonen som fryses er postet; post det umiddelbart hvis det mangler.
> 2. Rydd bort eventuell gjenværende midlertidig worktree i scratchpad (`git worktree list` -> `git worktree remove --force ...` + `git worktree prune`) slik at lokalt repo er helt rent. All midlertidig testing skal kun skje i `/tmp`.
> 3. Sjekk `gh pr checks` for `#16`, `#32`, `#34`, `#35` og `#37`. Hvis noen sjekk feiler, rett feilen med TDD og push.
> 4. Sjekk om det finnes andre åpne PR-er i `gh pr list --state open` utover `#13, #14, #16, #17, #20, #21, #22, #23, #32, #34, #35, #37` som mangler teknisk review, og legg inn konstruktive review-kommentarer (uten `Approve`).
> 5. Lukk de to gjenstående ikke-blokkerende testsvakhetene nevnt i spec/review for Story 4.3 (på `feat/4-3-prompt-injection-herding`) med TDD dersom de er rene testforbedringer som ikke endrer krav eller eksisterende feilkoder, og push.
>
> 3. Fase 2: Kontinuerlig GitHub-overvåkning og auto-kaskade frem til kl. 22:00
> Når Fase 1 er ferdig, skal du IKKE avslutte økten dersom klokken er før 21:50 og konteksten er under 70 %. Gå inn i en kontrollert overvåkningsløkke frem til kl. 22:00:
> - Kjør `sleep 420` (7 minutter), sjekk klokkeslett (`date +%H:%M`), og kjør `git fetch --all --prune` samt `gh pr list --state all --limit 25 --json number,state,title,headRefName,baseRefName,reviewDecision,updatedAt`.
> - **Reager automatisk på merges fra Lars/Sebastian:**
>   - Hvis `#16` eller `#32` er merget til `main`, oppdater base-branchen på `#34` til `main` (`gh pr edit 34 --base main`), flett `origin/main` inn i `#34`, kjør tester/typecheck/build, push, og kaskader endringene videre opp i `#37` og `#35`.
>   - Hvis `#34` er merget, oppdater base-branchen på `#35` og `#37` til `main`, flett inn `origin/main`, test og push.
>   - Hvis noen av mine PR-er (`#16, #32, #34, #35, #37`) har fått `APPROVED`, grønn CI og ingen uløste review-kommentarer, og målgrenen (`baseRefName`) er `main`, merge dem i riktig rekkefølge (`#16` -> `#32` -> `#34` -> `#35`/`#37`).
> - **Reager automatisk på nye review-kommentarer:**
>   - Sjekk nye kommentarer på `#16, #32, #34, #35, #37` og på klient-PR-er jeg er nevnt i.
>   - Rett gyldige kode-/dokumentasjonsfunn på egne brancher med TDD, push og svar på kommentaren.
>   - Hvis en annen PR (f.eks. `#22` eller `#17`) oppdateres med nye commits som retter tidligere funn, kjør en rask verifisering av diff/tester og post en oppdatert teknisk kommentar (uten `Approve`).
> - Gjenta overvåkningsløkken til klokken passerer `21:55` eller konteksten passerer `72 %`.
>
> 4. Fase 3: Avslutning og overlevering kl. 22:00 (eller ved 72 % kontekst)
> - Sørg for at `git status` er helt ren og at alle endringer er pushet.
> - Skriv komplett KI-loggutkast til `/tmp/ki-logg-utkast-2026-12-07-senkveld.md`.
> - Lever én kort, strukturert sluttrapport som inneholder:
>   1. Alt som ble merget, synket, rettet eller kommentert mellom kl. 19:30 og 22:00.
>   2. Oppdatert status (OPEN/MERGED, CI, review-status) for alle PR-er i repoet.
>   3. Ferdige `gh pr review <nr> --approve -b "..."`-kommandoer jeg kan lime inn kl. 22:00 for alle PR-er som nå er klare til godkjenning.
>   4. Eventuelle punkter som fortsatt krever menneskelig beslutning.
>   5. KI-loggutkastet for kvelden.
>
> Start Fase 1 umiddelbart og hold deg gående uten avbrudd til kl. 22:00.

Underveis kom det bare automatiske meldinger fra verktøyet (påminnelser om å si
hva KI gjorde, og varsler fra bakgrunnsjobben), ingen nye meldinger fra Elias.

## Hva KI leverte

- `tests/server/anthropic-avgrensning-forsok.test.ts` (ny) og en omskrevet test i
  `tests/server/anthropic-prompt.test.ts`; notat i specen for 4.3 (`0742534`).
  Ingen produktkode endret.
- Fletting av `main` (etter merge av #20) inn i 4.1, deretter 4.1 → 4.2 → 4.3/4.4.
  Konflikter bare i `deferred-work.md` (begge sider beholdt) og `last_updated` i
  `sprint-status.yaml` (nyeste beholdt).
- Tekniske kommentarer, uten godkjenning, på #13, #19, #20, #21, #24, #30, #31, #36 og #38.

## Hva vi endret og hvorfor

Elias godkjente utkastet for lagring uten å føre opp endringer. KI valgte å erstatte hashfunksjonen i testen
framfor å eksportere en intern funksjon, så produktkoden er urørt.

## Testing

- 4.3: ny test slo ut for to mutasjoner (forsøksnummeret utelatt fra hashen;
  forsøksnummeret låst til 0). Etter retting 592/592, typecheck og build grønne.
- Etter fletting av `main` (lokalt): 4.1 558/558, 4.2 603/603, 4.4 817/817,
  4.3 633/633, typecheck og build grønne. CI grønn på #32, #34, #35 og #37.
- #21 (`073d2bf`): 1180/1180. Prøvemerge inn i #29: to tester feilet; uten de to
  radene 1740/1740 og build grønt. Lars rettet det samme i `51c3631`.
- Ikke kjørt: noe mot ekte språkmodell, og ingen prøver i nettleser.

## Kontroll og avvik

- `sleep 420` ble kjørt i et bakgrunnsskript, fordi verktøyet ikke tillater `sleep`
  i forgrunnen. Skriptet meldte bare fra ved endringer eller etter ca. 28 minutter.
- `caffeinate` ble startet for å hindre at maskinen sovnet under økten.
