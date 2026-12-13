---
status: approved-by-group
date: '2026-12-11'
title: 'Sprint Change Proposal – UX-polering (Story 3.11)'
author: 'Utkast skrevet med KI (bmad-correct-course) på oppdrag fra Lars Tellef Risøy'
scope: moderat – vesentlig endring av vedtatt UX og akseptansekriterier
baseline: 'origin/main daad55e (11.12.2026)'
approval:
  faglig_utkast: 'Lars Tellef Risøy 2026-12-11 (egen faglig vurdering, ikke gruppevedtak)'
  gjennomforing_pa_arbeidsbranch: 'Lars Tellef Risøy 2026-12-11 (gjennomføringsmandat: implementere som forslag på planning/ux-polering-2026-12-11; ikke formell godkjenning fra UX-ansvarlig eller gruppen)'
  ux_ansvarlig: 'gitt 2026-12-13 (Sebastian Byfuglien), sluttverifikasjon gjenstår'
  gruppen: 'gitt enstemmig 2026-12-13, se tillegget «Gruppevedtak»'
---

# Sprint Change Proposal – UX-polering (Story 3.11)

> **Status: forslag, godkjent for gjennomføring på arbeidsbranchen.** Lars Tellef Risøy har 2026-12-11 godkjent at forslaget implementeres på `planning/ux-polering-2026-12-11` (gjennomføringsmandat). Dette er **ikke** formell godkjenning fra UX-ansvarlig (Sebastian) eller gruppen, og ingen slik godkjenning er registrert. Endringene i DESIGN.md, EXPERIENCE.md og epics.md er merket som forslag og gjelder ikke som vedtatt før kapittel 2.2 er godkjent. Story 3.11 er opprettet i `epics.md` som forslag.

> **Oppdatert 13.12.2026:** gruppen har godkjent Story 3.11; se tillegget «Gruppevedtak» nederst. Godkjenningsstatusen i teksten under er historisk.

## 1. Utløser og sammendrag

Etter praktisk utprøving er ni forbedringer identifisert (UX-01 til UX-09). De gjelder uttrykk og flyt i eksisterende funksjoner. Ingen utvider MVP, ingen endrer PRD-krav, valideringsregler, vilkår for godkjenning eller lagring, og ingen krever nye avhengigheter.

Forslaget samler dem i **én Story 3.11 «UX-polering av kjerneflyten»** med én branch, én PR og avgrensede commits ordnet etter risiko. UX-08 (automatisk overgang til F8) ligger i en egen commit som kan reverseres uten konflikt, inkludert tilhørende dokumentasjon og tester.

## 2. Beslutninger

### 2.1 Faglige beslutninger (Lars Tellef Risøy, 2026-12-11)

Dette er faglige beslutninger, ikke gruppevedtak.

| # | Beslutning |
|---|---|
| 1 | **UX-08:** automatisk overgang til F8 når siste ubehandlede forslag godkjennes eller avvises, forutsatt at ingen godkjente forslag har blokkerende feil. Utløses av selve behandlingshandlingen, ikke av en generell effekt. Ingen automatisk retur til F8 etter «Tilbake til gjennomgangen». Ingen lagring før «Fullfør og lagre». |
| 2 | **UX-06:** egen grønn bekreftende knappevariant for «Godkjenn» og rød avvisningsvariant for «Avvis». Svart forblir ordinær primærknapp. Regler for sperrede knapper, synlig årsak, tastaturfokus og universell utforming beholdes. |
| 3 | **UX-02:** korte, konkrete, handlingsorienterte meldinger etter tabellen i kapittel 5. Merknad over grensen skal fortsatt si at den må kortes ned eller fjernes, og aldri forkortes automatisk. Ingen endring av valideringslogikk. |
| 4 | **UX-05:** skjul alle problemmerker for avviste forslag i oversikten, også kildemerkene. Informasjonen vises i detaljvisningen. |
| 5 | **UX-01:** slå sammen pil og årstall i årsvelgeren. Månedsnavigeringen er uendret (oppfyller allerede intensjonen). Ingen ny kontroll for direkte valg av år. |
| 6 | **UX-03:** inline SVG-kalender, ingen avhengighet. **UX-04:** nye statustokens med dokumenterte kontrastmålinger. **UX-07:** ingen kodeendring, bare flere tester. **UX-09:** ingen dupliserte meldinger; en synlig melding kan også være live-region. |
| 7 | **Tidspunkt:** polering før endelig bruker-, tilgjengelighets- og ytelsestesting. Uavhengige forberedelser blokkeres ikke. Berørte sluttester gjennomføres mot den endelige UX-versjonen. |
| 8 | **BMAD-status** (3.7b m.fl.) håndteres separat og blokkerer ikke planleggingen (se kapittel 9). |

