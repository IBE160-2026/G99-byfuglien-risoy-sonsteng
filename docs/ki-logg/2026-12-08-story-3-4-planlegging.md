# 2026-12-08 — Story 3.4 planlegging (spec for F7 med kildeutdrag)

- **Deltakere:** Sebastian Byfuglien
- **KI-verktøy:** Claude Code (Claude Opus 5.5) med BMAD-workflowen `bmad-build`, og subagenter for kontekstkompilering, UX-søk og spec-review
- **Kontrollert av:** Lars Tellef Risøy, 2026-12-10

## Oppgave

Lage og godkjenne specen for Story 3.4 «Gjennomgå forslag med kildeutdrag», og stoppe ved godkjenningspunktet. Implementeringen skal gjøres med TDD i en fersk økt.

## Prompt (ordrett)

1. `/bmad-build 3-4-gjennomgå-forslag-med-kildeutdrag`
2. Svar på spørsmålet om subagenter: «Ja, bruk subagenter (Recommended)»
3. Svar på fire UX-spørsmål (se UX-beslutninger nedenfor).
4. > Review spec.
   >
   > Jeg godkjenner den overordnede løsningen og de presenterte designvalgene.
   >
   > Behold Story 3.4 samlet. Lengden på omtrent 2800 tokens aksepteres fordi storyen har ett sammenhengende mål.
   >
   > Gjennomfør én målrettet spec-review før endelig godkjenning.
   >
   > Kontroller særskilt:
   >
   > 1. At GjennomgangTilstand legger et godt grunnlag for 3.5–3.7b, uten å implementere senere stories eller introdusere parallelle tilstandsmodeller.
   > [...]
   > 8. At endringen av de seks 3.3b-testene bevarer deres opprinnelige testintensjon.
   >
   > ## Testing
   >
   > Faktisk RED før funksjonell implementering.
   > [...]
   > Stopp ved godkjenningspunktet. Jeg vil deretter velge Godkjenn og stopp, slik at implementeringen kan gjennomføres i en fersk context.
   >
   > Minimer tokenbruk.
5. > Godkjenn og stopp.
   >
   > Jeg godkjenner den reviderte spesifikasjonen for Story 3.4, inkludert alle åtte rettelser fra spec-reviewen.
   >
   > Behold storyen samlet.
   >
   > Sett status til ready-for-dev gjennom workflowen, dokumenter beslutningene og ferdigstill nødvendige prosjektartefakter.
   >
   > Ingen ytterligere spec-review eller planlegging.
   >
   > Ikke start implementeringen i denne økten. Ingen push eller merge.
   >
   > Neste steg er implementering i fersk context med TDD.
6. > Lag et kort KI-loggutkast for planleggingsøkten med de faktiske promptene, mine fire UX-beslutninger, de åtte rettelsene fra spec-reviewen og min endelige godkjenning.
   > [...]

## Hva KI leverte

- `epic-3-context.md` er kompilert på nytt (subagent), fordi `epics.md` var endret etter forrige versjon.
- Utkast til `_bmad-output/implementation-artifacts/spec-3-4-gjennomga-forslag-med-kildeutdrag.md`, på grunnlag av `epics.md` › 3.4, UX-spinene og mocken `key-f7-gjennomgang.html` (subagent) og eksisterende kode (`Gjennomgang.tsx`, `App.tsx`, `valider()`, `Feltmelding`, `visDato`).
- Fire åpne spørsmål der spinene ikke ga svar.
- En målrettet spec-review (subagent) med åtte funn. KI kontrollerte to av funnene mot koden (`Slettebekreftelse.tsx:14`, `server/core/forslag.ts:42`) og arbeidet alle åtte inn i specen.
- Sesjonslogg `.logs/sebastian-byfuglien/997-…-story-3-4-kildeutdrag.md`. Commits `5aac134` (spec og kontekst) og `f2ecccc` (logg).

**UX-beslutninger (Sebastian, UX-ansvarlig, [FORELØPIG] ordlyd):**
1. h1 i F7 er «Gjennomgang – ‹filnavn›», som i mocken.
2. Når tittelen mangler, står det «N. (tittel mangler)».
3. «Vis alle forslag (M)» står i toppfeltet når oversikten er skjult.
4. Fokus blir i listen når et forslag aktiveres.

**Rettelser fra spec-reviewen:**
1. Tilstanden får fast form med `startGjennomgang()`. `behandling` har forslags-id som nøkkel, og `forslag` er eneste kilde for feltverdiene.
2. N i «N.» og «N av M» er posisjonen i listen. Id brukes bare som nøkkel.
3. Reserveteksten for årsak følger `Feltmelding`, og visningen av tomme *manglende* verdier er angitt.
4. Fokus styres med én mekanisme, engangsfeltet `fokusmal`. Det aktive forslaget har `aria-current` og ordet «Aktiv».
5. Lange tekster brytes med `overflow-wrap: anywhere`, og sonene har `min-width: 0`.
6. TEKNISK-03 testes gjennom kjernen for alle felt, merknader og utdrag, ikke bare titler.
7. Importen av `visDato` i `Slettebekreftelse.tsx` flyttes også.
8. 3.3b-testene beholder sin intensjon. Rekkefølgen sjekkes på navnet til listeknappene.

**Endelig godkjenning:** Sebastian valgte «Godkjenn og stopp» 2026-12-08 (prompt 5). Specen ble satt til `ready-for-dev`.

## Hva vi endret og hvorfor

*Skrevet av Sebastian med bistand fra ChatGPT, gjennomgått og godkjent av ham (innlimt 10.12.2026, uendret). Dette er hans beslutninger, ikke KI-arbeid.*

Jeg valgte å videreutvikle eksisterende F7 fremfor å etablere en parallell gjennomgangsløsning. Gjennom fire UX-beslutninger avklarte jeg overskrift, manglende titler, plassering av forslagsoversikten og fokusstyring. Jeg beholdt storyen samlet til tross for at spesifikasjonen oversteg anbefalt lengde, fordi funksjonaliteten utgjorde én sammenhengende brukerflyt. En målrettet spec-review identifiserte åtte mangler som ble rettet før jeg godkjente implementeringen. Jeg valgte deretter å starte implementeringen i en fersk kontekst for å redusere risikoen for at viktige krav gikk tapt.

## Testing

Ikke testet. Ingen kode ble skrevet, og ingen tester ble kjørt i økten.

## Kontroll og avvik (valgfri)

- Specen ble kontrollert av Sebastian ved godkjenningspunktet, etter en spec-review gjort av en subagent.
- Kontekstkompileringen fant ett avvik: `MODEL_NOT_CONFIGURED` står som [FORELØPIG] i `epics.md`, selv om ordlyden ble beholdt 2026-12-06. Det følges opp senere, som allerede dokumentert i `issues.md` og `deferred-work.md`.
