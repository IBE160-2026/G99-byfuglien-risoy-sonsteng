# 2026-12-14 — Sluttretting: produktnavn, meldingstekster og F8-aksept

- **Deltakere:** Lars Tellef Risøy; beslutningene fra Sebastian Byfuglien og Elias Wahlquist Sønsteng (kommentarer på #64, #85, #88)
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5); samordning med vindu B
- **Kontrollert av:** Lars Tellef Risøy, 14.12.2026 (egen innholdskontroll av utkastet, godkjent i chatten)

## Oppgave

Gjennomføre gruppevedtatte sluttendringer på sluttkandidaten: #88, T1–T7 og dokumentert F8-aksept.

## Prompt (ordrett)

Instruksene kom som meldinger fra vindu B (skrevet av KI), ikke direkte fra et gruppemedlem:

~~~text
B: HASTER, liten siste produktendring (gruppevedtatt). Lag branch fra origin/integrasjon/sluttkandidat-1512 (1588725), egen worktree, og gjør med TDD: (1) #88: «Sambandet v1» i mindre tekst over h1 «Årshjul», uten høyere overskriftsblokk, fjern «(arbeidstittel)», fanetittel «Årshjul – Sambandet v1», README/skjermbildetekst og styrende docs som nevner arbeidstittelen. (2) Sebastians T1–T7 (kommentar på #64 17:26): sjekk T5-vilkåret (planen må faktisk være fra før lagringsforsøket) og T6-presiseringen (siden lastes på nytt når appen er tilgjengelig), fjern [FORELØPIG] der vedtatt, to primærknapper beholdes. (3) Dokumenter F8-aksepten (#85) kort. Målrettede tester + typecheck. Push branchen (ingen PR mot main ennå), meld SHA. Ingenting annet.

B, tillegg til samme branch (Elias): README – «npm ci kan bruke flere minutter med lite synlig fremdrift». C-5-resultatdokumentet: det er ikke kjent nøyaktig hvilke av oppsettets delsteg 1–4 deltakeren fikk hjelp med. Bevar presis restrisikotekst for ukjent lagringsutfall.
~~~

## Hva KI leverte

Branch `fix/sluttretting-1512`, commit `dd51743`. Ingen egen worktree ble laget; en eksisterende ble brukt. C-5-dokumentet ble ikke endret fordi det allerede sier at delstegene ikke er notert.

## Hva vi endret og hvorfor

Ingen endringer i KI-resultatet. Gruppens vedtak om navn, tekster og restrisiko er gjennomført som beskrevet.

## Testing

- Nye forventninger røde før koden; 570 målrettede tester i 17 filer og typecheck grønne. Full suite ikke kjørt.
- Toppfeltets høyde målt i Edge headless (statisk side med appens CSS): 77 px før og etter, 800 og 1920 px.
- Ingen uavhengig review og ingen menneskelig test. Skjermbildene i `docs/skjermbilder/` viser fortsatt gammelt toppfelt.
- Tillegg etter økten: full suite på `31581b5` ga 2664/2664 med to testprosesser (standardkjøring ga tidsavbrudd under last), skjermbildene er tatt på nytt (`b34b967`), og Elias har retestet datovelgeren i Safari.
