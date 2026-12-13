# Samlet ferdigstilling: A1 og merge av #58

## 2026-12-11 kl. 12:00 — Lars Tellef Risøy

### Oppgave
Overta begge contexter, klargjøre A1 på port 3010, dokumentere resultatet, ferdigstille og merge #58 etter Elias' Approve, rydde erstattede PR-er, oppdatere #30/#31 og klargjøre dokumentasjonskontroll av #52/#60. Funksjonsfrys, ingen betalte API-kall, ingen nye tester eller reviews uten behov.

### Plan
- Status fra repo (git, worktrees, PR-er), demo på port 3010 for A1.
- Dokumentere A1 og beslutningen (Lars, delegert muntlig fra Sebastian) i `docs/testplan/manuell-kontrollrunde-2026-12-10.md`.
- Merge #58 når Approve gjelder gjeldende head og CI er grønn; lukke #47/#48/#54 uten unikt innhold; flette main inn i #30/#31.

### Resultat
- A1 verifisert av Lars (Edge, Narrator, 3G, `184691b`): «6 aktiviteter lagret» ble annonsert; lukket uten kodeendring. Dokumentert i commits `7c5f4aa` og `d08cfa8` (kun den ene dokumentfila; kode og tester uendret fra `184691b`). Sebastian er ikke oppført som utfører av A1 eller endelig UX-godkjenning; delegasjonen er muntlig.
- #58 merget som `33d4b66` etter Elias' Approve på `d08cfa8` og grønn CI; CI på main grønn.
- #47 og #48 lukket med begrunnelse (innholdet er på main, identisk eller videreutviklet). #54 var allerede merget.
- #30 og #31: main flettet inn, VENTER PÅ-merker for 3.7b/3.8 fjernet, A1/M7 ført inn i sjekklisten, endringslogg i spec. Konflikt kun i `issues.md` (begge sider beholdt). Pushet; CI pågikk ved avslutning.
- #52/#60: grunnlag gjennomgått (se åpne punkter). Ingenting merget. Demo på port 3010 stoppet.

