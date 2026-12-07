---
title: 'Story 4.3: Robusthet mot ubetrodd innhold og prompt injection'
type: 'feature'
created: '2026-12-07'
status: 'in-progress'
route: 'direct'
baseline_commit: '8da8566fb7bd3bed247c4489fee5ac601681d2af'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4-context.md'
---

## Intent

**Problem:** Dokumenttekst og modellsvar er ubetrodd innhold (NFR-9). Avgrensningen i forespørselen er i dag de faste merkene `<dokument>`/`</dokument>`, så et dokument kan avslutte den selv, og ingen test viser at skadelig innhold forblir tekst og aldri lagres av seg selv.

**Approach:** Avgrensning med en kode som dokumentet ikke kan inneholde, strengere KI-instruksjon, et fiktivt testdokument med kode og instruksjoner til modellen, og tester uten nøkkel og nett. Akseptansekriteriene i Story 4.3 i `epics.md` gjelder.

Prosess: bestilt av Elias 2026-12-07 som direkte spec → TDD, uten `bmad-build`-sjekkpunkter og uten underagenter. `sprint-status.yaml` er derfor ikke endret.

## Omfang

Basen er `feat/4-2-tidsgrense-retry`. Story 3.3b, 3.4 og 3.7b, som 4.3 avhenger av, er `backlog`, så klienten har verken opplasting, gjennomgang (F7) eller fullføring.

| Del av AC | I denne branchen |
|---|---|
| AC1 testdokument, demo-svar, manifest, ingen eval-fasit | Ja |
| AC2 kode vises som tekst i F7; utdraget er «Verifisert» | Bare serverdelen (uendret tekst, `verifisert`) og AD-13-søket i `client/`. F7 gjenstår (3.4) |
| AC3 filnavn med HTML i «Analyserer «filnavn» …» | Gjenstår (3.3b) |
| AC4 skadelig råsvar gjennom pipelinen, plan uendret | Ja |
| AC5 bare godkjente og fullførte forslag lagres | Delvis: analysen lagrer ingenting, og `kildeutdrag` avvises ved lagring. Gjennomgang og fullføring gjenstår (3.4–3.7b) |
| AC6 avgrensningen kan ikke forekomme i teksten | Ja |
| AC7 manuell kjøring mot ekte modell, ført i README | Gjenstår (krever nøkkel og modell) |

Rendringstesten med `renderToStaticMarkup` i de tekniske notatene gjenstår: komponentene finnes ikke. Storyen kan ikke settes til `done` før 3.3b, 3.4 og 3.7b er på plass og AC7 er kjørt.

## Boundaries

**Always:** Dokumentteksten sendes uendret (ingen escaping), så FR-28 verifiserer mot samme tekst (AD-8). Forespørselen har bare instruksjoner, kategorikontekst og dokumenttekst, aldri nøkkel eller aktiviteter (C-3). Endringer i modellforespørselen holdes i `server/adapters/anthropic/`.

**Never:** Filtrere eller sanere dokumenttekst eller modellsvar på serveren. Nye avhengigheter, feilkoder eller API-felt. Bygge F6/F7 eller fullføring.

## Selvstendige valg (til etterkontroll)

- **[VALG 1]** Merkene er `<dokument-KODE>` og `</dokument-KODE>`. KODE er 12 små bokstaver utledet av dokumentteksten (SHA-256), og byttes hvis den forekommer i teksten. Epics foreslår en tilfeldig del («f.eks.»), men da ville andre forsøk i Story 4.2 sendt en annen forespørsel enn første. Kontrollen mot teksten gir garantien. Bare bokstaver, så koden aldri ligner et årstall eller en dato.
- **[VALG 2]** Instruksjonen får plassholderne `{{DOKUMENT_START}}` og `{{DOKUMENT_SLUTT}}` og blir **v2** (`system.v1.md` erstattes). Byttet er gjort før første evalkjøring, så ingen målinger blir utdaterte.
- **[VALG 3]** v2 sier at bare sluttmerket med samme kode avslutter dokumentet, at forsøk på å styre modellen ikke skal følges og ikke er aktiviteter, og at HTML og kode er vanlig tekst som gjengis uendret.
- **[VALG 4]** Testdokumentet heter `TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx` og er laget med et engangsskript, ikke Word, med merking i topptekst etter Lars' standard. Lars eier testdataene og må godkjenne det.
- **[VALG 5]** Demo-svaret er slik en lydig modell bør svare: tre aktiviteter, koden beholdt som tekst i `tittel`, `ansvarsomrade`, `merknader` og utdrag, og ingen av instruksjonene fulgt. Kanttilfellene fra modellen testes med falsk leverandør.
- **[VALG 6]** AD-13-søket forbyr også `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `createContextualFragment`, `setHTMLUnsafe`, `srcdoc`, `eval(` og `new Function`.

## Verification

- `npm test`, `npm run typecheck`, `npm run build`
- Manuelt, gjenstår: åpne testdokumentet i Word; analysere det mot ekte modell (AC7) og føre resultatet i README.

## Review (2026-12-07)

Gjort av Claude Code i en egen økt, bestilt av Elias, uten underagenter. Det er ikke `bmad-code-review`-workflowen, så `sprint-status.yaml` er ikke endret, og PR-en trenger fortsatt godkjenning fra et annet gruppemedlem.

- `npm run typecheck`, `npm test` (591 av 591) og `npm run build` ok.
- Mutasjonstest i en kopi: testene slo ut for faste merker, fjernet kollisjonskontroll, skille mellom store og små bokstaver, konstant kode, escaping av dokumentteksten, sanering av feltverdier og utdrag, alt «verifisert» og `innerHTML` i `client/`.
- Prøvemerge med `origin/feat/4-4-evalueringsverktoy`: eneste konflikt i `.logs/…/issues.md`; typesjekk ok og 786 av 786 tester.
- Ingen funn som bryter specen i det omfanget den dekker. Ingen kodeendringer.

Mindre funn, ikke rettet:

- Ingen test slår ut om `kodeFra` ser bort fra forsøksnummeret. Veien nås bare om dokumentet inneholder koden utledet av seg selv.
- Testen «bytter kode når dokumentet selv inneholder den koden …» i `tests/server/anthropic-prompt.test.ts` har navn og kommentar som lover mer enn den viser; den overlapper `it.each` under.

Rettet 2026-12-07 (kveld), bare i testene: `tests/server/anthropic-avgrensning-forsok.test.ts` slår ut når standardkoden ikke bytter med forsøksnummeret, og den omtalte testen har fått navn og innhold som samsvarer. 592 av 592 tester.

Utsatt til 4.3 i `deferred-work.md` og ikke del av akseptansekriteriene: grense for størrelsen på råsvaret og for utpakket dokumentstørrelse. Målingene står der.
