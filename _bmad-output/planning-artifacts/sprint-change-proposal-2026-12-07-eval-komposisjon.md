# Sprint Change Proposal 2026-12-07: komposisjon i `npm run eval`

- **Status:** Vedtatt av gruppen 2026-12-07: godkjent av Elias Wahlquist Sønsteng og Lars Tellef Risøy; Sebastian Byfuglien har godkjent muntlig (gjengitt av Lars). Arkitekturspinen, `AGENTS.md` og arkitekturens `.memlog.md` er oppdatert tilsvarende.
- **Utløser:** Story 4.4, funn F1 i code review og punkt 4 i review av PR #35 (Lars Tellef Risøy 2026-12-07)
- **Modus:** batch, avgrenset. Utarbeidet av KI-agent (Claude Code); `checklist.md` i `bmad-correct-course` er ikke gjennomgått punkt for punkt.
- **Godkjennes av:** gruppen, eller Elias Wahlquist Sønsteng hvis gruppen har gitt arkitekturansvaret fullmakt (endring i vedtatt arkitektur)

## 1. Problem

Spinen og `AGENTS.md` sier at bare `server/main.ts` kobler porter til adaptere. `npm run eval` må kjøre den samme analyse-pipelinen med den ekte språkmodellen uten å starte webserveren, og `scripts/eval/analyse.ts` kobler derfor adapterne selv. Elias valgte dette ved CHECKPOINT 1 (2026-12-06), men unntaket står bare i story-specen.

## 2. Konsekvensanalyse

| Område | Vurdering |
|---|---|
| Epic og stories | Story 4.4. Kan ikke settes til `done` før avviket er avgjort |
| PRD og UX | Ingen |
| Arkitektur | Setningen under «Design Paradigm» presiseres; ingen AD endres |
| Kode og tester | Ingen. En test viser at eval og `POST /api/analyze` gir samme forslag |

## 3. Valgt løsning

Direkte justering: tillat ett navngitt unntak. Alternativet, å flytte komposisjonen til en egen modul i `server/` som både `main.ts` og eval bruker, endrer kode i to stories rett før innlevering uten å gi brukeren noe, og er ikke anbefalt.

## 4. Foreslåtte endringer

**ARCHITECTURE-SPINE.md, «Design Paradigm»**

Før: «Bare `server/main.ts` kobler porter til adaptere.»

Etter: «Bare `server/main.ts` kobler porter til adaptere. Unntak: `scripts/eval/` kobler Anthropic-adapteren og tekstuttrekket til den samme kjernen for `npm run eval`, som kjøres manuelt og aldri er en del av appen.»

**AGENTS.md, «Conventions that differ from defaults»**

Før: «bare `server/main.ts` kobler porter til adaptere.»

Etter: «bare `server/main.ts` (og `scripts/eval/` for `npm run eval`) kobler porter til adaptere.»

## 5. Overlevering

Ved godkjenning: endre de to filene og føre en linje i arkitekturens `.memlog.md`.
