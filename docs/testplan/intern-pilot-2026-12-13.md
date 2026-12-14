# Intern pilot 2026-12-13 (ikke ekstern test)

**Status:** gjennomført av Elias Wahlquist Sønsteng 2026-12-13 med KI-støtte, som en **intern pilot** før de eksterne testene. Dette er **verken SM-1 eller C-5**: utføreren er gruppemedlem. Resultatet er Elias' egen rapport, ført her slik den ble gitt til KI-agenten 13.12. KI-agenten var ikke til stede og har ikke selv prøvd flyten i nettleser. Dokumentet er ikke gjennomgått av et annet gruppemedlem.

Ekstern brukertesting føres adskilt: [SM-1](sm1-resultat-2026-12-13.md) og [C-5](c5-resultat-2026-12-13.md).

## Rådata

| Opplysning | Verdi |
| --- | --- |
| Dato | 2026-12-13 |
| Utført av | Elias Wahlquist Sønsteng (gruppemedlem) |
| Operativsystem | macOS |
| Nettleser | Safari (versjon ikke notert for denne økten) |
| Adresse | `http://127.0.0.1:3000` (lokal app) |
| Tidsbruk | Under 10 minutter (ikke målt nøyaktig) |
| Tekniske stopp | Ingen |
| Commit, Node-versjon, viewport | Ikke notert |

Elias' Safari-stikkprøve 12.12 (`safari-stikkprove-2026-12-12.md`) oppgir Safari 18.6 og macOS Ventura 13.7.8 på hans Mac. At 13.12-piloten ble kjørt på samme maskin og versjon er ikke bekreftet og føres ikke som fakta.

## Verifisert i piloten

- **Manuell tastaturaktivering med Enter** på «Last opp dokument» og «Velg fil» (Story 3.6, og filvelgeren fra Story 3.3b) er verifisert i Safari. Det lukker punktet «tastaturvei for sperret ‹Last opp dokument› er ikke bevist med ekte tastetrykk» fra KI-loggen `2026-12-13-sluttforing-review-og-patcher.md`, **for Safari**. Tastaturaktivering i Chrome, Edge og Firefox er ikke prøvd i denne piloten.

## To observerte CSS/UX-avvik (interne, ikke funn fra ekstern test)

Funksjons- og designfrys gjelder: produktkoden er **ikke** endret i denne PR-en. Begge føres som kjente begrensninger i `_bmad-output/implementation-artifacts/deferred-work.md` (avsnittet «Interne UX-observasjoner fra intern pilot 2026-12-13»).

| # | Observasjon | Rapportert av | Skjermbilde |
| --- | --- | --- | --- |
| P-1 | Kalender-popoveren (datovelgeren) under **Sluttdato** klippes mot høyre kant av midtkolonnen. Neste-måned-pilen og feilmeldingen «sluttdato er før startdato» blir delvis skjult. | Elias | Ikke lagret |
| P-2 | **Kategori-feltet** klipper teksten «U – Utdanning og trening». Observert visning var «U – Utdanning og trenir». | Elias | Ikke lagret |

**Ikke notert av Elias:** i hvilken visning P-1 og P-2 ble sett, og vindusbredden. Dokumentasjonen i PR #64 (Story 3.11, draft) beskriver begge som avvik i F7 (gjennomgangen, midtkolonnen/smal sone), men det er skrevet av en annen økt (Lars/Sebastian) og ikke bekreftet av Elias.

**Kandidat-retting i PR #64 (ikke merget):** commit `0a29262` («F7: datovelger og kategorivalg får plass i smal sone (funn fra intern pilot)», `client/src/analyse/Gjennomgang.css` og `tests/shared/gjennomgang-layout.test.ts`) retter begge avvikene, og er målt i Edge headless (Chromium) ved 800–1920 px, **ikke i Safari**. Ved 800 px kuttes det lukkede kategorivalget fortsatt (sonen er 223 px); Sebastian vurderer. #64 er et draft som venter på gruppevedtak og menneskelig UX-verifikasjon. Elias har ikke gjentatt piloten i Safari etter rettingen; en retest i Safari kreves før avvikene kan føres som rettet. **Oppdatering 14.12:** Safari-retest er gjennomført av Elias på `4087dc5` ved 1441 × 772 CSS-piksler (S1–S3 bestått uten observerte avvik); se [safari-og-c5-retest-2026-12-14-klargjoring.md](safari-og-c5-retest-2026-12-14-klargjoring.md). Ikke testet ved ca. 800 px (kjent og utsatt begrensning).

## Begrensninger

- Én utfører, som kjenner appen. Piloten sier ingenting om brukbarhet for nye brukere.
- Én nettleser (Safari) og ett operativsystem.
- Tid og «ingen tekniske stopp» er Elias' rapport; ingen skjermopptak eller logger er lagret.