### 2.2 Beslutninger som krever formell godkjenning

| Beslutning | Godkjenner | Status |
|---|---|---|
| UX-02: endelig ordlyd (kapittel 5), inkl. at prefiksene «Må rettes:» og «Kontroller:» utgår | UX-ansvarlig (Sebastian) | Ikke gitt |
| UX-04 og UX-06: statustokens (kapittel 4) og knappevarianter | UX-ansvarlig (Sebastian) | Ikke gitt |
| UX-05: presisering av UX-DR32 (ingen merker på avviste) | UX-ansvarlig (Sebastian) | Ikke gitt |
| UX-01: ◀/▶ blir ‹/› og ingen separate tall- og pilknapper i årsvelgeren (UX-DR16) | UX-ansvarlig (Sebastian) | Ikke gitt |
| UX-08: endring av vedtatt flyt F7→F8 og av akseptansekriteriene i Story 3.5 og 3.7b | Gruppevedtak, med UX-ansvarlig | Ikke gitt |
| Ny Story 3.11, rekkefølge og avhengigheter (kapittel 8) | Gruppen | Ikke gitt |

## 3. Klassifisering og endring per punkt

| ID | Klasse | Dagens implementasjon | Endring |
|---|---|---|---|
| UX-01 (år) | Implementeringsavvik | `Arvelger.tsx`: separate pil- og årstallsknapper, fire tabulatorstopp | To knapper: «‹ 2025» og «2027 ›» (synlig tekst i tilgjengelig navn), valgt år som tekst med `aria-current`. Fokus-`key`-mekanismen og ingen grenser beholdes. |
| UX-01 (måned) | Allerede oppfylt | `Manedsnavigasjon.tsx`: én knapp per retning | Ingen endring. |
| UX-02 | Endring av vedtatt UX | Lange meldinger i `shared/valider.ts` og klienten | Kapittel 5. |
| UX-03 | Forbedring | Glyph `▦` i `Datofelt.tsx` | Inline SVG-kalender (`aria-hidden`). `aria-label`, tastatur og knappestørrelse uendret. |
| UX-04 | Endring av vedtatt UX | Behandlingsstatus er ren tekst | Tokens, ikon og tekst (kapittel 4). |
| UX-05 | Endring av vedtatt UX | `problemmerker()` vises for alle forslag | Skjules i oversikten for `avvist`. Beregning og detaljvisning uendret. |
| UX-06 | Endring av vedtatt UX | «Godkjenn» svart primær, «Avvis» sekundær | `button--bekreft` (grønn, ✓) og `button--avvis` (rød tekst og kant, ✕). |
| UX-07 | Allerede oppfylt | `registrer()` og `nesteUbehandlede()` følger Story 3.5 AC | Ingen kodeendring. Tester for ikke-lineær rekkefølge og omgjøring. |
| UX-08 | Endring av vedtatt UX | Eksplisitt «Gå til oppsummering» | Kapittel 7. |
| UX-09 | Implementeringsavvik | Live-tekst og synlig `<p>` sier det samme | Én synlig melding som også er live-region (kapittel 7.3). |

## 4. Fargetokens (UX-04) og kontrastberegninger

