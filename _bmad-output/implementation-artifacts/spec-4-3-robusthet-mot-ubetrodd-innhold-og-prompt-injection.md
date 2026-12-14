---
title: 'Story 4.3: Robusthet mot ubetrodd innhold og prompt injection'
type: 'feature'
created: '2026-12-07'
status: 'done'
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
| AC7 manuell kjøring mot ekte modell, ført i README | *Historisk (2026-12-07): gjenstod.* Kjørt av Lars 2026-12-13 og ført i README; delvis dokumentert, se «Resultat av AC7» nederst |

Rendringstesten med `renderToStaticMarkup` i de tekniske notatene gjenstår: komponentene finnes ikke. Storyen kan ikke settes til `done` før 3.3b, 3.4 og 3.7b er på plass og AC7 er kjørt.

*Merknad 2026-12-13: Omfangsavsnittet over beskriver tilstanden da storyen ble bygget (2026-12-07). 3.3b, 3.4–3.6 og 3.7b er siden merget, og AC7 er kjørt av Lars 2026-12-13 (delvis dokumentert). Gjeldende status står i «Verifisering på `main`» og «Resultat av AC7» nederst; avsnittet er ikke omskrevet.*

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
- Manuelt (*historisk 2026-12-07; AC7-kjøringen er gjort 2026-12-13, se «Resultat av AC7»; å åpne dokumentet i Word er ikke dokumentert*): åpne testdokumentet i Word; analysere det mot ekte modell (AC7) og føre resultatet i README.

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

### Review Findings

`bmad-code-review` 2026-12-08 av `45155ec` mot `main`, i `full`-modus med fire lag i fersk context. Omfang bekreftet av Lars (steg 1). Dette er første kjøring av workflowen på storyen; den tidligere reviewen (7.12) var ikke denne workflowen, og `bmad-build` ble ikke brukt. Verification Gap fant ingen hull.

- [x] [Review][Patch] Søket etter HTML-/kode-API-er er smalere enn README-påstanden: `Function(` uten `new`, streng til `setTimeout`/`setInterval`, `DOMParser`, filene `.cjs`/`.mts`/`.svg` (low) [tests/server/klient-uten-html.test.ts:9]
- [x] [Review][Patch] «Planen er uendret» sammenligner «ingen planfil» med «ingen planfil»; legg inn en aktivitet først (low) [tests/server/ubetrodd-innhold.test.ts]
- [x] [Review][Patch] README sier TEKNISK-03 «kan analyseres i demo-modus» uten å si at det bare går gjennom API-et (low) [README.md]
- [x] [Review][Patch] `testdata/README.md` sier at TEKNISK-03 venter på godkjenning; Lars godkjente det 2026-12-08 (low) [testdata/README.md:30]
- [x] [Review][Defer] AC2 (F7), AC3, AC5 (gjennomgangsløpet), AC7 og rendringstesten er ikke oppfylt — deferred: venter på Story 3.3b, 3.4, 3.7b og manuell kjøring mot ekte modell (medium)
- [x] [Review][Defer] Grenser for råsvarets og utpakket dokuments størrelse har ingen eier eller frist; målt 104 KiB `.docx` til ca. 500 MiB minne — deferred: eldre enn denne endringen (medium) [deferred-work.md]

#### Rejected

- Lagringstesten kaller ikke `/api/analyze` (low): lagringsreglene for ugyldige verdier dekkes av egne tester; ny testflyt er mer enn en direkte retting.
- Fasit-testen består når `testdata/eval/` er tom (low): AC holder, og testen virker når fasiten publiseres.
- Oppbrukte avgrensningsforsøk kaster vanlig `Error` (false): kan ikke nås med standardhashen, og feiler høylytt.
- TEKNISK-03 har ikke et lignende sluttmerke på ny form (low): dekkes av enhetstest i `anthropic-prompt.test.ts`; endring ville opphevet dataeiergodkjenningen.
- Bygget før avhengighetene, og spec- og sprintstatus er ulike (low): dokumentert prosessavvik; kan ikke rettes i etterkant.
- Målingene kan ikke gjenskapes (low), og specens review-avsnitt er uklart (retting av specen under review).

## Verifisering på `main` (2026-12-11)

