---
title: 'Grense for utpakket størrelse på .docx'
type: 'bugfix'
created: '2026-12-08'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** `.docx` har ingen grense for utpakket størrelse før tekstuttrekket, så en liten fil kan kreve svært mye minne og krasje appen (målt 104 KiB til ca. 500 MiB; punkt 14 i «Åpne punkter» i `epics.md`).

**Approach:** Før mammoth leser en `.docx`, telles de faktisk utpakkede bytene (ikke størrelsen zip-katalogen oppgir). Over grensen i `shared/grenser.ts` (forslag 50 MiB) avvises filen med den eksisterende koden `DOCUMENT_UNREADABLE`.

</frozen-after-approval>

## Implementation Notes

- Grensen 50 MiB er et forslag; eier (Elias, tildelt av Lars, ikke bekreftet) fastsetter den i PR-reviewen.
- Review fant at byte-grensen alene ikke hindrer krasjet: minnet følger antall XML-elementer. Lagt til `MAX_DOCX_TAGS` = 300 000 (også et forslag). Målt med mammoth 8.12: 0 ekstra tagger 75 MiB, 100 000 266 MiB, 300 000 459 MiB (maks RSS). Dokumentene i `testdata/` har under 25 000.
- `jszip` 3.10.2 er gjort til direkte avhengighet; samme versjon som mammoth alt brukte. Eier av arkitekturen må godta det og de to konstantene (AD-12).
- En `.docx` med feil oppgitt størrelse avvises nå, også om feilen ligger i en del mammoth ikke leser.
- Brukeren får den vanlige teksten for `DOCUMENT_UNREADABLE`, som omtaler skannede PDF-er; akseptert begrensning, kan tas opp med UX.
- PDF har ingen tilsvarende grense og er utenfor denne endringen.
- Punkt 14 i `epics.md` kommer til `main` med oppfølgings-PR-en for 4.3.
- Verifikasjon: punkt 14 (1)–(5) med `tests/server/tekstuttrekk-grense.test.ts` og eksisterende demo-tester. Code review av et annet medlem gjenstår.

## Review Triage Log

Blind Hunter (underagent uten kontekst), 2026-12-08:

- high, rettet: 50 MiB hindrer ikke minnekrasj på tett XML (målt).
- medium, rettet: én totalsum skiller ikke XML og media; løst med egen taggrense uavhengig av filnavn.
- medium, rettet: tester manglet for grensen, summen, standardverdien og avvisningsårsaken.
- low, notert: falsk størrelse under grensen avvises (ønsket).
- low, notert: referansen til punkt 14 peker til en rad som ikke er på `main` ennå.
- low, notert: AD-12 og `jszip` må godtas av arkitektureier.
- low, utsatt: PDF uten tilsvarende grense (`deferred-work.md`).
- low, notert: brukerteksten omtaler PDF.
- low, rettet: målinger og verifikasjon ført i specen.


Etterreview (ny underagent uten kontekst), 2026-12-08, av taggrensen:

- high, rettet: attributter og entiteter omgikk grensene (målt: 900 000 attributter ga 401 MiB med 45 000 elementer). Lagt til `MAX_DOCX_MARKUP` = 1 000 000 for `=`, `&` og blanktegn, med tester.
- low, notert: svært tabelltunge dokumenter kan nå taggrensen. TEST-03 har ca. 1,7 tagger og 3,8 øvrige markup-tegn per teksttegn, altså ca. 170 000 og 380 000 ved `MAX_TEXT_CHARS`. Ikke prøvd med et stort Word-dokument.
- low, notert: tegnene telles også i bilder; store ukomprimerte bilder kan gi avvisning.

Grensene gir et begrenset, men ikke lavt, verste tilfelle: anslagsvis rundt 1 GB (ekstrapolert fra målingene, ikke prøvd).
