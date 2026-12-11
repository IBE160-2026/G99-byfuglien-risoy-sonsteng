---
title: 'Story 3.11 – gjennomføringsstatus, beslutninger og manuell testinstruks'
status: 'under arbeid (forslag, ikke godkjent av UX-ansvarlig eller gruppen)'
branch: 'planning/ux-polering-2026-12-11'
pr: '#64 (draft)'
updated: '2026-12-11'
---

# Story 3.11 – gjennomføring (UX-polering)

Dette dokumentet er arbeidsgrunnlaget for gjenopptakelse og sluttkontroll. Kilde for kravene er
`sprint-change-proposal-2026-12-11-ux-polering.md` og Story 3.11 i `epics.md`. **Ingen formell godkjenning fra
UX-ansvarlig (Sebastian) eller gruppen er registrert.** Lars Tellef Risøy har godkjent gjennomføring på arbeidsbranchen.

## 1. Status per UX-punkt

| UX-ID | Implementering | Commit | Automatiske tester |
|---|---|---|---|
| UX-01 | `Arvelger.tsx`: to knapper («‹ 2025», «2027 ›»), pil `aria-hidden`, `aria-label` med målår, ett tabulatorstopp per retning | C2 | `Arvelger.test.tsx`, `App.test.tsx` |
| UX-02 | `shared/valider.ts` gir hele meldinger (nye `arsakUtenGrunn()` og `usikkerTekst()`); `Feltmelding`/`Feltramme` viser `! ` og `? ` + tekst; prefiksene «Må rettes:»/«Kontroller:» er borte | C4 | `valider-semantikk.test.ts` (samme `gyldig` og status per felt, 20 tilfeller), omskrevne meldingstester |
| UX-03 | Inline SVG-kalender i `Datofelt.tsx` (`aria-hidden`), uendret `aria-label` og 44 px | C2 | `aktivitetsfelter.test.tsx` |
| UX-04 | Tokens `status-approved/rejected/pending-text`, `Behandlingsikon` (✓ ✕ ○ som SVG) + tekst i oversikt og statuslinje | C1, C3 | `Gjennomgang.test.tsx`, `design-tokens.test.ts` |
| UX-05 | `Forslagsoversikt.tsx` viser ingen problemmerker for `avvist`; beregning og detaljvisning uendret | C3 | `Gjennomgang.test.tsx` |
| UX-06 | `.button--bekreft` (grønn, ✓) og `.button--avvis` (rød tekst og kant, ✕) i `global.css` | C3 | `Gjennomgang.test.tsx`, `design-tokens.test.ts` |
| UX-07 | Ingen kodeendring (allerede oppfylt) | C5 | tre nye tester (ikke-lineær, omgjøring, ingen igjen) |
| UX-08 | `automatiskOppsummering.ts`, `App.tsx` (`endreGjennomgang` sammenligner før/etter), `Oppsummering.tsx` (`sisteMelding`, linjen «N godkjent · M avvist») | C6 (reverserbar alene) | `AutomatiskOppsummering.test.tsx` (7), justerte `FullforingIApp`/`ForkastIApp` |
| UX-09 | Separat linje «Alle forslag er behandlet.» fjernet; meldingen står i den ene live-regionen | C5 | `Gjennomgang.test.tsx` |

## 2. Beslutninger tatt i gjennomføringen (rutine/presisering, reversible)

- **R1 – «Usikker merknad».** `? Usikker merknad – kontroller mot kilden.` i stedet for «Usikker merknader» (grammatikk). Avvik fra bokstaven i forslaget; føres i EXPERIENCE.md. Krever Sebastians godkjenning sammen med øvrige tekster.
- **R2 – Meldinger uten årsak.** Settes sammen av `arsakUtenGrunn()` i `shared/valider.ts` og legges inn i `effektivStatus()`, slik at `Feltmelding` bare skriver `! ` + `arsak`. Ingen logikk endret, kun tekst. Server-strukturfeil i `server/http/validering.ts` («ukjent felt som ikke kan lagres» osv.) er bevisst ikke omskrevet (utenfor tabellen i forslaget).
- **R3 – Tilgjengelig navn i årsvelgeren** er beholdt som «Forrige/Neste kalenderår, ÅÅÅÅ» (inneholder synlig årstall), slik at eksisterende navn og tester består; pilen er `aria-hidden`.
- **R4 – UX-08 og delte testfiler.** `FullforingIApp.test.tsx` og `ForkastIApp.test.tsx` måtte endres (de trykket «Gå til oppsummering» etter siste handling). Endringene ligger i C6 og reverseres sammen med den (verifisert med `git revert --no-commit` av C6: typecheck og 448 berørte tester grønne).
- **R5 – F8 viser «N godkjent · M avvist»** som egen linje (forslaget lister den som manglende); «M avvist» telles fra behandlingsstatus.
- **R6 – Fokusring mot grønn/rød knapp.** `:focus-visible` har 3 px hvit avstand, så ringen (4,59:1) står mot hvit og ikke mot knappeflaten (1,77:1 mot grønn/rød). Ikke endret; må bekreftes manuelt.

