# Gjennomføringsmandat: sluttføring av Sambandet v1

## 2026-12-13 kl. 14:35 — Elias

### Oppgave
Ferdigstille Elias' PR-er (#66, #71, #61, #67, #70) etter Lars' beslutninger 13.12, kontrollere Lars' PR-er (#73, #76, #65, #72) uten å godkjenne på Elias' vegne, og klargjøre ekstern brukertest (SM-1 → C-5 → SM-4).

### Plan
- `git fetch`, PR-status, merge `origin/main` inn i hver egen branch, rette, teste der kode er berørt, pushe.
- Review av Lars' PR-er mot repoet; ferdige `gh pr review`-kommandoer i sluttrapporten.
- Fasilitatorguide: `docs/testplan/ekstern-brukertest-fasilitatorguide.md`, tørrkjøring av ren oppstart i scratchpad.

### Resultat
- **#66** (`0d9f7d8`): main flettet inn; 4.2 `done` → `review`; duplisert implementasjonsnotat slått sammen; «Kontrollert av: Lars Tellef Risøy, 13.12.2026». typecheck ok, 96 filer/2524 tester ok, build ok.
- **#71** (`06d8a84`): miljøopplysninger (grunncommit `adf6149` og Node v24.22.3 avlest 13.12, viewport oppgitt), S-06 presisert, S-05-forbehold beholdt, S-04 akseptert; Lars' kontroll i KI-loggen.
- **#61** (`f5bfbd9`): 3.8 `review`; de to manglende promptene hentet ordrett fra lokal samtalehistorikk; henvisninger oppdatert.
- **#67** (`7bf73ff`): #61 flettet inn; doble `status:` → `historikk:`/`status:`; «foreslått, ikke vedtatt» med Lars' støtte og to presiseringer; tabell for gruppebekreftelse i spec 4.3; 3-7b `review`.
- **#70** (`f799d90`): 3.5 og 3.6 tilbake til `review`; tre kontrollsignaturer på Lars' novemberlogger trukket tilbake; R1–R7-omtale rettet (bare R2/R3 manuelle). PR-beskrivelsene til #70 og #61 rettet.
- `last_updated` i `sprint-status.yaml` satt likt (`12-13-2026 14:00`) på alle fem branchene.
- Review (ikke postet): #73 (ok), #76 (ok, klokkeslett i overskrifter etter commit-tid), #65 (1.3 `done` forsvarlig med dokumenterte unntak), #72 (ok med to utdaterte funn).
- Tørrkjøring av ren klone av `origin/main` (`e425aaa`): `npm ci` og `npm run demo` gir 200 på `/` og `/api/activities`.
- Guide + sesjonslogg på ny branch `docs/ekstern-brukertest-2026-12-13`.

### Åpne punkter
- Gruppemedlem kontrollerer KI-loggene på #61 (fire), #67, #70 og Lars' tre novemberlogger; KI-logg for denne økten er bare utkast.
- Uavhengig `bmad-code-review` for 3.5, 3.6, 3.8 og 4.2 før `done`.
- Gruppebekreftelse av de tre restrisikoene (#67).
- Lars godkjenner SM-1/SM-4-utkastene (#51) og dokumentvalget; README med `git clone` (#30/#74) bør være på `main` før C-5.
- Forventet konflikt i `issues.md` og `sprint-status.yaml` når #61/#66/#67/#70 merges etter hverandre.