### Åpne punkter
- #52 er DIRTY mot main (konflikt, trolig `issues.md`); må flettes før merge.
- Lars: dokumentasjonskontroll og godkjenning av #52 og #60, endelig KI-logg for #52 (`nattarbeid-2026-12-09/50-KI-LOGG-UTKAST-nfr6-52.md`, ikke kontrollert), deretter Elias' Approve.
- Testplan §3.2 (#60) beskriver N4 kortere enn `scripts/nfr6/README.md` (#52: neste og forrige over årsskiftet pluss ett ordinært månedsskifte); bør harmoniseres.
- Godkjenning av #30, #31 (CI pågikk) før merge.
- Gjenstår: formell NFR-6 (30 målinger) på samlet main, SM-3 inkl. TEKNISK-03 (krever API-tilgang), live eval (krever Lars' godkjenning), 3.9/3.10/SM-2, ren-klone/intern/ekstern C-5, eksterne tester.

## 2026-12-11 kl. 17:00 — Lars Tellef Risøy (fortsettelse: #52 og #60)

### Oppgave
Synkronisere #52 og #60 mot main, presisere N4, godkjenne testplan §3.2 og KI-loggen for #52, og klargjøre begge for Elias' Approve.

### Plan
Merge main inn i begge, N4-rad i testplanen, Lars' presiseringer av §3.2, KI-logg til `docs/ki-logg/`, oppdatert PR-beskrivelse for #52.

### Resultat
- #52 head `7014865` (main flettet inn som `2ef9c6e`, KI-logg `docs/ki-logg/2026-12-09-nfr6-sporanalyse.md`, kontrollert av Lars 11.12); verktøy og tester uendret mot `7070eb2`. PR-beskrivelsen oppdatert (11 + 4 tester, tre verifikasjonsnivåer skilt).
- #60 head `8bd6b44` (N4 `984bfb1`, presiseringer av §3.2: automatisert måling er vedtatt metode for de 30 formelle målingene; manuell måling for kalibrering og kontroll ved avvik).
- Begge `CLEAN`, CI grønn. Ingen formelle NFR-6-målinger, ingen merge.

### Åpne punkter
- Elias' uavhengige Approve på #52 (`7014865`) og #60 (`8bd6b44`).
- #30 og #31 avventer gjenstående manuelle kontroller og kravverifikasjon.

## 2026-12-11 kl. 21:00 — Lars Tellef Risøy (fortsettelse: gjennomføringsmandat)

### Oppgave
Gjennomføringsmandat: merge #52, formelle NFR-6-målinger, SM-2/#51, SM-1/SM-4-materiell, eval-klargjøring, #61-review, #30/#31, formell status.

### Plan
Merge #52 etter Approve på `c31c3ef`; måle på main; regenerere SM-2; teknisk forkontroll av ren klone; klargjøre live eval uten betalte kall.

### Resultat
- #60 merget (`f5231db`), #52 merget (`daad55e`) etter Elias' Approve på `c31c3ef`; README-statusen i verktøyet rettet. #36 lukket (innhold på main). #54 var merget 11.12 kl. 13:12Z.
- NFR-6: 30 automatiserte målinger kjørt på main `daad55e` (Edge 158, Chrome 159, 300 aktiviteter): alle under 1 s ifølge verktøyet (høyeste 88,6 ms). Resultatdokument i PR #62 (`e263f09`), rådata i `nfr6-formell-2026-12-11\` utenfor repoet. Ikke menneskelig vurdert og ikke ført i sjekklisten.
- #51 (`88acb20`): SM-2-kryssliste regenerert mot main (23 verifisert automatisk, 20 delvis, 5 avventer av 48), SM-1/SM-4 oppdatert.
- #30 (`2a8874a`): README-rettelse av utdatert TEKNISK-03-tekst; #31 (`4b3fd39`): main flettet inn.
- Ren klone av #30 (`2a8874a`) på Node 24: `npm ci`, `typecheck`, `build` og `npm test` kjørt, demo svarte 200; antall tester ikke notert fra utskriften.
- #61 teknisk gjennomgått (kun dokumentasjon); konflikt med #30 forventes i README og `sprint-status.yaml`.
- Live eval: ingen betalte kall. Adapteret bruker `effort: medium` og strukturert utdata, ingen thinking/temperature/tool_choice, så det er kompatibelt med kandidatmodellene.

### Åpne punkter
- Lars: kontroll av NFR-6-resultatet (PR #62), godkjenne #51, #30, #31, #61, #62 og 4.3-restrisiko; Elias' 4.2.
- Live eval: API-tilgang og to modeller (kostnad ca. $3,60); TEKNISK-03 manuelt.
- Intern og ekstern C-5, SM-1, SM-4, 3.10-sjekklisten (187 av 212 rader uten resultat), formell status for Epic 1–2 og 3.3b–3.7b via `bmad-code-review`, #19.

## 2026-12-11 kl. 23:04 — Lars Tellef Risøy (nattmandat, fortsettelse)

### Oppgave
Sluttføring av BMAD fase 4: ferdigstille #31 (3.10), #19, SM-2/#51, klargjøre live eval og TEKNISK-03, uten overlapp med Elias (4.2, 4.3, formell BMAD 3.3b–3.7b, review av #31/#62/#63) og Sebastian (review av #61).

### Plan
Gjenbruke eksisterende bevis; automatisere det som kunne automatiseres; ett menneskelig kontrollpunkt om gangen; ingen kostnadsbelagte kall; ingen merge.

### Resultat
- **#31 (3.10)** klar for Elias' review, head `0b16f33`+ (se PR): Chrome-tastatur (Lars), gråtoner, F5/forkast automatisk, Narrator (FU-01 kjent avvik, FU-02 begrensning), Firefox S-01–S-06 automatisk (agentprøve), Safari ikke gjennomført. CI grønn Node 24/26.
- **#30:** main flettet inn (`a87110a`), konflikt kun i issues.md.
- **#19:** main flettet inn (`8defbf0`), sprint-plan.md løst (beholdt begge sider, fordeling justert til omfordelingen 9.12); PR-beskrivelse oppdatert.
- **#62:** doku-retting (Windows-skalering 200 %), head `2829598`.
- **#51:** SM-2-kryssliste oppdatert (23 verifisert, 25 delvis, 0 avventer av 48), NFR-8 med Safari-begrensning; `745d79f`. (En første feilplassert oppdatering ble rettet i samme omgang.)
- **Live eval:** klargjøringsdokument på branchen `docs/live-eval-klargjoring-2026-12-12` (`911eecf`): fasit OK (`--sjekk-fasit`), modell-ID/priser bekreftet mot offisiell dokumentasjon, kostnad ca. $5,90 forventet / $10,70 øvre grense for tre modeller (20 kall per modell). Ingen API-kall.
- **BMAD-ferdigstilling:** draft-PR #65 (`docs/bmad-ferdigstilling-2026-12-12`): 1.3 → done, 1.4 → review. Begge er *statiske* gjennomganger av én agent i fersk context, ikke full firelags-review og ikke uavhengig menneske. Statusene må bekreftes av en reviewer.
- Pilotagent avbrutt av kvotestopp ble gjenopptatt uten tap.

### Åpne punkter
- Elias: review og godkjenning av #31, #62, #63; 4.2/4.3; formell BMAD for 3.3b–3.7b; bekrefte eller overstyre #65.
- Sebastian: review av #61.
- Lars: godkjenne #19, #30, #51, #62 og kostnaden for live eval (se klargjøringsdokumentet) og starte kjøringen; TEKNISK-03 manuelt etter modellvalg; vurdere NFR-6-resultatet.
- Ikke gjort: formell review av 2.1–2.4, 2.6 og 4.1 (spec-filene har firelags review fra 6.12; statusene står uendret); Safari (Mac mangler); ekstern C-5, SM-1, SM-4; Firefox/Safari-krav i NFR-8 er dokumentert som delvis.

## 2026-12-12 kl. 08:00 — Lars Tellef Risøy (fortsettelse: NFR-6, live eval-oppsett, logg)

### Oppgave
Sluttføring etter nattøkten: sjekke endringer fra Elias og Sebastian, legge NFR-6/#62 frem for endelig godkjenning (ingen nye målinger), begrunne og anbefale live eval-oppsett, gi instrukser for API-konfigurasjon og prøvekjøring uten kostnadsbelagte kall, beholde #65 som draft og pushe loggen til riktig branch.

### Plan
- `git fetch` og PR-status; sjekke om Elias' nye PR-er (#66 4.2, #67 4.3) berører NFR-6-målingenes gyldighet.
- Sammenholde live eval-oppsettet med testplan §3/§7 (minst to modeller, fem kjøringer per dokument).
- Pushe loggene til en egen branch fra `origin/main`, fordi `feat/1-5-opprette-aktivitet` er merget (#14).

### Resultat
- Nye siden nattøkten: Elias' #66 (4.2, rører bare `analyser.ts` og test) og #67 (4.3 restrisiko/BMAD-status); ingen endringer fra Sebastian. #66 rører ikke `App.tsx`, så NFR-6-målingene gjelder fortsatt (kriteriet i nfr6-dokumentet).
- Live eval: tre modeller (haiku/sonnet/opus 5.5) kom fra README-eksempelet i min klargjøring; testplanen krever minst to. Anbefaling lagt frem: haiku-5-5 og sonnet-5-5 (40 kall, ca. $2,0 forventet, ca. $3,7 øvre); opus bare ved behov. Ingen API-kall gjort.
- Loggene pushet på `docs/sesjonslogger-lars-2026-12-12` (fra `origin/main`); ingen PR opprettet.

### Åpne punkter
- Lars: endelig godkjenning av NFR-6 og #62; kostnadsgodkjenning for live eval og valg av modeller.
- TEKNISK-03 manuelt etter modellvalg (og etter at #66 er merget).

## 2026-12-12 kl. 10:00 — Lars Tellef Risøy (fortsettelse: #31-funn, NFR-6 godkjent, live eval)

### Oppgave
Rette Elias' fire dokumentasjonsfunn i #31, ferdigstille NFR-6 (#62), kontrollere merge-beredskap, presentere restrisikoene fra #67 og klargjøre live eval (Haiku + Sonnet, 40 kall) og TEKNISK-03.

### Plan
- Gjenbruke eksisterende testbevis; ingen nye målinger eller tester.
- Ingen merge og ingen kostnadsbelagte kall.

### Resultat
- #31: `5b1afad` (23 rader med feil celleantall rettet, tomme resultatceller ført IG med begrunnelse i ny 1.7, AM-forbehold lukket, avsnitt 6 og axe-core 4.14.1 ført, utdatert status rettet, NFR-6 ført i avsnitt 9). Kommentar lagt på PR-en; venter på Elias' ny review.
- #62: status satt til godkjent av Lars/Elias; CI kjørte på ny commit.
- #69 (draft): live eval-beslutning og stegvis API-oppsett.

### Åpne punkter
- Lars: kostnadsgodkjenning for live eval etter prøvekjøring; TEKNISK-03 etter modellvalg og merge av #66.
- KI-logg for NFR-6-økten (#62) og live eval-klargjøringen (#69) mangler.

## 2026-12-12 kl. 12:00 — Lars Tellef Risøy (fortsettelse: merge og KI-loggutkast)

### Oppgave
Klargjøre KI-loggutkast for #62 og #69, føre Lars' beslutning 12.12 om kontrast/klikkmål i #31, merge #63 og #68, dokumentere de tre restrisikoene i #67 og starte API-oppsettet for live eval.

### Plan
- Ikke røre #64, ikke endre Elias' aktive brancher (#67 fikk kommentar i stedet), ingen kostnadsbelagte kall.

### Resultat
- KI-loggutkast («IKKE KONTROLLERT») pushet på #62-branchen og #69-branchen; prompt mangler for opprinnelige ordre, markert.
- #31: beslutningen ført, PR satt klar for review, kommentar til Elias.
- #63 og #68 merget (Lars' autorisasjon 12.12, godkjent, CLEAN, CI grønn).
- #67: kommentar med Lars' støtte og de to presiseringene (utpakket PDF-innhold; frist og synkront arbeid).
- #62 ikke merget: venter på KI-loggkontroll. #65 ikke merget: venter på formelle BMAD-porter.

### Åpne punkter
- Kontroll av KI-loggene i #62 og #69; deretter merge av #62.
- Gruppebekreftelse av restrisikoene i #67.
- API-oppsett og kostnadsgodkjenning for live eval; TEKNISK-03.

## 2026-12-12 kl. 14:00 — Lars Tellef Risøy (fortsettelse: live eval kjørt, SM-3, SM-2)

### Oppgave
Kjøre live eval (Sonnet og Haiku), dokumentere modellvalget (Sonnet 5.5), beregne SM-3-hypotesen, oppdatere SM-2 (#51) og følge opp BMAD-portene i #65.

### Plan
- Årsak til HTTP 400 først (kreditt), deretter prøvekjøringer og 40 formelle kall innenfor kostnadsrammen. Ingen gjentakelse av tester.

### Resultat
- HTTP 400 = for lav kreditt (ett diagnostisk kall, avvist uten kostnad). Eval: 40 formelle + 2×4 prøvekall, alle vellykkede, ca. $1,30.
- #69: README, arkitektur-memlog, epics.md punkt 2, `sm3-vurderingsgrunnlag-2026-12-12.md` (hypotese: Sonnet 82 % av funnede forslag med høyst én feltendring, 58 % mot hele fasiten), rapporter, TEKNISK-03-prosedyre.
- #51: SM-2 med SM-3 (evaluert, ikke faglig godkjent), NFR-6 godkjent, modellvalg. #65: gjenbrukt testbevis for 1.3, kommentar til Elias; ikke merget.

### Åpne punkter
- SM-3-vurdering (Lars 13.–14.12), Elias' kontroll av #69, skriftlig bekreftelse av modellvalget fra Elias og Sebastian.
- TEKNISK-03 (Lars) etter merge av #66.
- KI-logg #69: prompter mangler (nattmandatet seksjon F og eval-godkjenningene); #62: ordren 11.12 om de 30 målingene.

## 2026-12-13 kl. 12:00 — Lars Tellef Risøy

### Oppgave
Utføre Lars' beslutninger: rette brutte lenker, oppdatere og få godkjent fem KI-logger, merge #62 (squash), #31 og #69, og følge opp Epic 2.

### Resultat
- #73 (lenker i ux-html-mocker-loggen, `9a0c3e8`-flytting): venter på uavhengig godkjenning; AGENTS.md krever KI-logg per økt med vesentlig KI-bruk, ikke for en ren lenkerettelse.
- KI-loggene for #62, #69, #65, #31 og #72 presisert og registrert som kontrollert av Lars 13.12 etter hans instruks.
- Merget: #62 (squash `7f88252`), #31 (`cab21f2`), #69 (`e425aaa`). `main` synkronisert inn i #72, #51 og #65.
- 2.6 Chrome-fokusavvik lukket i spec; SM-2 oppdatert (merge-status, S-04).
- Safari S-04: ikke obligatorisk alene (NFR-8/AD-12: stikkprøve).

### Åpne punkter
Ingen nye utover de i rapporten: #65 (Elias bekrefter 1.3 done), #72, #73, #71, #61/#66/#67/#70 (Sebastians review), #64, #51, TEKNISK-03 etter #66.

## 2026-12-13 kl. 17:00 — Lars Tellef Risøy

### Oppgave
Reviewgrunnlag for åpne PR-er, TEKNISK-03 og avslutning av økten.

### Resultat
- Fersk review (subagenter) av #66, #71, #73, #61, #67, #70; reviewkommentarer og meldinger til Elias og Sebastian klargjort (ikke postet).
- #76 (sesjonslogger) og #77 (TEKNISK-03-resultatdokument, `docs/testplan/teknisk-03-resultat-2026-12-13.md`) opprettet.
- TEKNISK-03 kjørt av Lars på #66-branchen (`90f7964`) med Sonnet 5.5: ca. 5 s, alle kontroller bestått, godkjent av Lars. Feil nøkkel ga `ANALYSIS_FAILED` (agentprøve). Klientfristen 130 s er automatisert verifikasjon, ikke manuelt prøvd. Testserver stoppet.
- Ingen merger i denne delen; #62, #31 og #69 var merget tidligere 13.12.

### Åpne punkter
- Elias retter #66, #61, #67, #70, fører TEKNISK-03 i spec 4.2/4.3 og README, og registrerer «Kontrollert av: Lars» i KI-loggene på #66 og #71.
- Approve fra annet medlem på #73, #76, #77; Lars' Approve/Request changes på #66, #71, #61, #67, #70.
- Avsluttende NFR-6-måling etter #64 og #66; Story 4.2/4.3 til `done` via `bmad-code-review`.

## 2026-12-13 kl. 14:50 — Lars Tellef Risøy (sluttføring: #66, ren klone, kontrollert testkjøring)

### Oppgave
Sluttføringsmandat 13.12: kontrollere nye leveranser, merge PR-er med oppfylte kvalitetsporter, uavhengig godkjenning av #66 og #71, ren klone og sensorkontroll, dokumentere testfeil. Funksjonsfrys; ingen betalte API-kall.

### Plan
- Status fra GitHub (PR-er, reviews, CI), gjennomgang av #66 og #71.
- Ren klone av `origin/main`: `npm ci`, typecheck, build, test.
- Koordinere testkjøring med den andre økten (Story 3.11 / `fr20`).

### Resultat
- **#66 (4.2 klientfrist) merget** som `c73ddd1` etter Lars' egen godkjenning på `0d9f7d8`, grønn CI (Node 24 og 26). Koden er gjennomgått: én frist over hoder og kropp, abort, tidtaker ryddes. Testene dekker 130 s, 130 s − 1 ms, hengende kropp og avvist fetch.
- **#71 (Safari-stikkprøve) ikke merget:** godkjent av Lars på `06d8a84`, men DIRTY etter merge av #66. Konflikt kun i `.logs/elias-wahlquist-sonsteng/issues.md`; begge sider skal beholdes. Push til Elias' branch ble avvist av tillatelsessystemet og ikke omgått. Konflikten er ikke løst på GitHub.
- Agentens første forsøk på `gh pr review`/`gh pr merge` ble avvist; Lars godkjente selv på GitHub, deretter ble #66 merget.
- **Ren klone av `origin/main` e425aaa (før #66), Node 24.19:** `npm ci`, typecheck og build grønne.
  - Første `npm test` (kjørt samtidig med den andre økten): 2515 av 2520 bestått. Feilet: `tests/server/startup.test.ts` (port opptatt), `App.test.tsx` F1 «1999 og 2100», `FullforingIApp.test.tsx`, `NyAktivitetModal.test.tsx`, `RedigerAktivitet.test.tsx`.
  - Målrettet kjøring av de fem filene (fortsatt med konkurrerende prosesser): fire startup-tester feilet på 20 s tidsavbrudd.
  - Den andre økten kjørte vitest i `worktrees\fr20` samtidig. Etter koordinering og et eksklusivt vindu ga én full kjøring **95 filer og 2520 av 2520 bestått**, 178 s. Tolkning: tidsavbrudd under last, ikke kodefeil. Ikke bevist; én ren kjøring. Samme to langsomme tester (App F1 1999/2100, planFor-tilfellet) feilet også i den andre øktens kjøring.
  - Ikke kjørt på `origin/main` etter #66 (fetch til klonen feilet); #66 har egne tester og CI er grønn.
- Øvrige PR-er: #65 og #30 er APPROVED, men drafts med åpne vilkår (1.3 `done`, ekstern C-5); ikke merget. #61, #70 og #71 er DIRTY; #67 stablet på #61; nye #77, #76, #73, #72 venter på Elias' uavhengige review.

### Åpne punkter
- #71 har konflikt i Elias' `issues.md` (behold begge sider); må løses av Elias eller etter avtale/tillatelse for push til hans branch, deretter ny godkjenning om GitHub krever det.
- Testfeil i ren klone: årsak sannsynlig last (tidsavbrudd), ikke fastslått. Kontrollkjør hele suiten på `origin/main` etter #66 uten konkurrerende prosesser; vurder å øke tidsgrensen for startup-testene og App F1 1999/2100 hvis feilen gjentar seg.
- Sensorkontroll (README, ren installasjon, demo-modus) er ikke fullført; lokal `main` er utdatert, bruk `origin/main`. Skilles fra endelig sluttverifikasjon.
- Avventer sluttbygget: avsluttende NFR-6 og endelig SM-2.
- Menneskelig: Elias' review av #77, #76, #73, #72, #65; Sebastians gruppebekreftelse av #67; avklare #61/#70/#71-konflikter; #64/FR-20 (#78) hos den andre økten.
- KI-loggutkast `docs/ki-logg/2026-12-13-sluttforing-66-og-sensorkontroll.md` er skrevet (ukommittert, `IKKE KONTROLLERT`); Lars kontrollerer før det lagres. Sensorkontroll av `origin/main` c73ddd1 er gjort: installasjon, typecheck, build og demo ok, hygiene ok; README er utdatert (Elias: #61/#67, TEKNISK-03 i README).

## 2026-12-13 kl. 16:30 — Lars Tellef Risøy (fortsettelse: merger, KI-loggkontroll, klargjøring av sluttrunden)

### Oppgave
Følge Lars' beslutninger 13.12: #77 skal ha KI-logg før merge, 1.3 `done` (#65) gjelder etter Elias' bekreftelse, README/spec 4.2/4.3 ligger hos Elias, foreløpig sensorkontroll gjelder bare den kontrollerte committen. Klargjøre KI-loggkontroll samlet og sluttrunden (sensorkontroll, SM-2, NFR-6).

### Plan
- Kontrollere CI på `main`, gates for #65 og de øvrige PR-ene.
- KI-loggutkast for #77 (prompter fra historikken til økten som skrev #77) og for denne økten.
- Beskrive hva som må gjøres når sluttbygget foreligger.

### Resultat
- Merget etter kontroll av godkjenning på gjeldende innhold, grønn CI og kontrollert KI-logg: #73 (`dc7933c`), #71 (`aea9593`), #72 (`e47a7e3`), #65 (`5cff85a`; Elias godkjente `148f2b3` og bekreftet 1.3 `done` 13.12). CI på `main` grønn for `e47a7e3`.
- Foreløpig sensorkontroll av `origin/main` `c73ddd1` (installasjon, typecheck, build, demo, hygiene) er testbevis for den committen, ikke endelig sluttverifikasjon. README på `main` er utdatert; Elias fører den.
- KI-loggutkast (ukommittert, `IKKE KONTROLLERT`): `docs/ki-logg/2026-12-13-teknisk-03-resultat.md` (til #77) og `docs/ki-logg/2026-12-13-sluttforing-66-og-sensorkontroll.md` (denne økten). Lars kontrollerer; deretter committes den første på #77-branchen og den andre på en egnet branch.
- Ikke merget: #77 (venter på KI-logg), #76 (min nye logg etter Elias' godkjenning, CI), #61 og #70 (DIRTY, Elias), #67 (stablet på #61), #64, #78, #74, #75, #51, #30, #19 (drafts eller åpne vilkår).

### Klargjøring av sluttrunden (når sluttbygget foreligger)
- **Sluttbygget** = `main` etter #64 (UX 3.11), #78 (FR-20) og Elias' README/BMAD-PR-er. Avgjør først om #64/#78 endrer det NFR-6-målingene dekker (N1–N5: årsbytte, zoom, månedsnavigasjon, åpne aktivitet); `docs/testplan/nfr6-formell-maling-2026-12-11.md` har kriteriet.
- **NFR-6:** kjøreinstruks i `scripts/nfr6/README.md` («Kjøreinstruks for de 30 formelle målingene»): `git switch main && git pull`, `npm ci`, `npm run build`; ingen andre programmer eller instanser (port 3101); Edge og Chrome med `node --import tsx scripts/nfr6/maal-spor.mjs . <msedge|chrome> docs/testplan/planfiler/FIKTIV-nfr6-300-aktiviteter.json <ut-mappe>`; alle 30 føres, ingen forkastes. Må ikke kjøres samtidig med andre vitest- eller nettleserprosesser.
- **Full testkjøring:** `npm run typecheck`, `npm test`, `npm run build` på sluttbygget i eksklusivt vindu (ingen andre økter; sjekk først at ingen vitest-prosesser kjører, og at porter 3000/3101 er ledige).
- **Sensorkontroll:** ren klone av `origin/main`: `npm ci`, typecheck, build, test, `npm run demo` og analyse av `TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx`; README-innhold (status, TEKNISK-03-resultat, tidsgrenser 120 s/130 s, C-5-vei) mot faktisk adferd; hygiene (ingen `.env`, `data/`, `.lnk`, nøkler; FIKTIV-merking).
- **SM-2:** `docs/testplan/sm2-kryssliste.md` (#51, draft) regenereres mot sluttbygget; avklar først hvem som fører UX-relaterte rader (Sebastian) og at #51/#19 ikke lukkes før innholdet er ivaretatt.
- **Story 4.2/4.3 til `done`:** `bmad-code-review` i fersk økt etter at Elias har ført TEKNISK-03 i spec 4.2/4.3 og rettet spec 4.2 `status: 'done'` mot `sprint-status.yaml` (`review`).

### Åpne punkter
- Lars: kontrollere og godkjenne de to KI-loggutkastene; så committes #77-loggen og #77 kan merges.
- Elias: løse konflikter i #61 og #70, ny godkjenning av #76, README og spec 4.2/4.3.
- Sebastian: #64, bekreftelse av restrisikoene i #67; FR-20 (#78) hører til den andre økten.
- Sluttbygget: full testkjøring, sensorkontroll, NFR-6, SM-2, 4.2/4.3 `done`.