## 3. Åpne beslutningspunkter til Lars

| ID | Beslutningspunkt | Alternativer | Anbefaling | Konsekvens | Blokkerer? |
|---|---|---|---|---|---|
| B1 | F8 har to nesten like tellelinjer: «N godkjent · M avvist» og «N aktiviteter lagres · M forslag forkastes» (kodegjennomgangen: redundant) | a) behold begge (følger UX-08-kriteriet bokstavelig) b) slå sammen til én linje | a) til Sebastian har sett F8; kan slås sammen uten funksjonell risiko | Bare tekst i `Oppsummering.tsx` og noen tester | Nei |
| B2 | Skal UX-08 (auto-F8) med i samme PR som resten, eller utsettes? | a) med (C6 + C6b, reverserbar) b) revert C6b og C6 før merge hvis gruppen ikke vedtar | a); gruppevedtak kreves uansett for endret flyt F7→F8 | Revert: `git revert 05f8717 448dc54` | Ja for merge, ikke for annet arbeid |
| B3 | Fokusring mot grønn/rød knapp og kontrast for ikoner/kanter er ikke målt | a) manuell måling (testinstruks 7 og 15) b) legge til ekstra kantlinje | a) | Tokens justeres ved behov | Ja for «ferdig» (manuell verifikasjon) |
| B4 | Månedsnavigering og datovelger bruker fortsatt ◀/▶ (utenfor UX-01) | a) uendret (som i forslaget) b) samme mønster | a) | Ingen | Nei |
| B5 | «Usikker merknad» i stedet for «merknader» (R1) | a) merknad b) bokstavelig | a) | Bare tekst | Nei |

## 3b. Uavhengig kodegjennomgang

Utført av en separat agent i fersk kontekst (generell agent, ikke et annet gruppemedlem – det gjenstår derfor en menneskelig review i tillegg, jf. AGENTS.md «helst av et annet gruppemedlem»). Ingen kritiske funn. Ett viktig funn: foreldet F8-melding kunne vises ved manuell åpning etter besøk i årshjulet (rettet i C6b `05f8717`, med test). Mindre funn: dobbel tellelinje (B1), ekstra tilstand for live-region (akseptert), kommentar om rene endringsfunksjoner (lagt inn), ◀/▶ utenfor omfang (B4). Ingen funn i tilgjengelighet, `valider()`-semantikk eller regresjon (søk etter gamle tekster).

## 4. Formelle godkjenninger som gjenstår (ikke gitt)

Sebastian (UX): UX-02-ordlyd, UX-04/UX-06-tokens og knapper, UX-05, UX-01. Gruppen: UX-08 (endrer vedtatt flyt F7→F8 og kriterier i 3.5/3.7b), selve Story 3.11. PR-godkjenning fra annet gruppemedlem.

## 5. Baseline (origin/main daad55e, før endring)

`npm run typecheck` grønn · `npm run build` grønn · `npm test`: 2519 av 2520 bestod; `App.test.tsx › F1: kalenderår › når og viser 1999 og 2100` feilet under full parallell last (tidsavbrudd) men består alene (143/143 i filen) – eksisterende ustabilitet, ikke introdusert her.

## 6. Manuell testinstruks

Start: `npm run demo` → http://127.0.0.1:3000 (demo-modus, leser aldri `.env`). Bruk **fiktivt** `testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx` (12 forslag; nr 3 har manglende datoer, nr 6 usikre felt og manglende ansvarsområde, nr 8 manglende sluttdato, nr 10 manglende flere felt). Edge og Chrome, 1920 × 1080.