Valgt av Lars Tellef Risøy 2026-12-11. Kontrast er beregnet med WCAG 2.1-formelen for relativ luminans. NFR-7 krever kriterium 1.4.3 (minst 4,5:1); prosjektets egen tabell i DESIGN.md bruker minst 7:1 for tekst, og alle tre verdiene er over det.

| Token (forslag) | Verdi | Mot `#FFFFFF` | Mot panel `#F3F5F8` | Bruk |
|---|---|---|---|---|
| `status-approved-text` | `#0F5C2E` | 8,11:1 | 7,42:1 | «✓ Godkjent», ikon |
| `status-rejected-text` | `#9F141A` | 8,11:1 | 7,43:1 | «✕ Avvist», ikon |
| `status-pending-text` | `#525252` | 7,81:1 | 7,15:1 | «○ Ubehandlet», ikon |
| `status-blocking-text` (uendret) | `#7D1010` | 10,75:1 | 9,84:1 | Blokkerende feltproblem (mørkerød) |
| `status-uncertain-text` (uendret) | `#5C4300` | 9,30:1 | 8,52:1 | Usikkerhet (mørk gul) |
| `focus` (uendret) | `#C75000` | 4,59:1 | 4,20:1 | Bare tastaturfokus |

- **Knapper:** hvit tekst på grønn `#0F5C2E` gir 8,11:1. Rød «Avvis» bruker `#9F141A` for tekst og kant på hvit (8,11:1).
- **Avvist mot blokkerende:** `#9F141A` og `#7D1010` har bare 1,33:1 seg imellom. De skilles derfor aldri på farge: ✕ + «Avvist» mot «!» + 4 px ramme. Dette skrives inn i tokenbeskrivelsen i DESIGN.md.
- **Oransje** brukes fortsatt bare til tastaturfokus.
- **Må verifiseres manuelt (ikke beregnet):** synlig fokusring mot grønn og rød knapp, kontrast for ikoner og kanter (≥ 3:1) og lesbarhet på storskjerm 1920 × 1080.

## 5. Feltmeldinger (UX-02): nåværende og foreslått ordlyd

**Prinsipper:** `! ` og `? ` beholdes som tegn, og rammetypen (4 px heltrukken mot 1 px stiplet) beholdes, så klasse ikke bæres av farge alene. Prefiksene «Må rettes:» og «Kontroller:» utgår. Meldingen nevner alltid feltet og hva som må gjøres (FR-2, FR-23). Språklig presisering fra Lars Tellef Risøy: «gyldig dato» i stedet for «ekte dato». Valideringsregler og vilkår for godkjenning er uendret.

### A. Blokkerende (manglende og ugyldig)

| Felt / tilfelle | Nåværende | Foreslått |
|---|---|---|
| Tittel, tom | `! Må rettes: Mangler – tittel er ikke fylt ut` | `! Manglende tittel – fyll inn.` |
| Tittel, bare mellomrom | `! Må rettes: Mangler – feltet kan ikke bare inneholde mellomrom` | `! Manglende tittel – fyll inn tekst, ikke bare mellomrom.` |
| Ansvarsområde, tom | `! Må rettes: Mangler – ansvarsområde er ikke fylt ut` | `! Manglende ansvarsområde – fyll inn.` |
| Ansvarsområde, bare mellomrom | `! Må rettes: Mangler – feltet kan ikke bare inneholde mellomrom` | `! Manglende ansvarsområde – fyll inn tekst, ikke bare mellomrom.` |
| Startdato, tom | `! Må rettes: Mangler – startdato er ikke fylt ut` | `! Manglende startdato – fyll inn dato.` |
| Sluttdato, tom | `! Må rettes: Mangler – sluttdato er ikke fylt ut` | `! Manglende sluttdato – fyll inn dato.` |
| Startdato, ikke gyldig dato (skjema) | `! Må rettes: Ugyldig – datoen må være en ekte dato skrevet som dd.mm.åååå` | `! Ugyldig startdato – angi en gyldig dato (dd.mm.åååå).` |
| Sluttdato, ikke gyldig dato (skjema) | samme | `! Ugyldig sluttdato – angi en gyldig dato (dd.mm.åååå).` |
| Dato fra KI med status ugyldig (uten årsak) | `! Må rettes: Ugyldig` | `! Ugyldig startdato – angi en gyldig dato (dd.mm.åååå).` (tilsvarende sluttdato) |
| Dato fra KI med status manglende (uten årsak) | `! Må rettes: Mangler` | `! Manglende startdato – fyll inn dato.` (tilsvarende sluttdato) |
| Dato ugyldig i serversvar (ISO) | `startdato er ikke en gyldig dato` | `Ugyldig startdato – angi en gyldig dato.` (tilsvarende sluttdato) |
| Sluttdato før startdato | `! Må rettes: Ugyldig – sluttdato er før startdato` | `! Sluttdato kan ikke være før startdato.` |
| Kategori, ikke valgt | `! Må rettes: Mangler – velg en kategori fra listen` | `! Manglende kategori – velg kategori.` |
| Kategori fra KI mangler (uten årsak) | `! Må rettes: Mangler` | `! Manglende kategori – velg kategori.` |
| Tittel / ansvarsområde fra KI mangler (uten årsak) | `! Må rettes: Mangler` | `! Manglende tittel – fyll inn.` / `! Manglende ansvarsområde – fyll inn.` |
| Merknader over grensen | `! Må rettes: Ugyldig – 120 tegn for mye. Kort ned teksten eller fjern merknaden. Teksten forkortes ikke automatisk.` | `! Merknaden er 120 tegn for lang – kort ned eller fjern den. Den forkortes ikke automatisk.` (ved 1 tegn: «1 tegn for lang») |

