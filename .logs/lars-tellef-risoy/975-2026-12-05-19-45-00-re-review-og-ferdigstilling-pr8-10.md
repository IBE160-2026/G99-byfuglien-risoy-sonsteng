# Re-review og ferdigstilling av PR #8–10

## 2026-12-05 kl. 19:45 — Lars T Risøy

### Oppgave
Målrettet re-review av PR #9 og #10 og samlet ferdigstilling av PR #8–10 med mål om snarlig merge.

### Plan
- Re-review, kvalitetsporter, nettleserkontroll (C1), stikkprøve (A1), KI-logger og CHECKPOINT 1 (A2/A4).
- Avgrenset `bmad-correct-course` og dokumentrettinger (C2/C3) i egne worktrees per branch.

### Resultat
- C1: egne opphav slipper gjennom proxyen, fremmede og `null` gir 403.
- A1 godkjent (KI-støttet, basert på kildeutdrag). CHECKPOINT 1 besluttet ført som prosessavvik.
- Dokumentendringer gjort på alle tre branchene, ukommittert da loggen ble skrevet. Tester ikke kjørt på endringene.
- `sprint-status.yaml` er redigert manuelt til `in-progress`; `bmad-code-review` er ikke kjørt.

### Åpne punkter
- Utsettelse av ordlydsgodkjenningen til Story 3.3b forankres med Elias og Sebastian.
- Elias orienteres om presiseringen av AD-11 (kildefeil i eval-fasiten).
- TEST-04-perioden føres i eval-fasiten, uavhengig av demo-svarene.
- Presiseringen i testplanen og `epics.md` bevares ved fletting av PR #18 og #19.
- Story 3.1, 3.2 og 3.3a settes til `done` gjennom workflowen når kvalitetsportene er oppfylt.