| # | Gjør | Forvent | Verifiserer |
|---|---|---|---|
| 1 | I F1: Tab til årsvelgeren. Trykk Tab gjennom den. | To stopp (‹ 2025, 2027 ›), synlig fokusring. Enter bytter år; fokus blir på samme knapp. Gå forbi 2099/før 2000. | UX-01 |
| 2 | Skjermleser (NVDA) på årsvelgeren | «Forrige kalenderår, 2025», «Neste kalenderår, 2027», valgt år med «gjeldende». Pilen leses ikke. | UX-01 |
| 3 | «Ny aktivitet» → ikon ved datofeltet | Tydelig kalenderikon, fokusring ved Tab, åpner med Enter/Space, 44 px. | UX-03 |
| 4 | «Ny aktivitet» → Lagre tomt skjema; skriv «1.3.2026» i startdato; sluttdato før startdato; merknad > 5 000 tegn | Meldinger som i EXPERIENCE.md (f.eks. «! Manglende tittel – fyll inn.», «! Ugyldig startdato – angi en gyldig dato (dd.mm.åååå).», «! Merknaden er N tegn for lang – kort ned eller fjern den. Den forkortes ikke automatisk.»). Teksten kortes aldri. | UX-02 |
| 5 | Last opp TEST-01 → F7. Se på oversikten | Status med ikon og tekst: ○ Ubehandlet (grå), ✓ Godkjent (grønn), ✕ Avvist (rød). Uten farge (f.eks. gråtone-filter) er status fortsatt lesbar. | UX-04 |
| 6 | Forslag 3: se feltene; trykk Godkjenn | Meldingene «! Manglende startdato – fyll inn dato.»; Godkjenn sperret med synlig årsak. Forslag 6: «? Usikker dato – kontroller mot kilden.» | UX-02, UX-06 |
| 7 | Se på Godkjenn og Avvis; Tab til dem | Godkjenn grønn med ✓, Avvis rød tekst/kant med ✕. Synlig oransje fokusring (også mot grønn/rød knapp – bekreft at den er tydelig). Sperret Godkjenn ser grå ut. | UX-06 |
| 8 | Avvis forslag 3 | Ingen problemmerker i oversikten på forslag 3; åpne det: feltmeldingene vises fortsatt; Godkjenn er fortsatt sperret. Ubehandlede/godkjente beholder merkene. | UX-05 |
| 9 | Behandle forslag i uorden (klikk 7, godkjenn; 2, avvis …) | Neste ubehandlede etter gjeldende blir aktivt (ellers første ubehandlede). Omgjør et tidligere valg: neste ubehandlede. | UX-07 |
| 10 | Én melding | Etter hvert valg vises bare ÉN melding («Forslag N er godkjent.»); skjermleser leser den én gang. | UX-09 |
| 11 | Behandle alle (rett eller avvis forslag 3, 6, 8, 10 først), siste handling | F8 åpnes automatisk, fokus på «Oppsummering», viser siste handling, «N godkjent · M avvist», aktiviteter som lagres, kalenderår, duplikatvarsel. Ingen kall lagrer før «Fullfør og lagre». | UX-08 |
| 12 | I F8: «Tilbake til gjennomgangen»; omgjør et valg | Du blir i F7; ingen ny automatisk overgang; «Alle forslag er behandlet» står ikke igjen i F7. «Gå til oppsummering» virker manuelt. | UX-08 |
| 13 | Godkjenn et forslag, slett tittelen (felt blir tomt), behandle resten | F8 åpnes IKKE; «Gå til oppsummering» sperret med årsak. | UX-08 |
| 14 | Avvis alle forslag | F8: «0 aktiviteter lagres · 12 forslag forkastes»; Fullfør gir «Ingen aktiviteter ble lagret.»; ingenting lagres. | UX-08 |
| 15 | Kontrast/fokus (manuell måling, f.eks. Colour Contrast Analyser) | Statusfarger ≥ 7:1 (beregnet 7,8–8,1:1); ikon/kant ≥ 3:1; fokusring synlig. | UX-04, NFR-7 |
| 16 | Skjermleser i F7 → F8 | Meldingen etter valg leses én gang; F8-overskrift leses; årsvelger som i test 2. | UX-08/UX-09 |