### B. Usikker (blokkerer ikke)

| Felt | Nåværende | Foreslått |
|---|---|---|
| Startdato / sluttdato | `? Kontroller: Usikker – sammenlign med kildeutdraget` | `? Usikker dato – kontroller mot kilden.` |
| Kategori | samme | `? Usikker kategori – kontroller forslaget.` |
| Tittel / ansvarsområde / merknader | samme | `? Usikker tittel – kontroller mot kilden.` (tilsvarende for ansvarsområde og merknader) |

### C. Samlemeldinger og merker (uendret)

Feiloppsummeringens tittel (`! N felt må rettes før lagring/godkjenning:`), «Kan ikke godkjennes ennå: …», «Kan ikke gå til oppsummering ennå: …», oversiktsmerkene (`! N må rettes`, `? Usikker`, `Kilde ikke verifisert`, `Ingen kilde`), kildeutdragsstatus og «Status: …»-ordene er uendret. Merkene skjules for avviste forslag (UX-05).

### Teknisk merknad og kontrollkrav

- Meldinger for KI-felt uten årsak (`arsak: ''`) settes i dag sammen i klienten av statusord. De nye tekstene krever feltnavn per melding, så klienten setter sammen «Manglende {felt} – {handling}» for disse. Øvrig tekst kan stå i `shared/valider.ts`. Det er tekst, ikke logikk.
- **Kontroll før og etter:** `valider()` skal gi samme `gyldig` og samme `feltstatus[felt].status` for alle testtilfeller. Det eneste som får endre seg er `arsak`-teksten, i samsvar med tabellen over. Dette låses i en egen test.
- Strengene `[FORELØPIG]` (datoformat, mellomrom) blir endelige ved godkjenning.

## 6. Berørte krav, spesifikasjoner og akseptansekriterier

**PRD (kontrollert, ingen endring):** FR-2/FR-23 (felt og årsak vises, blokkering uendret), FR-6 (merknad forkortes aldri automatisk), FR-17 (skillet manglende/ugyldig/usikker bevares i tekst og ikon), FR-21 (valgfri rekkefølge, felt tydelig markert), FR-22/FR-24 (avvist forslag kan redigeres og omgjøres med samme krav), FR-25/FR-26 (ingen lagring uten eksplisitt fullføring), FR-12 (ikke farge alene), NFR-7 (tastatur, synlig fokus, kontrast 1.4.3, feil i tekst).

**Dokumenter som må endres ved godkjenning** (ikke gjort):

