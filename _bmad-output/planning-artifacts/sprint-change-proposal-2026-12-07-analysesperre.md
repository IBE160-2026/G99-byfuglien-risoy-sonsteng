# Sprint Change Proposal 2026-12-07: analysesperren når tekstuttrekket henger

- **Status:** Godkjent av Elias Wahlquist Sønsteng 2026-12-07. Endringen i punkt 4 er ført i `epics.md`.
- **Utløser:** review av PR #34 (Story 4.2), funn D1, Lars Tellef Risøy 2026-12-07
- **Modus:** batch, avgrenset. Utarbeidet av KI-agent (Claude Code); `checklist.md` i `bmad-correct-course` er ikke gjennomgått punkt for punkt.
- **Godkjennes av:** Elias Wahlquist Sønsteng (arkitektur)

## 1. Problem

To artefakter sier ulike ting om når analysesperren (`ANALYSIS_BUSY`) frigjøres:

| Kilde | Tekst |
|---|---|
| AD-8 (spinen) | «Serveren kjører bare én analyse om gangen» |
| Story 4.2, teknisk notat (`epics.md`) | «frigjøres i `finally`, også ved tidsgrense og avbrudd» |
| Spec 4.2, I/O-matrisen (godkjent 2026-12-05) | Henger uttrekket, holdes sperren til uttrekket faktisk er ferdig |

Koden følger AD-8 og specen. Tekstuttrekket kan ikke avbrytes, så å slippe sperren ved fristen ville gitt to analyser samtidig.

Akseptansekriteriet «ingen `ANALYSIS_BUSY` etter tidsgrensen» står under forutsetningen at **leverandøren** ikke svarer, og er oppfylt og testet. Motstriden gjelder bare det tekniske notatet.

## 2. Konsekvensanalyse

| Område | Vurdering |
|---|---|
| Epic og stories | Ett teknisk notat i Story 4.2 |
| PRD og UX | Ingen endring. Ordlyden i `ANALYSIS_TIMEOUT` vurderes av Sebastian: mens uttrekket henger, gir «Prøv igjen» `ANALYSIS_BUSY` |
| Arkitektur | AD-8 beholdes uendret |
| Kode og tester | Ingen |
| Restrisiko | Et uttrekk som aldri blir ferdig, krever omstart av appen (ført i `deferred-work.md`) |

## 3. Valgt løsning

Direkte justering av notatet. Alternativet, å slippe sperren ved fristen, bryter AD-8 og er forkastet.

## 4. Foreslått endring

`epics.md`, Story 4.2, tekniske notater:

**Før:** «Analyselåsen (`ANALYSIS_BUSY`) frigjøres i `finally`, også ved tidsgrense og avbrudd.»

**Etter:** «Analyselåsen (`ANALYSIS_BUSY`) frigjøres i `finally`, også ved tidsgrense og avbrudd. Unntaket er et tekstuttrekk som fortsatt arbeider: det kan ikke avbrytes, så låsen holdes til det er ferdig (AD-8, én analyse om gangen). Kriteriet om ingen `ANALYSIS_BUSY` etter tidsgrensen gjelder når leverandøren ikke svarer.»

## 5. Overlevering

- **Elias:** godkjenne eller endre. Ved godkjenning føres endringen i `epics.md` og en linje i arkitekturens `.memlog.md`.
- **Sebastian:** tas med ved vurderingen av `ANALYSIS_TIMEOUT`-teksten.