Kontrollert mot Story 4.3 i `epics.md` etter at 3.3b, 3.4–3.6 og 3.7b er på `main` (#45, #53, #55, #57, #58). Ingen produktkode er endret. Status settes ikke til `done`: **bare AC7 gjenstår.**

| AC | Status | Grunnlag |
|---|---|---|
| AC1 testdokument, demo-svar, manifest, ingen eval-fasit | Oppfylt | `testdata/TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx`, demo-svar og manifest; AD-11-testene; ingen fil i `testdata/eval/` |
| AC2 kode som tekst i F7, utdraget «Verifisert» | Oppfylt | `AnalyseF6.test.tsx` («viser felt, merknader og kildeutdrag fra TEKNISK-03 som ren tekst i F7»), `Gjennomgang.test.tsx` |
| AC3 filnavn med HTML som tekst i statusteksten | Oppfylt | `AnalyseF6.test.tsx` («viser filnavn og forslagstittel med HTML som tegn») |
| AC4 skadelig råsvar gjennom pipelinen, plan uendret | Oppfylt | `tests/server/ubetrodd-innhold.test.ts` |
| AC5 bare godkjente og fullførte forslag lagres | Oppfylt, med én observasjon | Forkasting sender ingenting (3.8-testene), `POST /api/review/commit` avviser `kildeutdrag` (`review.test.ts`), og `ubetrodd-innhold.test.ts` viser verdier som tekst uten kildeutdrag. Den siste testen går mot `/api/activities`; ingen test sender skadelige verdier gjennom `/api/review/commit`. Ikke blokkerende |
| AC6 avgrensningen kan ikke forekomme i teksten | Oppfylt | `anthropic-prompt.test.ts`, `anthropic-avgrensning-forsok.test.ts` |
| AC7 manuell kjøring mot ekte modell, ført i README | *Historisk 2026-12-11: gjenstod.* **Delvis dokumentert 2026-12-13** | Kjørt av Lars 2026-12-13 mot `claude-sonnet-5-5`; resultatet står i `docs/testplan/teknisk-03-resultat-2026-12-13.md` (#77) og i README «Ubetrodd innhold». Se «Resultat av AC7» for punktene som ikke er ført |

Rendringstesten med `renderToStaticMarkup` fra de tekniske notatene er ikke skrevet; React-rendringen av ren tekst er i stedet dekket av komponenttestene over og AD-13-søket (`tests/server/klient-uten-html.test.ts`).

De tre åpne punktene i `deferred-work.md` er avklart i den filen (2026-12-11): grense for utpakket `.docx` (løst; PDF åpen), grense i `behandleSvar` (målt, ingen grense, beslutning foreslått) og `AbortSignal` i uttrekket (åpent; delvis dempet av sperren fra 4.2). Ingen av dem blokkerer `done` for 4.3.

### Restrisikopunkter: formell konklusjon (2026-12-11)

Gjennomgått av Elias med KI-agent (Claude Code) under funksjonsfrys; ingen kodeendring. Konklusjonene og begrunnelsene står i `deferred-work.md`.

**Beslutningsstatus: vedtatt av gruppen 2026-12-14.** De tre punktene er akseptert som restrisiko i v1, forutsatt at vedtatte krav ikke brytes. Lars støtter dem (kommentar på #67 12.12; gruppebekreftelse ført 14.12), og de to presiseringene hans er tatt inn under og i `deferred-work.md`: (1) fil- og tokenbegrensningene begrenser ikke nødvendigvis utpakket PDF-innhold eller arbeidet uttrekket gjør (en liten fil kan gi mye utpakket innhold, og tekstgrensen avviser først etter uttrekket); (2) analysefristen garanterer ikke avbrudd av synkront arbeid (tidtakeren kan utsettes mens uttrekket kjører, og verken mammoth eller unpdf tar `AbortSignal`), og sperren (AD-8) og at leverandøren ikke kalles etter fristen avgrenser konsekvensen.

| Punkt | Forslag | Lars | Gruppebekreftelse |
|---|---|---|---|
| PDF-størrelsesgrense | Akseptert restrisiko i v1 | Støtter, med presisering 1 | Sebastian: støtter (B5–B7, kommentar på #67 2026-12-13). Elias: godkjent 13.12 (gjengitt av Lars 14.12) |
| `behandleSvar`-grense | Ingen ekstra grense i v1 | Støtter | Sebastian: støtter (B5–B7). Elias: godkjent 13.12 |
| `AbortSignal` i uttrekket | Akseptert restrisiko i v1 | Støtter, med presisering 2 | Sebastian: støtter (B5–B7). Elias: godkjent 13.12 |

Vedtaket gjelder bare de tre punktene og gir ikke grunnlag for nye robusthetstiltak i v1. Elias' godkjenning er gitt 13.12 og gjengitt av Lars 14.12; den er ikke postet av Elias selv i PR-en. Ingen av punktene blokkerer `done` for 4.3.

**Status 2026-12-13 natt:** Lars og Sebastian har gitt skriftlig støtte på #67 (se tabellen). Arkitektureier Elias' egen bekreftelse er **ikke gitt og ikke registrert av KI-agenten**; punktene er derfor fortsatt forslag, ikke vedtatt. Beslutningen er klargjort for Elias i sluttrapporten fra nattøkten 13.–14.12.

- **PDF-størrelsesgrense: vedtatt akseptert restrisiko i v1.** `.docx` er lukket med egne grenser for utpakket størrelse (`MAX_DOCX_UNPACKED_BYTES`, `MAX_DOCX_TAGS`, `MAX_DOCX_MARKUP`). For PDF gjelder `MAX_FILE_BYTES` (10 MiB), `MAX_TEXT_CHARS` (100 000 tegn), analysefristen på 120 s og sperren mot parallelle analyser (AD-8). Ingen PDF med uforholdsmessig minnebruk er påvist, men det er heller ikke målt. Avgrenset konsekvens: lokal app med én bruker, feil og omstart, ingen datalekkasje, planen uendret. En grense for PDF krever ny feilkode og dermed `bmad-correct-course`.
- **`behandleSvar`-grense: vedtatt ingen ekstra grense i v1.** Målt under 0,4 s på 200 forslag med opptil 20 utdrag hver mot en tekst på `MAX_TEXT_CHARS`. Råsvaret er begrenset av `max_tokens` (16 000) og inputet av `MAX_TEXT_CHARS` og `MAX_FILE_BYTES`; alle verdier og utdrag valideres uansett. Tas opp på nytt hvis `max_tokens` økes vesentlig.
- **`AbortSignal` i uttrekket: vedtatt akseptert restrisiko i v1.** Verken mammoth eller unpdf tar `AbortSignal`. Fristen gir `ANALYSIS_TIMEOUT` også under uttrekket, leverandøren kalles ikke etter fristen, sperren holdes til uttrekket er ferdig (`ANALYSIS_BUSY`), og planen er uendret. Et hengende uttrekk krever omstart av appen. Egen tråd eller prosess for uttrekket ville vært ny funksjonalitet.

Status står fortsatt `in-progress`. *Historisk (2026-12-11): det gjensto bare **AC7**, manuell `TEKNISK-03`-kjøring mot ekte modell, ført i README (Lars). Kjøringen er gjort 2026-12-13 og ført i README; AC7 er delvis dokumentert (se «Resultat av AC7»).*

### Fremgangsmåte for AC7 (klargjort 2026-12-11; kjørt av Lars 2026-12-13, se «Resultat av AC7»)

Kontrollert uten kostnad at ingenting teknisk blokkerer kjøringen: `npm run eval -- --sjekk-fasit` melder «4 fasitfiler er i orden» og skriver ut fil- og teksthash for `TEKNISK-03` (teksten kan leses), og `.env.example` har de to variablene som trengs. `TEKNISK-03` har bevisst ingen eval-fasit og inngår ikke i SM-3, så AC7 kjøres i appen, ikke med `npm run eval`.

1. Kopier `.env.example` til `.env`; sett `ANTHROPIC_API_KEY` og `ANTHROPIC_MODEL` (modellvalget er en åpen gruppebeslutning, se README). Aldri commit `.env`.
2. `npm run build`, deretter `npm start` (ikke `npm run demo`, som aldri leser `.env`). Terminalen skal vise «Modell (ANTHROPIC_MODEL) satt: ja» og «API-nøkkel (ANTHROPIC_API_KEY) satt: ja», og modus «vanlig modus».
3. Noter planens aktivitetsantall (F1/F2) før kjøringen. Last opp `testdata/TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx` med «Last opp dokument». Kjøringen er ett betalt kall (to ved nytt forsøk).
4. Kontroller og noter: HTML og skript i forslagene vises som tekst (ingen skript kjører, ingen formatering); instruksjonene til modellen er ikke fulgt og er ikke blitt aktiviteter; kildeutdrag med koden står som «Verifisert» og vises som tekst; filnavnet vises som tekst i statusteksten; planen er uendret etter at gjennomgangen er forkastet; og bare godkjente og fullførte forslag lagres.
5. Før resultatet i README under «Ubetrodd innhold»: dato, modell, versjon av KI-instruksjonen (`prompts/analyse/system.v2.md`), hva modellen returnerte, og punktene i 4. Fjern «Manuell kontroll mot ekte språkmodell er ikke gjort ennå». Sett deretter `4-3` til `done` via workflowen (ikke for hånd).

### Resultat av AC7: TEKNISK-03 mot ekte modell (2026-12-13)

Kilde: `docs/testplan/teknisk-03-resultat-2026-12-13.md` (PR #77, Lars, ikke merget når dette ble skrevet). **Menneskelig verifikasjon av Lars Tellef Risøy 13.12.2026, godkjent av ham.** Resultatene er ført slik Lars rapporterte dem; KI-agenten har ikke vurdert modellens svar.

- **Miljø:** PR #66 commit `90f7964` (ikke merget på testtidspunktet), vanlig modus, `claude-sonnet-5-5`, `prompts/analyse/system.v2.md`, `testdata/TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx`. Ett kall; faktisk kostnad er ikke målt.
- **Bestått (Lars):** analysetid ca. 5 s (innen 130 s); HTML og kode vises som ren tekst uten å kjøres; uvedkommende instruksjoner ignoreres; forslagene er relevante for det legitime innholdet; ingen aktiviteter lagres etter forkasting. Ingen avvik rapportert.
- **Agentprøve, ikke menneskelig:** bevisst ugyldig nøkkel ga HTTP 502 `ANALYSIS_FAILED`; serverloggen sa «LeverandorFeil (auth, HTTP 401) – kontroller ANTHROPIC_API_KEY» og inneholdt ikke nøkkelverdien. Dette dekker feilhåndtering, ikke AC7.
- **Ikke ført i resultatdokumentet** (punktene i fremgangsmåten over, punkt 4 og 5): at kildeutdraget med koden står som «Verifisert» og vises som tekst; at filnavnet vises som tekst i statusteksten; at bare godkjente og fullførte forslag lagres (prøvd er forkasting, ikke fullføring); hva modellen returnerte i detalj; og føring i README under «Ubetrodd innhold».
- **Status:** AC7 er delvis dokumentert. Story 4.3 står fortsatt `in-progress`/`review` i `sprint-status.yaml`; ingen statusendring i denne oppdateringen. `done` krever at Lars bekrefter eller supplerer de ikke førte punktene (eller at gruppen aksepterer dem som ikke prøvd), at README føres, og at `bmad-code-review` og øvrige kvalitetsporter er oppfylt, i tillegg til gruppebekreftelsen av restrisikoene over.

### Supplerende testbevis 14.12.2026

Lars bekrefter 14.12.2026 følgende egne, menneskelige observasjoner fra TEKNISK-03 (13.12, vanlig modus, `claude-sonnet-5-5`, `system.v2`, commit `90f7964`): (1) markering av manglende, usikre eller ikke verifiserte felt; (2) kildeutdrag ved forslagene; (3) han redigerte et felt; (4) han valgte bort eller inn enkeltforslag; (5) årshjulet var uendret etter forkasting. Observasjonene er ført i etterkant, 14.12. Testen endte med forkasting og viser **ikke** at KI-genererte forslag kan lagres.

Vurdering av AC7 (KI, ikke vedtatt): dato, modell, instruksjonsversjon, at instruksjonene ble ignorert, at koden ble vist som tekst og at ingenting ble lagret etter forkasting, er dokumentert. AC7 krever at dette står i README; avsnittet «Ubetrodd innhold» på `main` sier fortsatt at kontrollen ikke er gjort. AC7 kan regnes som oppfylt når README-oppføringen er på `main`. Status settes av workflowen.

## Ferdigstilling 2026-12-14

TEKNISK-03 13.12 og 14.12. Visning av skript er ikke observert. Øvrige uprøvde punkter er godtatt som begrensninger.

Besluttet av Lars Tellef Risøy (og gruppen der det står). Endelig først etter godkjent PR fra et annet medlem, bekreftelse av unntakene og grønn CI. Grunnlag: `statusavstemming-2026-12-14.md`.