| Dokument | Endring | Commit |
|---|---|---|
| `DESIGN.md` | Tokens (kapittel 4), knappvarianter, årsvelger, kalenderikon, status med ikon, ingen merker for avviste, kontrasttabell, feltstatusmeldinger | C1 (UX-08 ikke inkludert) |
| `EXPERIENCE.md` | Mikroteksttabell (kapittel 5), årsvelger, F7-melding (UX-09) | C1 |
| `EXPERIENCE.md` | Flyt F7→F8 (kun UX-08), tilstandstabellen «Alle behandlet» | C6 (UX-08) |
| `epics.md` | UX-DR16, UX-DR32, Story 3.5-kriteriene om problemmerker og om «Godkjenn»/«Avvis»-tilbakemeldingen (UX-05, UX-06, UX-09), ny Story 3.11. Kriteriet «finnes ingen ubehandlede forslag» i 3.5 berøres bare i C6. | C1 |
| `epics.md` | Story 3.5 «ingen ubehandlede → forblir aktivt» og Story 3.7b «Gå til oppsummering» (kun UX-08) | C6 (UX-08) |
| `sprint-status.yaml` | Ny nøkkel for 3.11, **settes av workflow, ikke for hånd** | – |

**Tester som må endres:** `Arvelger.test.tsx`; `Gjennomgang.test.tsx` (linje ca. 561–571 om «Alle forslag er behandlet» og merketestene); `gjennomgangstilstand.test.ts` (kunngjøringstekst); `feltvisning.test.ts`; `tests/shared` for meldingstekster.

## 7. UX-08 og UX-09: løsning og isolering

### 7.1 UX-08: automatisk overgang

- **Utløser:** i `App.tsx` pakkes handlingene `godkjenn` og `avvis`. Klienten sammenligner tilstanden før og etter, og overgangen skjer bare når antall ubehandlede går fra > 0 til 0 *og* ingen godkjente forslag har blokkerende feil (`hindringer()`). Omgjøring og redigering utløser aldri overgang, og «Tilbake til gjennomgangen» fører ikke automatisk tilbake til F8.
- **Visning:** eksisterende F8 (`Oppsummering.tsx`) gjenbrukes. Fokus på overskriften «Oppsummering». F8 viser at alle forslag er behandlet, antall godkjent og avvist, antall aktiviteter som lagres, berørte kalenderår og duplikatvarselet (alle finnes unntatt linjen «alle behandlet» og «N godkjent · M avvist»).
- **Spesialtilfeller:** alle avvist gir «0 aktiviteter lagres» og lagrer ikke (finnes i Story 3.7b). Godkjent forslag med feil gir ingen overgang; F7 viser sperret «Gå til oppsummering» med årsak.
- **Lagring:** uendret. «Fullfør og lagre» er eneste vei til lagring.

### 7.2 Revers

UX-08 ligger i **én commit (C6)** som inneholder bare:
1. `App.tsx`-pakken og F8-teksten (`Oppsummering.tsx`),
2. egen testfil `tests/client/AutomatiskOppsummering.test.tsx` (ingen endringer i delte testfiler),
3. dokumentendringene som gjelder UX-08 (kapittel 6).

Revers er `git revert` av C6, uten konflikter med de andre commitene, fordi:
- C1 (dokumentasjon) nevner ikke UX-08,
- UX-09 (C5) fungerer uavhengig av UX-08,
- det brukes ingen feature-flagg (unødvendig kompleksitet).

### 7.3 UX-09: én melding

- Én synlig statusmelding er også live-region (`role="status"`), slik at verken brukeren eller skjermleseren får den to ganger.
- I F7: «Forslag 12 er avvist.» Når F7 blir stående etter siste behandling (godkjent forslag med feil): «Forslag 12 er avvist. Alle forslag er behandlet.» i samme melding. Den separate synlige linjen `ALLE_BEHANDLET` fjernes.
- I F8 (kun med C6): samme setning som én synlig live-melding. Den vises ikke på nytt i F7 etter «Tilbake».

## 8. Forslag til Story 3.11

