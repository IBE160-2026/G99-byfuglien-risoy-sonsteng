# 2026-12-10 — Delta-kontroller, arkitekturvurdering 3.5 og klargjøring av eval

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5, `claude-sonnet-5-5`), Claude desktop-app
- **Kontrollert av:** IKKE KONTROLLERT — skal kontrolleres og signeres av et annet gruppemedlem enn Elias før PR-en godkjennes

## Oppgave

Kvoteøkonomisk arbeidsøkt for å frigjøre avhengigheter før BMAD fase 4 (10.12.2026): delta-kontroll av PR #22, #42, #49 og #56, arkitekturvurdering av Story 3.5 (#55) mot #50, klargjøring av eval-fasit v0.3 og live `npm run eval`, målrettet review av 3.8-delen i #58, og kontrollgrunnlag for #55/#57 og Epic 4-status. Økten endret ingen kode og ingen filer i repoet.

## Prompt (ordrett)

> Du skal gjennomføre en målrettet, kvoteøkonomisk arbeidsøkt i `G99-byfuglien-risoy-sonsteng` for å frigjøre kritiske avhengigheter og klargjøre ferdigstillingen av BMAD fase 4 (10.12.2026).
>
> [...] Stopp ALDRI for å stille spørsmål underveis. [...] Ikke simuler menneskelig GitHub `Approve`, arkitektursignering eller `gh pr merge` selv [...]. Ingen betalte modellkjøringer med `ANTHROPIC_API_KEY`. Ikke lagre eller commit nye filer i `docs/ki-logg/` uten min kontroll; skriv øktens KI-loggutkast til `/tmp/ki-logg-utkast-2026-12-10.md` med `Kontrollert av: IKKE KONTROLLERT`.
>
> [...] Steg 1: Fersk Git/GitHub-status. Steg 2: P1 – Delta-kontroll for #22, #42, #49, #56. Steg 3: P1 – Arkitekturavklaring for Story 3.5 (#50 vs. #55). Steg 4: P1 – Avklaringer for eval-fasit v0.3 og klargjøring av live `npm run eval`. Steg 5: P1 – Målrettet review av 3.8-integrasjonen i #58 (og #47/#48). Steg 6: P2 – Delta-grunnlag for #55 og #57 + Epic 4-status. Steg 7: Avslutning og samlet sjekkpunkt-rapport.

(Hele prompten er forkortet med `[...]`; teksten som står igjen er uendret.)

## Hva KI leverte

Skrivebeskyttede kontroller med `git` og `gh` samt lesing av kode og dokumenter. Ingen filer i repoet er endret. KI leverte en sluttrapport i chatten med ferdige `gh pr review --approve`-kommandoer (#22, #42, #49, #56), en arkitekturvurdering av #55 mot #50 med forslag til `gh pr comment`, et forslag til melding til Lars om eval-fasit v0.3, en konklusjon om 3.8 i #58 og håndtering av #47/#48, kontrollgrunnlag for #55 og #57 og en statusmatrise for Epic 4.

## Hva vi endret og hvorfor

Ikke avklart ennå: Elias har ikke gjennomgått sluttrapporten. Ingen GitHub-handlinger (approve, kommentar, merge) er utført av KI.

## Testing

Ingen tester kjørt (`npm test`, `npm run typecheck` og `npm run build` er ikke kjørt). Det KI sier om grønne tester bygger på CI-logger og PR-beskrivelser: #22 CI 2250/2250 (Node 24 og 26, kjøring 48170689588). Ingen betalte modellkjøringer og ingen `npm run eval`. Ingen nettleserkontroll.

## Kontroll og avvik (valgfri)

- Kontrollene er delta-kontroller mot kjente heads (#22 `3b443e5`, #42 `a65099b`, #49 `51153e1`, #56 `88aae9c`, #55 `35a196b`, #58 `e2ae060`). Konfliktløsningen i #22 er bare lest for `App.tsx`; `Arshjul.tsx` og testene er ikke lest linje for linje.
- Fasit v0.3 ligger ikke i `testdata/eval/` på noen branch; skåringsreglene er derfor vurdert mot koden og spesifikasjonen, ikke mot de faktiske fasitfilene.
- Sebastians manuelle UX-kontroll av 3.5/3.6 er ikke utført og er ikke registrert som utført.

## Oppfølging 10.–11.12 (lagt til 2026-12-11)

Denne delen beskriver ikke selve økten over, men hva som skjedde med PR-ene etterpå. Opplysningene er hentet fra GitHub (reviewene og kommentarene på PR-ene; klokkeslettene er UTC) og ikke fra en loggført økt; hvem som formulerte og sendte reviewene er ikke bekreftet av KI. Det som står i «Hva vi endret og hvorfor» om at ingen GitHub-handlinger ble utført av KI, gjelder bare økten over.

- **#49** (status 1.5, 1.6 og 2.5, ni KI-logger): Approve fra Elias på head `51153e1` 2026-12-10 kl. 18:36 (ni logger kontrollert av Lars, CI grønn). Delta-review `51153e1..e218b03` (kun merge av `main`, uendrede egne filer, CI grønn) med ny Approve kl. 19:46. Merget 2026-12-10 kl. 19:48.
- **#59** (eval-fasit v0.3): delta-review `d416159..b50b5c0` av Elias kl. 19:46: kun KI-loggen `2026-12-10-eval-fasit-v03-publisering.md` var endret, fasitfilene og `KJENTE-BEGRENSNINGER.md` uendret. Reviewen sier at loggen følger malen, gjengir prompter ordrett, bare beskriver kjørte tester, og at Elias ikke har bekreftet Lars' skåringssvar. Approve, merget kl. 19:49.
- **#58** (3.7b-kobling med 3.8): delta-review av 3.8-delen kommentert 2026-12-10 kl. 18:36 (filene for `ForkastGjennomgang` og spec 3.8 identiske med #47/#48). Delta-review `8940a23..d08cfa8` med Approve 2026-12-11 kl. 13:10: produksjonskode urørt, kun testtillegg og dokumentasjon, A1 lukket etter Lars' verifikasjon 11.12, endelig UX-godkjenning ført av Lars (muntlig delegert fra Sebastian), CI grønn på Node 24 og 26. Merget 2026-12-11 kl. 13:12. #47 og #48 ble lukket av Lars kl. 13:13, siden innholdet er integrert på `main`.
- Ikke gjort i denne oppfølgingen: ingen nye tester eller kjøringer er knyttet til den; testresultatene i denne loggen er fortsatt bare de som er oppgitt under «Testing».
