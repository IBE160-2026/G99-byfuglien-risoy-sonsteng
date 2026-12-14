# 2026-12-14 — Datovelgeren åpner på datoen i feltet

- **Deltakere:** Lars Tellef Risøy (beslutningen, meddelt via vindu B)
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5); samordning med en annen Claude Code-økt (vindu B)
- **Kontrollert av:** Sebastian Byfuglien, 14.12.2026 (se «Menneskelig kontroll» nederst)

## Oppgave

La datovelgeren åpne på feltets gyldige dato, slik at brukeren slipper å bla fra dagens eller vist måned.

## Prompt (ordrett)

Instruksen kom som melding fra vindu B (skrevet av KI på vegne av Lars), ikke direkte fra et gruppemedlem:

~~~text
B: KLARSIGNAL datovelger. Lars (14.12): Sebastian har muntlig godkjent, og Lars har besluttet et avgrenset unntak fra kodefrysen. Omfang: gyldig dato i feltet → velgeren åpner på den måneden/året (også ved ugyldig intervall) med fokus på datoen, ikke forhåndsvalgt; tomt/ugyldig → som i dag. F4 (ny/rediger) og F7. Ingen andre UX-endringer. TDD på egen branch oppå planning/ux-polering-2026-12-11, egen draft-PR mot den; oppdater epics.md (Story 1.5-kriteriet/UX-DR24) og EXPERIENCE.md med «muntlig godkjent av Sebastian 14.12, meddelt av Lars»; KI-loggutkast (ikke lagre før Lars har godkjent). Bare målrettede tester og typecheck mens Lars tester manuelt; ikke rør worktrees\kandidat-1412 eller Lars' testserver. Meld SHA når ferdig, så koordinerer jeg uavhengig review.
~~~

## Hva KI leverte

PR #91 (draft, mot `planning/ux-polering-2026-12-11`), commit `0f636e9`: `Datofelt.tsx`, `Datovelger.tsx`, tester, `epics.md` og `EXPERIENCE.md`.

## Hva vi endret og hvorfor

Datovelgeren åpner på datoen i feltet, så brukeren slipper å bla fra dagens eller vist måned.

## Testing

- Nye tester røde før endringen (3), deretter grønne. Tre eldre tester forventet vist måned selv med gyldig dato i feltet og er oppdatert etter beslutningen.
- 500 målrettede tester og typecheck grønne; CI grønn på Node 24 og 26. Full suite ikke kjørt lokalt.
- Da utkastet ble skrevet, var det ingen uavhengig review og ingen menneskelig test.
- Etterfølgende review, meldt av vindu B 14.12: **KI-basert**, ingen blokkere. Menneskelig kodereview og manuell retest gjenstår fortsatt.

## Kontroll og avvik

Sebastians godkjenning er muntlig og gjengitt i andre hånd; den er ikke bekreftet skriftlig.

## Egen innholdskontroll 14.12.2026

Lars Tellef Risøy har godkjent innholdet som oppdragsgiver. Dette er ikke uavhengig menneskelig kontroll. Uavhengig kontroll: Sebastian, utført 14.12.2026 (se under).

## Menneskelig kontroll 14.12.2026

Sebastian Byfuglien har personlig kontrollert loggen, med KI-assistert beslutningsstøtte fra ChatGPT. Godkjent. Sebastian har lest hele loggen og bekreftet UX-intensjonen.

- Opprinnelig melding mellom KI-øktene og testkjøringene er ikke uavhengig etterprøvd.
- Sebastian har 14.12.2026 bekreftet den tidligere muntlige UX-godkjenningen skriftlig (kommentar på #91 kl. 17.26 UTC). Historikken om muntlig godkjenning beholdes.
- Commits: `0f636e9` (rettelsen) og `afd6936` (merge av basisbranchen). KI-review av `0f636e9` (vindu B) uten blokkerende funn. Menneskelig kodereview og manuell retest gjenstår.
- Dette er en ny kontroll, ikke en gjenoppretting av en tidligere signatur, og ingen formell PR-godkjenning.
- Ført inn av KI-agent etter instruks fra Lars, med Sebastians skrivetillatelse meddelt av Lars.