**Story 3.11: UX-polering av kjerneflyten**

*Som troppssjef vil jeg ha tydeligere navigering, meldinger og behandlingsstatus i gjennomgangen, slik at jeg raskere ser hva som må gjøres.*

### Avhengigheter (kontrollert mot `origin/main` daad55e, 11.12.2026)

- **Kodeavhengigheter er merget:** Story 3.4 (#53), 3.5 (#55), 3.6 (#57) og 3.7b-koblingen (#58). `AktivtForslag.tsx`, `Gjennomgang.tsx`, `Oppsummering.tsx`, `Arvelger.tsx` og `Manedsnavigasjon.tsx` finnes på `origin/main`. Story 3.11 kan derfor startes uten å vente på noe annet.
- **Foreldet BMAD-status blokkerer ikke.** `sprint-status.yaml` har fortsatt 3.7b som `backlog` og flere av de andre som `review`. Dette håndteres separat (kapittel 9).
- **Ingen sirkulære avhengigheter:**
  - 3.11 avhenger bare av merget kode.
  - 3.10 (tilgjengelighetskontroll) og 3.9 (README og demo fra ren klone) avhenger av 3.11 *bare for sluttverifikasjon*, ikke for innholdet i PR #30 og #31.
  - 3.11 endrer ikke filer som eies av PR #30/#31 (README, `docs/tilgjengelighet/sjekkliste-kjerneflyt.md`, spec-filene).
  - Etter at 3.11 er merget oppdaterer #30 og #31 egne dokumenter til sluttversjonen, og sluttestene kjøres mot sluttversjonen.
- **Dokumentasjonsarbeid kan foregå parallelt.** PR #30, #31 og #51 kan fortsette og merges som utkast. Berørte sluttester (SM-1, tilgjengelighet, ytelse) kjøres eller gjentas mot endelig UX-versjon.

### Akseptansekriterier

**UX-01.** Årsvelgeren har to knapper («‹ 2025» og «2027 ›») med tilgjengelig navn som inneholder synlig tekst, og dermed ett tabulatorstopp per retning. Valgt år er tekst (`aria-current`), ikke knapp. Overgang over årsskifte, ingen grenser og fokus på samme posisjon etter bytte er bevart. Månedsnavigeringen er uendret.

**UX-02.** Alle felt- og problemmeldinger følger kapittel 5. For alle testtilfeller gir `valider()` samme `gyldig` og samme status per felt som før; bare `arsak`-teksten er endret. Godkjenning og lagring blokkeres som før. En merknad over grensen kortes aldri ned automatisk, og meldingen sier at den må kortes ned eller fjernes.

**UX-03.** Datovelgerknappen viser en SVG-kalender (`aria-hidden`), har uendret tilgjengelig navn og tastaturstøtte og er minst 44 px.

**UX-04.** «Godkjent», «Avvist» og «Ubehandlet» vises med tokens fra kapittel 4, ikon og tekst, i oversikten og på statuslinjen. Farge er aldri eneste informasjonsbærer. Kontrastberegningene er dokumentert i DESIGN.md. Oransje brukes bare til tastaturfokus.

**UX-05.** Et avvist forslag viser ingen problemmerker i oversikten. Detaljvisningen viser feltstatus som før. «Godkjenn» er sperret til blokkerende feil er rettet. Godkjente og ubehandlede forslag beholder sine merker.

**UX-06.** «Godkjenn» er grønn med ✓ og tekst, «Avvis» har rød tekst, rød kant og ✕. Sperret «Godkjenn» ser sperret ut og har synlig årsak. Tastaturfokus er synlig på begge.

**UX-07.** Etter godkjenning eller avvisning blir neste ubehandlede forslag aktivt (ellers det første ubehandlede), også når forslag behandles i annen rekkefølge eller omgjøres.

**UX-08.**
- Når siste ubehandlede forslag godkjennes eller avvises og ingen godkjente forslag har blokkerende feil, åpnes F8 automatisk. Overgangen utløses av handlingen.
- F8 viser at alle forslag er behandlet, antall godkjente og avviste, antall aktiviteter som lagres, berørte kalenderår og duplikatvarselet.
- Hvis et godkjent forslag har blokkerende feil, åpnes F8 ikke automatisk.
- Alle avvist gir «0 aktiviteter lagres» og lagrer ikke.
- Brukeren kan gå tilbake og endre beslutninger uten å bli sendt til F8 igjen, og forkaste gjennomgangen.
- Ingen kall til `/api/activities` eller `/api/review/commit` før «Fullfør og lagre».

**UX-09.** Hver behandlingshandling gir én synlig melding som også er live-region, uten duplikat for hverken syn eller skjermleser.

### Tester

**Automatiske (skrives først):**
- UX-01: ett tabulatorstopp per retning, tilgjengelig navn, årsskifte, fokus bevart.
- UX-02: tekst per rad i kapittel 5, pluss semantisk sammenligning av `valider()` før og etter.
- UX-04 og UX-06: ikon og tekst i DOM, ikoner `aria-hidden`, sperret «Godkjenn» er fortsatt `aria-disabled` med årsak, tokens (ingen hardkodede farger).
- UX-05: ingen merker for avvist, feil vises i detaljvisningen, omgjøring til godkjent krever gyldige felt.
- UX-07: ikke-lineær rekkefølge og omgjøring.
- UX-08 (egen testfil): hopp ved siste behandling, ikke hopp med godkjent forslag med feil, alle avvist, ingen hopp ved omgjøring eller redigering, «Tilbake» holder brukeren i F7, ingen lagrings-kall.
- UX-09: nøyaktig én melding per handling.

**Manuelle (resultat noteres i storyen):**
- Kontrast og fokusring i nettleser (Edge og Chrome, 1920 × 1080), inkl. fokus mot grønn og rød knapp.
- Skjermleser: melding etter valg, F8, årsvelger.
- Tastaturflyt F7 → F8 → F7 og årsvelger.
- Visuell kontroll av kalenderikon og statusikoner.

Done etter AGENTS.md: `npm run typecheck`, `npm test` og `npm run build` grønne, CI grønn, godkjent PR og kontrollert KI-logg.

### Commit-rekkefølge (én branch, én PR)

| Commit | Innhold | Reverserbar alene |
|---|---|---|
| C1 | Dokumentasjon og tokens (uten UX-08) | Ja |
| C2 | UX-01 (år) og UX-03 | Ja |
| C3 | UX-04, UX-05, UX-06 | Ja |
| C4 | UX-02 (alle tekster, med semantisk test) | Ja |
| C5 | UX-07 (tester) og UX-09 | Ja |
| C6 | **UX-08** (kode, egen testfil, UX-08-dokumentasjon) | Ja, uten konflikt |

## 9. BMAD-status (separat punkt)

- Registrert status i `sprint-status.yaml` stemmer ikke med `origin/main` for 3.7b (`backlog`, men koden er merget via #58) og muligens for 3.3b, 3.4, 3.5 og 3.6 (`review`, merget via #53, #55 og #57).
- Dette er et dokumentasjons- og statusavvik, ikke en kodeavhengighet. Det blokkerer ikke 3.11.
- Status skal ikke settes for hånd. Den avklares i egen økt via `bmad-code-review` og `bmad-build`/sprint-workflowen, basert på dokumentert ferdigstilling (akseptansekriterier verifisert, tester, review), ikke på merge alene.

## 10. Risiko

| Risiko | Tiltak |
|---|---|
| Tekstendringer treffer server, F4 og F7 | Egen commit (C4), semantisk valideringstest, full `npm test`. |
| Fokusring mot grønn/rød knapp | Manuell måling før merge, juster tokens ved behov. |
| Avvist (`#9F141A`) nær blokkerende (`#7D1010`) | Skilles av ikon, tekst og ramme. |
| Auto-overgang overrasker brukeren | Siste handling vises i F8, «Tilbake» finnes, ingenting lagres, separat revers. |
| Konflikt med åpne PR-er | Ingen felles filer med #30/#31/#51. Branchen er laget fra `origin/main`. |
| Tidspress før sluttester | C6 er siste og avgrenset og kan utsettes uten å stoppe resten. |

## 11. Neste BMAD-steg

1. UX-ansvarlig og gruppen vurderer og godkjenner (kapittel 2.2).
2. Ved godkjenning: oppdater styrende dokumenter (C1) og opprett Story 3.11 i `epics.md`, så `bmad-sprint-planning` for status.
3. Kjør `bmad-build` for 3.11 med hele nøkkelen fra `sprint-status.yaml` (AGENTS.md), deretter `bmad-code-review` i fersk økt, helst av et annet medlem.
4. Egen økt for BMAD-statusavviket.

**Ikke gjort:** noen formell godkjenning, endring av styrende dokumenter, opprettelse av Story 3.11, commit, push eller merge.

## Tillegg 2026-12-12: sluttjusteringer P01–P08 etter manuell utprøving

Lars Tellef Risøy gjennomførte hoveddelen av den manuelle sluttkontrollen og ba om sluttjusteringene P01–P08 (se `epics.md › Story 3.11` og `story-3-11-gjennomforing.md` kap. 9). Kravvurdering: alle åtte er justeringer av eksisterende kjerneflyt innenfor Story 3.11, uten endring av PRD, MVP, arkitektur, valideringsregler eller lagring. P04 (FR-21, FR-23) er begrenset til oversikten; P05 (FR-21, FR-26) innfører ingen ny status. P03 og P08 endrer UX-beskrivelser (fokus i månedsvisningen; tellerens plassering). Godkjent av Lars som grunnlag for gjennomføring på arbeidsbranchen; **ikke** godkjent av Sebastian eller gruppen.

## Tillegg 2026-12-13: status etter gjennomføring

Story 3.11 er implementert på branchen (PR #64, utkast), og `epics.md`, `DESIGN.md` og `EXPERIENCE.md` er endret der. Utsagnene over om at dette «ikke [er] gjort», og at revers av C6 er konfliktfri (§7.2), gjelder tidspunktet forslaget ble skrevet. Etter P01–P08 er revers ikke konfliktfri (`story-3-11-gjennomforing.md` kap. 9). Forslaget er fortsatt ikke godkjent av UX-ansvarlig eller gruppen.

## Tillegg 2026-12-13: intensjonen utvides til P01–P08 (etter implementering)

Lars Tellef Risøy valgte 13.12 at P01–P08 innarbeides i Story 3.11 (alternativ A). Dette er en **etterfølgende endring av intensjonen**: P01–P08 var allerede implementert, og specen ble skrevet etter implementeringen. P01–P03 endrer månedsnavigeringen, som den frosne blokken i specen utelukket; ny ordlyd står i `story-3-11-checkpoint1-grunnlag.md` §3 og påføres først ved Checkpoint 1. Sebastians beslutninger B1–B3 (UX-godkjenning med forbehold om sluttverifikasjon, støtte til UX-08 og Story 3.11, støtte til alternativ A) står i kommentar på PR #64. Gruppevedtak er ikke fattet, og Checkpoint 1 er ikke passert. Ingen nytt endringsforslag er opprettet; dette tillegget utfyller forslaget.

## Tillegg 2026-12-13: Gruppevedtak

Lars Tellef Risøy, Sebastian Byfuglien og Elias Wahlquist Sønsteng har enstemmig godkjent 13.12.2026:

- Story 3.11, inkludert UX-01–UX-09 og sluttjusteringene P01–P08, inngår i Sambandet v1.
- UX-08 beholdes, med automatisk overgang til oppsummeringen når siste forslag er behandlet og ingen blokkerende feil foreligger.
- Kravet om eksplisitt fullføring før lagring gjelder uendret.

Vedtaket er endelig. Det erstatter ikke de obligatoriske kvalitetsportene eller sluttverifikasjonen, og det avgjør ikke beslutningsfunnet fra code review (to kunngjøringer etter hvert valg i F7). Kilde: meddelt av gruppen i prompten til Claude Code-økten 13.12.2026.
