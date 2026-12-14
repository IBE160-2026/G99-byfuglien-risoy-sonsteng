---
title: 'Story 3.11 – gjennomføringsstatus, beslutninger og manuell testinstruks'
status: 'vedtatt av gruppen 13.12.2026; sluttverifikasjon gjenstår'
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

## 7. Oppdatering 12.12.2026 (etter Lars' gjennomgang av sluttrapporten)

**Lars' foreløpige beslutninger (muntlig/chat, ikke gruppevedtak):** B1 heller mot å slå sammen de to tellelinjene i F8, endelig avgjørelse etter visuell kontroll. B2 UX-08 beholdes i PR #64. B3 kontrastkontroll gjøres før flere designendringer. B4 pilene i månedsvelger og datovelger beholdes foreløpig; vurderes i manuell test. B5 «Usikker merknad» er godkjent. Disse erstatter ikke Sebastians UX-godkjenning eller gruppevedtak.

**BMAD-status for 3.11:** satt til `in-progress` i `sprint-status.yaml` etter sync-prosedyren i `bmad-build` (`sync-sprint-status.md`). Begrunnelse: arbeidet er påbegynt og implementert på arbeidsbranchen. Statusen er **ikke** `review` eller `done`, fordi (1) `bmad-build` er ikke kjørt som workflow (ingen `spec-3-11-*.md`, de interaktive stegene er ikke gjennomført; implementasjonen fulgte gjennomføringsmandatet med TDD), (2) `bmad-code-review` er ikke kjørt (kodegjennomgangen i kap. 3b var en separat agent i fersk kontekst, ikke workflowen og ikke et gruppemedlem), og (3) manuell verifikasjon, UX-godkjenning og PR-godkjenning gjenstår. Andre stories er ikke endret.

**Revert av UX-08 verifisert i isolert klone** (utenfor repoet, `git clone --local` av `735daa3`; arbeidsbranchen urørt): `git revert 05f8717 448dc54` gikk uten konflikter. Resultat etter revert: `npm run typecheck` grønn, `npm run build` grønn, `npx vitest run` 96 filer / 2557 tester grønne (2565 − 8 UX-08-tester). Alle øvrige UX-punkter er intakte, og `FullforingIApp`/`ForkastIApp` går tilbake til sin gamle form sammen med C6.

**Ustabil baselinetest** `App.test.tsx > F1: kalenderår > når og viser 1999 og 2100`: testen klikker årsknappen ca. 128 ganger og rendrer hjulet på nytt for hver (26 år bakover, 101 år framover). Alene tar den ca. 0,8 s; i full kjøring med parallelle jsdom-arbeidere 2,2 s (målt 12.12). Vitests standard testtidsgrense er 5 s, så testen kan feile når maskinen er sterkt belastet (antakelse). Feilen sås på origin/main (`daad55e`) før UX-poleringen, og testen er ikke endret av 3.11 utover det som følger av årsknappene. Årsak: sannsynligvis tids- eller belastningsavhengig; selve feilen under belastning er ikke reprodusert 12.12, og årsaken er ikke endelig verifisert. Ikke rettet (utenfor 3.11). Mulig tiltak i en egen oppgave: høyere tidsgrense for denne testen (f.eks. `{ timeout: 15000 }`) eller færre gjengivelser. Siste fulle kjøring: 97 filer / 2565 tester grønne.

**Nettleserkontroll (Edge headless via Chrome DevTools-protokollen, uten nye avhengigheter; 1920 × 1080; demo-modus med `TEST-01_EXREG_FROSTLYS_FIKTIV.docx`):** Verifisert: årsvelger («‹ 2025», «2027 ›», navn «Forrige/Neste kalenderår, ÅÅÅÅ»); fokusring på årsknapp og på Godkjenn er oransje 3 px (`rgb(199,80,0)`) med 3 px hvit avstand og er synlig i skjermbilde mot grønn knapp; beregnede stiler: Godkjenn hvit på `#0F5C2E` (8,11:1), Avvis `#9F141A` på hvit (8,11:1), «Ubehandlet» `#525252` på hvit (7,81:1); feilmelding «! Manglende startdato – fyll inn dato.» vises; UX-08: ingen auto-overgang før siste forslag (status «Godkjent 1 · Avvist 10 · Ubehandlet 1»), og etter siste avvisning åpnes Oppsummering med fokus på overskriften og teksten «1 godkjent · 11 avvist» + «1 aktivitet lagres · 11 forslag forkastes» + «Forslag 12 er avvist. Alle forslag er behandlet.» Ikke verifisert: skjermleser, Chrome-spesifikk avvik, ikonkontrast som egen måling (ikonene bruker tekstfargen, `currentColor`), fargesyn. Menneskelig synsvurdering gjenstår.

**Merknad for manuell test:** en annen demo-server kjørte på port 3000 og serverte en annen JS-pakke (`index-BxOfpvJj.js`) enn denne worktreen (`index-DzMHvZ4E.js`). Start derfor denne versjonen på en annen port, eller stopp den andre først (se kap. 6).

## 8. Oppfølging av BMAD-prosessavviket (12.12.2026)

Avvik: `bmad-build` og `bmad-code-review` ble ikke kjørt som workflows for 3.11; implementasjonen kom først. Gjort så langt: `spec-3-11-ux-polering-av-kjerneflyten.md` er opprettet etterskuddsvis (status `draft`, med åpen merknad om avviket), og AC er kartlagt mot eksisterende tester og kode (ingen nye mangler funnet utover det som allerede er registrert: manuell verifikasjon av fokusring/kontrast/skjermleser, B1, B4). Ingen kode er implementert på nytt, og ingen historiske resultater er konstruert.

Gjenstår, og krever menneske (obligatoriske kontrollpunkter i workflowene): (1) **Checkpoint 1** i `bmad-build` step-02: Lars (eller et gruppemedlem) godkjenner intensjonen i specen; (2) kjør `bmad-build` i en fersk økt mot `_bmad-output/implementation-artifacts/spec-3-11-ux-polering-av-kjerneflyten.md` (full nøkkel `3-11-ux-polering-av-kjerneflyten`); den gjør kontroll, review og setter `review` gjennom sync-steget; (3) `bmad-code-review` i fersk økt, helst av et annet gruppemedlem, mot branch-diff mot `main` med specen; (4) `done` settes først når AGENTS.md-kriteriene er oppfylt.

## 9. Manuell sluttkontroll (Lars, 12.12.2026) og sluttjusteringer P01–P08

**Lars' egne observasjoner** (menneskelig utprøving i nettleseren; gjengitt fra hans instruks, ikke gjentatt av Claude): årsvelger funksjonelt bestått (visuell justering av piler ønskes); månedsvelger navigerer (fokuslogikk og design bør harmoniseres); kalenderikon/datofelt, feltmeldinger, behandlingsstatus, manglende/usikre felt, Godkjenn/Avvis (visuelt), problemmerker på avviste, automatisk navigering, omgjøring, statusmeldinger, automatisk overgang til F8, retur fra F8 og oppdatering av oppsummering etter omgjøring: bestått. Oppsummeringens utforming og F7-toppfeltet: tilfredsstillende, mindre visuelle forbedringer ønskes. **Ikke gjennomført av Lars ennå, og ikke registrert som bestått:** formell skjermlesertest, fullstendig kontrastkontroll, blokkerende feil ved fullføring, og scenarioet «alle forslag avvist». Claudes Edge-headless-kontroll 12.12 (kap. 7) er ikke Lars' test.

**Lars' beslutninger 12.12:** B1 behold begge tellelinjer i F8 med statusfarger/ikoner; B2 behold UX-08; B3 visuelt tilfreds med Godkjenn/Avvis, resterende formell kontrast- og tilgjengelighetskontroll gjenstår; B4 harmoniser piler (P01–P03); B5 «Usikker merknad» godkjent; automatisk F8 utløses ikke på nytt etter bevisst retur (uendret).

### Kravvurdering og gjennomføring

| ID | Kravvurdering | Faktisk implementering (commit) | Automatiske tester | Gjenstår |
|---|---|---|---|---|
| P01 | Rent UX; ingen kravendring | Felles `Chevron.tsx` (inline SVG, svart `currentColor`), `Periodeknapp.css` (gap `--space-2`), brukt i `Arvelger.tsx` (D1 `66caa25`) | `Arvelger.test.tsx` (SVG, navn, farge, avstand) | Visuell kontroll Lars |
| P02 | Rent UX | Samme komponent og klasse i `Manedsnavigasjon.tsx` (◀/▶ erstattet) (D1) | `Arvelger.test.tsx` (identisk SVG/klasse i begge), `Manedsnavigasjon.test.tsx` | Visuell kontroll |
| P03 | FR-10/NFR-7 krever ikke fokus på tittelen; EXPERIENCE endres (forslag) | Fokus blir på knappen ved bytte med knapp; tittel får fokus ved åpning og ved annen månedsendring (lenke i melding); usynlig `aria-live` melder ny måned, ikke `role=status` (D1) | `Manedsnavigasjon.test.tsx` (Enter/klikk, gjentatt, årsskifte, aktiv knapp, ekstern endring, live-region), `App.test.tsx` | Tab/Enter/Space og skjermleser manuelt; Space = native knapp |
| P04 | FR-21 krever markering av usikre felt, FR-23 lar usikker godkjennes: kravforenlig løsning er bare å skjule merket i oversikten | `visteMerker()` i `Forslagsoversikt.tsx`: godkjent viser ikke `? Usikker`; kilde- og «må rettes»-merker og detaljvisning uendret (D2 `5f59658`) | 4 tester i `Gjennomgang.test.tsx` | **Beslutning B6:** detaljvisningen beholder markeringen (FR-21); fjerning krever avklaring |
| P05 | Forbedring innen eksisterende gjennomgang; FR-21/FR-26 uendret; ingen ny status; ikke MVP-utvidelse (kontrollert) | `nesteAndreUbehandlede`, `nesteForslag`, knapp i `AktivtForslag.tsx` med chevron og synlig årsak ved sperre (D3 `fb28b0c`) | 7 tester (rekkefølge, wrap, hopp over, redigering, sperre, melding uendret, fokus) | Manuell sjekk; ingen F8 fra Neste (design: ingen kode kaller F8) |
| P06 | B1 | Status-linje med `Behandlingsikon` og statustokens; andre linje uendret (D4 `8521df8`) | `oppsummeringsutforming.test.tsx` | Kontrast manuelt (samme tokens som F7: 8,11/8,11:1 målt) |
| P07 | Rent UX | `Oppsummering.css`: flex, wrap, `gap` fra tokens (D4) | samme fil | Smal bredde sett i Edge 800 px (Claude), Lars bekrefter |
| P08 | FR-21 krever synlig status under gjennomgang (oppfylt: rett under overskriften); endrer teller-plassering (EXPERIENCE) | `Gjennomgangsteller` flyttet til `Gjennomgang.tsx`, ikoner, «N av M behandlet», 4 px fremdriftslinje (aria-hidden) fra `telling()`, overskrift + dokumentnavn med ikon, `.visuelt-skjult`, ikke live-region (D5 `1bdb4d1`) | 7 tester + 10 tilpassede (`Gjennomgang`, `GjennomgangPaTvers`, `FullforingIApp`) | Visuell vurdering Lars; demo-merket står fortsatt i toppfeltet (ikke egen linje som i skissen) |

**Avvik fra ønsket (begrunnet):** (1) demo-merket står i toppfeltet, ikke på egen linje, fordi det er mer kompakt og innholdet/synligheten er uendret; (2) telleren er ikke lenger live-region, siden meldingen etter valget er den ene kunngjøringen (UX-09, «unngå dupliserte skjermlesermeldinger»); (3) «N av M behandlet» i stedet for bare «N av M» for å være selvforklarende; (4) P04 begrenset til oversikten (B6); (5) separatorene i F8-statuslinjen er tekst «·» og kan se ut som punktum ved siden av ikon.

### Verifikasjon etter P01–P08 (12.12.2026, Claude)

`npm run typecheck` grønn · `npm run build` grønn · `npx vitest run`: 98 filer / 2594 tester grønne (andre kjøring; første kjøring hadde 2 tidsavhengige feil som bestod alene og i neste full kjøring: `AutomatiskOppsummering › åpner F8 …` og `GjennomgangPaTvers › F7 har én h1 …`, samme type belastningsavhengighet som den kjente baselinetesten, ikke endelig verifisert). Edge headless 1920 × 1080 / 1366 / 800: ingen horisontal overflow, langt filnavn brytes, tastaturbytte av år og måned beholder fokus, F8 åpnes ved siste handling. Ikke verifisert: skjermleser, Chrome, formell kontrastmåling av nye elementer (fremdriftslinjens grå del er dekorativ).

### UX-08 kan fortsatt reverseres, men ikke lenger konfliktfritt

`git revert 05f8717 448dc54` (i den rekkefølgen) gir nå konflikter i `client/src/App.tsx` (to steder: kommentar/import ved flyttet teller), `client/src/fullforing/Oppsummering.tsx` (P06-statuslinjen hører til UX-08 og fjernes) og `tests/client/AutomatiskOppsummering.test.tsx` (fjernes). Løsning, verifisert i isolert klone 12.12: ta bort `skalGaTilOppsummering`-importen og `setOppsummeringsmelding`-delen, fjern P06-statuslinjen og `describe('P06 …')` i `oppsummeringsutforming.test.tsx`, slett `AutomatiskOppsummering.test.tsx`. Resultat: typecheck og build grønne, 97 filer / 2581 tester grønne, og P01–P05, P07 og P08 intakte. Dette er manuell konfliktløsning, ikke en ren revert.

### Prosessstatus

`bmad-build` og `bmad-code-review` er fortsatt ikke kjørt som formelle workflows (se kap. 8). Uavhengig kodegjennomgang av P01–P08 se kap. 10.

## 10. Uavhengige kontroller 12.12.2026 (fersk agent, kodelesing; ikke menneskelig test)

Fire agenter i fersk kontekst gjorde skrivebeskyttede analyser. De er **statisk kodelesing og beregning**, ikke nettleser-, skjermleser- eller menneskelig testing. Rapportene er ikke committet (lokale arbeidsfiler); funnene er ført her.

### Kodegjennomgang av P01–P08 (se kap. 9)
Ingen kritiske. Rettet i `886d3b8`: F7-overskriften manglet `page-title`; månedsmeldingen ble lest dobbelt ved ekstern endring. De fem mindre funnene er vurdert:

| Funn | Vurdering | Tiltak |
|---|---|---|
| `medKnapp` kan bli stående `true` | Ikke reelt i dag (`flyttManed` gir alltid ny måned); skjørt hvis forelder senere avviser et bytte | Akseptert begrensning |
| StrictMode kjører effekter to ganger | Bare dev ved mount, lik oppførsel | Ikke et problem |
| Gammel melding synlig etter «Neste» | Reelt, lavt: «Forslag N er godkjent.» sto over et annet forslag | **Rettet:** `nesteForslag` tømmer teksten (samme `nr`, ingen ny opplesning); test oppdatert |
| Lav kontrast på fremdriftslinjens spor (`#BDBDBD`, 1,88:1 mot hvit) | Dekorativ (`aria-hidden`, teksten bærer informasjonen), men nesten usynlig på projektor | **Rettet:** 1 px kant i `--color-text-muted`; ingen ny token |
| Teller ikke lenger live-region | På `main` har telleren i F7 `role="status"`; P08 fjernet det (UX-09, én kunngjøring). `EXPERIENCE.md` krever bare at telleren alltid er synlig (F7, aktivt forslag). Gjennomgangsindikatoren i F1/F2 står som aria-live og **har** live-region i koden (rettet 13.12; tidligere formulering her var feil). Avklares med Sebastian | Åpent |

### Tilgjengelighet (NFR-7), kodelesing og kontrastberegning
- Ingen kodefeil som bryter NFR-7 funnet (tastaturflyt, Tab-rekkefølge, fokusstyring, tilgjengelige navn/2.5.3, semantikk, feltmerking, farge ikke eneste bærer). Alle tekstkombinasjoner ≥ 4,5:1 (laveste 7,1:1). Fokusring 4,59:1 på hvit, 4,20:1 på panel. Klikkflater er 44 px i CSS, **ikke målt**. Årshjulets sektorer bryter 2.5.3 (kjent, uendret).
- PR #31 er bare dokumentasjon (ingen `client/`-endring); kontrollene i sjekklisten (axe, klikkmål, Narrator, Chrome/Edge) er gjort på bygg **før** 3.11 og dekker ikke P01–P08. F1-01, F1-04, F1-08 er utdaterte; F1, F2, F7 og F8 må kjøres på nytt på sluttbygget.
- Årsvelgeren annonserer ikke nytt år (månedsvelgeren gjør det nå); test med Narrator før eventuell endring. F7 har ingen media-query under ca. 900 px (ikke vist i nettleser).
- Krever menneske/ekte skjermleser: Narrator på `Statusomrade` (remountes per valg), piltaster i oversikten, klikkmål/axe på 3.11-bygget, fokusring på projektor, F7 ved 960 px og 125 %.

### README og Story 3.9 (PR #30)
README på denne branchen er ikke sensorklar (ingen «Til sensor»-blokk, ingen kjerneflyt). README i #30 dekker nesten alle 3.9-kriteriene, og kommandoer, Node-versjoner, port, variabler og testdokumenter stemmer med koden. **Etter 3.11 er kjerneflyten delvis foreldet:** steg 4 sier «Gå til oppsummering», men F8 åpnes nå automatisk (UX-08); «Neste ›» og «? Usikker»-merkingen er ikke nevnt; statuslinjen nevner «PR #58». Mangler: problem/MVP-omfang, samlet «Kjente begrensninger»-liste og «Feilsøking»-tabell. Ekstern C-5 er ikke gjennomført (planlagt 12.–13.12, Elias). Sensorveiledningen for IBE160 finnes ikke i repoet (omtaler i `tilbakemelding-product-brief.md` og `2026-12-07-nattokt.md`); kriteriene og vektene (30/20/15/10/10/10/5) er hentet fra Lars' mandat.

### Repo-hygiene og sikkerhet
Ingen alvorlige funn: ingen ekte nøkler i dagens tre (treff er falske testverdier), `.env` og `data/` aldri committet, `.env.example` har tomme verdier, ingen `dangerouslySetInnerHTML`, ingen hex/rgb utenfor `global.css`, oransje bare til fokus, `client/` importerer ikke fra `server/`. Bør rettes (ikke gjort, berører avhengigheter/konfig eller andres arbeid): `date-fns` ligger i `package.json` men er ikke i bruk; `.gitattributes` mangler `*.docx binary`; `.claude/scheduled_tasks.lock` er ikke ignorert; `testdata/demo/*.json` og `eval/KJENTE-BEGRENSNINGER.md` mangler `FIKTIV`; 3 ødelagte lenker i `docs/ki-logg/2026-11-12-ux-html-mocker.md`. Ikke sjekket: innholdet i PDF/DOCX-testdokumentene, historikken linje for linje.

### SM-2-kryssliste (PR #51) mot PRD
Alle 30 FR, 10 NFR og 8 C står i krysslisten (48 krav), men: Resultat-kolonnen er tom (ingen rad signert); **Story 3.11 er ikke ført**, og alle bevis gjelder bygget før 3.11; flere «Tester»-henvisninger peker på filer som ikke er tester (`planeksempler.ts`, `manifest-kontroll.ts`, `kontrolldokumenter.ts`, `merkekontroll.ts`); FR-25/26 hviler på `server/review.test.ts`, mens riktig bevis for klientregelen er `FullforingIApp.test.tsx`, `fullforing/regler.test.ts` og `oppsummering.test.tsx`; FR-13 viser til V-01–V-04 som «ikke prøvd 11.12» i sjekklisten (kontrollen er altså ikke gjort); krysslisten er regenerert mot main `f5231db` (nå `adf6149`). **Bevis utdatert av 3.11:** NFR-6 (målt før 3.11; rekjøring etter integrering), NFR-7/8 (se over), NFR-4 (UX-02 har omskrevet valideringsmeldingene), FR-21 (teller flyttet, P04), FR-26 (UX-08). FR-17/23 er funksjonelt uendret (`valider-semantikk.test.ts`). Klassifiseringen (full / delvis / ikke verifisert / blokkert) i rapporten er gjort på test-tittel-nivå, med stikkprøver av innhold; ingen rad er gruppesignert. Anbefaling: oppdater #51 etter at #30/#31 og 3.11 er integrert, og før 3.11 inn i krysslisten.

## 11. Undersøkelse av belastningsavhengige tester (12.12.2026)

**Kontrollert reproduksjon:** to fulle `npx vitest run` startet samtidig på samme maskin (Windows 11, Node 24.19.0, `517f6b5`; i tillegg gikk fire lesende agenter): kjøring A feilet 8 tester, kjøring B 7. **Alle 15 feil var `TestTimeoutError`** (6 × 20 000 ms, 9 × 5 000 ms); ingen assertion-feil. Berørte: `tests/server/startup.test.ts` (starter `server/main.ts` som barneprosess via tsx; port `0`, så **ikke** portkonflikt: oppstartstiden overskrider 20 s når CPU er mettet), og React-tunge klienttester (`App.test.tsx › 1999 og 2100`, `› shows the product name`, flere i `GjennomgangPaTvers.test.tsx`, `AnalyseF6.test.tsx`) som overskrider 5 s. Settene varierte mellom kjøringene, som er typisk for ressurskonkurranse. En enkeltkjøring rett etter et annet vitest-prosess feilet to tester (`App.test.tsx › 1999 og 2100`, `GjennomgangPaTvers › bevarer aktivt forslag …`) og bestod ved rolig maskin: ny kjøring 2596/2596, og de to filene alene 155/155. Enkeltkjøringer uten annen belastning ga 2594, 2596 og 2596 grønne, også i ren klone og i CI (Node 24 og 26).

**Vurdering:** bekreftet belastningsavhengighet (tidsavbrudd under CPU-konkurranse), ikke logikkfeil. Ingen test, assertion eller tidsgrense er endret. **Risiko:** CI kjører én jobb per Node-versjon og har vært grønn; på en lastet utviklingsmaskin kan de samme testene feile sporadisk. **Mulig tiltak (ikke gjort, vil kreve beslutning om testkonfigurasjon):** egne timeout-verdier for de tunge testene eller lavere parallellitet (`maxWorkers`). Rådet til gruppen i mellomtiden: ikke kjør flere vitest-kjøringer samtidig.

**CRLF-kontroll:** Python-skriving ga CRLF i arbeidskopien og brøt `design-tokens`-testen; rettet. Diff `735daa3..HEAD` for `client/` og `tests/` er identisk med og uten `--ignore-space-at-eol` (723 linjer lagt til), så ingen utilsiktede linjeskift-endringer er committet; git normaliserer til LF (`.gitattributes`).

## 12. Nettlesertest i Chrome og dekning av gjenstående scenarioer (12.12.2026, `4bb2d57`)

**Faktisk nettlesertest (Claude, automatisert via DevTools-protokollen, ikke menneske):** Chrome (headless, `C:\Program Files\Google\Chrome\Application\chrome.exe`) og Edge, demo-modus, 1920 × 1080, 1366 × 768 og 800 × 900, langt fiktivt filnavn. Resultat i begge: Enter på «Neste kalenderår» beholder fokus på samme knapp (valgt år 2027, fokus «Neste kalenderår, 2028»); tre Enter på «Neste måned» beholder fokus på knappen og live-regionen melder «Juni 2027»; F7: overskrift, statusoversikt «0 godkjent · 0 avvist · 12 ubehandlet · 0 av 12 behandlet», 4 px fremdriftslinje (nå med kant), ingen horisontal overflow ved 800 px, langt filnavn brytes ikke utover siden; «Godkjenn» + «Neste» gir aktivt forslag 3 av 12 og riktig teller; `«Neste»` åpnet ikke F8. Skjermbilder ligger i arbeidskatalogen (ikke committet). **Ikke gjort:** skjermleser, projektor, målt kontrast i nettleser.

**Scenarioer dekket av automatiske komponenttester (ikke nettleser/menneske):** alle forslag avvist (`AutomatiskOppsummering.test.tsx`: F8 viser «0 aktiviteter lagres», «Fullfør og lagre» lagrer ingenting); godkjent forslag med blokkerende feil gir ingen automatisk overgang; retur fra F8 og omgjøring/redigering utløser ikke ny automatisk overgang; «Neste» i ulike kombinasjoner (`Gjennomgang.test.tsx`, blokk P05: hopper over behandlede og aktivt, wrap, sperret når ingen andre, ingen status endret, ingen F8); ingen lagring før «Fullfør og lagre» (`FullforingIApp.test.tsx`). Disse er **ikke** manuelt verifisert av et menneske.

## 13. Integreringskart og leveransesjekkliste (12.12.2026, foreløpig; ikke endelig verifikasjon av main)

**Metode:** `git merge-tree --write-tree` av hver åpen PR-gren mot `origin/planning/ux-polering-2026-12-11` (`a3d0604`) uten å endre noen gren. Kun filkonflikter er sjekket; ingen kombinasjoner er bygget eller testet.

| PR | Kodeendring (client/server/shared/tests/package.json) | Konflikt mot 3.11 |
|---|---|---|
| #30 (3.9) , #31 (3.10), #51, #62, #69, #70, #71, #72, #65 | ingen | ingen, **unntatt** #31 og (se under) `sprint-status.yaml` |
| #66 (4.2 klientfrist) | 2 filer | ingen kodekonflikt; `sprint-status.yaml` |
| #61, #67 (3.8, 4.3 status/KI-logger) | ingen | `sprint-status.yaml` |
| #64 (3.11) | 44 filer | – |

Eneste konflikt: linjen(e) for 3.8/3.10/4.2/4.3 i `sprint-status.yaml` mot 3.11-linjen (`in-progress`). Regel i AGENTS.md: bevar siste gyldige, dokumenterte status per story; løs ved ordinær merge, ikke for hånd i strid med workflow. README-konflikt mellom #30 og 3.11 oppstår ikke (3.11 endrer ikke README).

**Foreslått integreringsrekkefølge (anbefaling, krever gruppens beslutning):** (1) #61 → #67 (stablet) og #66, #62, #69, #70 (rene dokumentasjons-/statusendringer, allerede Approve for flere); (2) #30 og #31 (Approve + grønn CI; **etter** at 3.11 er avklart bør README steg 3–5 oppdateres for UX-08/«Neste»/«? Usikker»); (3) #64 (3.11) når Sebastian og gruppen har godkjent og din manuelle kontroll er gjort; (4) #51 (SM-2) **etter** (3), oppdatert med 3.11 og rettede henvisninger (kap. 10); (5) etter siste merge: full regresjon (`npm run typecheck`, `npm test`, `npm run build`), rekjøring av NFR-6, axe/klikkmål/Narrator på sluttbygget, ren klone, ekstern C-5.

**Leveransesjekkliste (kritisk = må før innlevering; ønskelig = bør):**

| # | Punkt | Type | Ansvar / avhengighet | Status 12.12 |
|---|---|---|---|---|
| 1 | Sebastian godkjenner UX (P01–P08, UX-01…09); gruppevedtak UX-08/3.11 | Kritisk | Sebastian + gruppen | Ikke gjort |
| 2 | Lars' manuelle sluttkontroll (skjermleser, kontrast nye elementer, blokkerende feil, alle avvist) | Kritisk | Lars | Delvis (hoveddel gjort av Lars 12.12) |
| 3 | Formell `bmad-build`/`bmad-code-review` for 3.11 | Kritisk (prosess) | Lars Checkpoint 1; fersk økt | Forberedt (`story-3-11-bmad-oppfolging.md`) |
| 4 | Merge #30/#31 og oppdatere README steg 3–5 + «Kjente begrensninger» + «Feilsøking» + problem/MVP-avsnitt | Kritisk (sensor) | Eier av #30; Lars | Funn i kap. 10 |
| 5 | Ekstern C-5, SM-1, SM-4, Safari | Kritisk | Elias | Hos Elias |
| 6 | Live eval (SM-3, TEKNISK-03) – kostnad må godkjennes | Kritisk | Lars (godkjenning) | Venter |
| 7 | NFR-6 rekjøres på integrert sluttversjon | Kritisk | Elias/Lars | Utdatert av 3.11 |
| 8 | SM-2: føre inn 3.11, rette henvisninger, signere rader | Kritisk | Lars (testplan) | Funn i kap. 10, ikke ført |
| 9 | Tilgjengelighet (axe, klikkmål, Narrator, F1/F2/F7/F8) på sluttbygget | Kritisk | Lars + menneske | Ikke gjort på 3.11-bygget |
| 10 | KI-logger kontrollert (inkl. utkastet for 12.12) | Kritisk | Lars | Utkast uferdig (prompt 4 delvis) |
| 11 | Sensorveiledning hentes fra kursets kilde og brukes til siste kontroll | Kritisk | Lars | Finnes ikke i repoet |
| 12 | Ren klone + `sk-ant`-søk på sluttcommit | Kritisk | Lars/Claude | Intern prøve gjort på `517f6b5`. 14.12: `sk-ant`-søket gjentatt av KI på oppdrag fra Lars (ikke selvstendig verifisert av Lars) på `0e3ed4c`, ingen treff på søkemønsteret for lange nøkler; ren klone ikke gjentatt (`sm2-kryssliste.md` §10.26, med metode og begrensninger) |
| 13 | `date-fns` ubrukt; `*.docx binary`; `FIKTIV` på `testdata/demo/*.json`; ødelagte lenker i én KI-logg | Ønskelig | Elias (avhengigheter) / Lars | Ikke gjort |
| 14 | Testkonfigurasjon for belastningsavhengige tester | Ønskelig | Gruppen | Kap. 11 |
| 15 | Endelig leveransecommit definert, ingen merge før 1–12 er avklart | Kritisk | Gruppen | Ikke avklart |

## 14. Samlet ferdigstilling 13.12.2026 (foreløpig)

**Integrasjon:** 13 åpne PR-er flettet lokalt (`1f4ba84`, ikke pushet): typecheck, build og 99 filer / 2600 tester grønne; kjerneflyten kjørt scriptet i Chrome 159 og Edge 158 uten konsollfeil; FR-13 (20 aktiviteter i én måned, alle åpnet) bestått; foreløpig NFR-6 30/30 under 1 s (høyest 157,5 ms). Ikke menneskelig testet, ikke `main`. Kap. 13s påstand om at bare `sprint-status.yaml` kolliderer var ufullstendig: #30 kolliderer også i `README.md` mot #61-stabelen.

**Ny status på `main`:** #62, #31 og #69 merget 13.12. `main` er flettet inn i denne branchen.

**Nye dokumenter:** `story-3-11-checkpoint1-grunnlag.md` (merk: den frosne blokken i specen forbyr endring av månedsnavigering, som P01–P03 gjør), `story-3-11-manuell-testprotokoll.md`.

**Leveransesjekklisten (kap. 13), endret status:**

| # | Punkt | Status 13.12 |
|---|---|---|
| 2 | Lars' manuelle sluttkontroll | Protokoll klar; ikke utført |
| 3 | BMAD for 3.11 | Godkjenningsgrunnlag klart; venter på Lars' valg A/B/C |
| 4 | README | Forslag i PR #74 (oppå #30); venter på #30 (merge-konflikt mot `main` 13.12), #61 og #64 |
| 6 | Live eval / TEKNISK-03 | SM-3 gjennomført og merget (#69); TEKNISK-03 gjenstår |
| 7 | NFR-6 på sluttversjonen | Foreløpig grønn på integrasjonen; formell måling gjenstår |
| 8 | SM-2 | Fylt ut (KI, foreløpig) i PR #51; signering gjenstår |
| 11 | Sensorveiledning | Finnes ikke i repoet; intern vurdering mot kjente vekter gjort (lokalt) |
| 13 | Småfunn | FIKTIV og `.docx`-attributt vurdert: ingen endring nødvendig; lenker rettet i PR #73 (ikke merget); `date-fns` hos Elias |
| 16 (ny) | Dokumentrettinger | PR #75 |
| 17 (ny) | Årshjulet ruller sidelengs under ca. 1100 px | Kjent begrensning, ført i PR #74 |

## 15. Kontrollkjøring 13.12.2026 (bmad-build mot specen)

Utført av Claude Code etter implementasjonen, på HEAD `5c7b139` med uforpliktede endringer.

**To rettelser i atferd (test skrevet før rettelsen):**
- F8 (UX-09): meldingen om siste handling kom tilbake i live-regionen etter et mislykket lagringsforsøk. Den vises og meldes nå ikke på nytt.
- Månedsnavigasjonen (P03): etter et eksternt månedsbytte beholdt live-regionen gammel tekst, slik at samme måned nådd med knapp etterpå ikke ble meldt. Regionen tømmes nå ved eksternt bytte.

**Fire tester lagt til, alle skrevet etter implementasjonen:** én for hver av rettelsene, datovelgerknappens størrelse på 44 px i stilen (UX-03), og at «Neste» verken lagrer eller åpner F8 (P05).

**Verifikasjon:**
- `npm run typecheck` og `npm run build`: grønne.
- `npx vitest run` med standard tidsgrense: 2603 av 2604; `App.test.tsx › når og viser 1999 og 2100` gikk ut på tid.
- `npx vitest run --testTimeout=30000`: 99 filer / 2604 tester grønne.
- Etter review-rettelsene samme dag: `npx vitest run` med standard tidsgrense 99 filer / 2604 tester grønne; typecheck og build grønne.
- Full `npx vitest run` etter merge av `main` (`52d1078`): **2603/2604, ikke grønn** (ett tidsavbrudd på 5 s). `App.test.tsx` og `GjennomgangPaTvers.test.tsx` alene: 155/155, som ikke er en ny grønn full kjøring. CI (Node 24 og 26) grønn på `52d1078` og `9683856`.
- Ingen manuell test er utført.

**Status etter bmad-build (13.12), leveransesjekklisten kap. 13:** punkt 1: Sebastians UX-godkjenning er gitt med forbehold om sluttverifikasjon; gruppevedtak gjenstår. Punkt 2: ikke utført. Punkt 3: `bmad-build` fullført (etter implementasjonen); `bmad-code-review` gjenstår, se `story-3-11-bmad-oppfolging.md`. Punkt 10: KI-logger til kontroll.

## Gruppevedtak 13.12.2026

Lars Tellef Risøy, Sebastian Byfuglien og Elias Wahlquist Sønsteng har enstemmig godkjent 13.12.2026:

- Story 3.11, inkludert UX-01–UX-09 og sluttjusteringene P01–P08, inngår i Sambandet v1.
- UX-08 beholdes, med automatisk overgang til oppsummeringen når siste forslag er behandlet og ingen blokkerende feil foreligger.
- Kravet om eksplisitt fullføring før lagring gjelder uendret.

Vedtaket er endelig. Det erstatter ikke de obligatoriske kvalitetsportene eller sluttverifikasjonen, og det avgjør ikke beslutningsfunnet fra code review (to kunngjøringer etter hvert valg i F7). Kilde: meddelt av gruppen i prompten til Claude Code-økten 13.12.2026.

## 16. Manuell UX-sluttverifikasjon 13.12.2026 og feilretting V1/V2

**Test:** Sebastian Byfuglien, commit 87ce12d, Windows 11, Edge, Chrome, Windows Narrator, lokal demo port 3011. Detaljerte resultater per punkt: `story-3-11-manuell-testprotokoll.md`.

- **Bestått:** A1–A2 (gjenbrukt fra 31df4ed), A3–A9, B1–B9, C1–C2, D1; B10–B13 ifølge samlet tilbakemelding; Chrome B1–B4. A6: dagens opplesning vurderes som tilstrekkelig (UX-ansvarlig).
- **V1 (B14, avvik):** datovelgeren for sluttdato vises delvis bak kildeutdragspanelet; høyre navigasjonsknapp tildekkes. Årsak (CSS-analyse): skjemasonen er smalere enn datovelgeren (ca. 342 px) ved ca. 800 px, og sonen etter maler over. **Første forsøk** (minimumsbredder 400/260 px, sidelengs rulling) feilet Sebastians retest og er fjernet. **UX-beslutning (Sebastian, 13.12.2026):** startdato og sluttdato beholdes side om side; kalenderen vises midlertidig foran nabopaneler, inkludert kildeutdrag, og er fullt synlig og betjenbar; overlapping av kildeutdrag aksepteres mens den er åpen; tastaturbetjening, Escape og fokusretur er uendret. **Løsning:** Lars' regler i #64 (`position: relative; z-index: 1; width: max-content` på `.aktivt-forslag .datovelger`, kolonner `minmax(0, 1fr)`), uten mine minimumsbredder. **Målt i Edge 159.0.4402.55 (CDP, a/merge `50f67b5`)** ved 800/1366/1920 px: kalenderen ligger innenfor vinduet (800 px: 325–667 av 785 px), ingen sidelengs rulling, 0 av 31 dager og 0 av 8 målpunkter på pilknappene dekket av andre elementer, og ved 800 px overlapper den kildesonen (539–761) som besluttet. Retest av Sebastian gjenstår.
- **V2 (C3, avvik):** Narrator leste ikke «Ingen aktiviteter ble lagret.»; planen var uendret. Årsak ikke bekreftet. Statisk analyse: `fullforGjennomgang` la meldingen i live-regionen i samme bilde som gjennomgangsvisningen lukkes, mens forkasting bruker `ventendeStripe` (to bilder senere, D2) av samme grunn. Rettelsen bruker samme mekanisme. Eksisterende tester for fullføring/forkasting/oppsummering (92) består. Retest gjenstår; hvis Narrator fortsatt tier, er årsaken en annen.
- **Rendret kontrast (D2–D4):** målt med Edge 159.0.4402.55 via DevTools-protokollen på a39ae0e: D2 10,70:1; D3 utlinje rgb(199, 80, 0) 3 px, 4,59:1 mot hvit og 4,20:1 mot panel; D4 Godkjenn 8,11:1 og Avvis 8,11:1. D5 ikke prøvd.
- **Retest kreves** (nyere #64 endret kunngjøringen ved «Gå til oppsummering», bfaa3ad): A6, C2, B14, C3.
## Nettleserprøve utført av KI-agenten (natt til 14.12, AM – ikke menneskelig kontroll)

Edge headless styrt over DevTools-protokollen, demo-modus, TEST-01, egen midlertidig planfil. Narrator, Safari og utseendevurdering er **ikke** dekket; feltene i testprotokollen er ikke fylt ut.

- Godkjenn gir én lest melding; «Neste» ingen, og fokus går til neste forslags overskrift.
- Godkjent forslag som brytes: «1 godkjent forslag har felt som må rettes.» settes i live-regionen. Ved siste valg settes setningen inn på nytt, ikke ved de mellomliggende. Antallet ubehandlede ligger utenfor live-regionen.
- F8 åpnes ikke med blokkerende feil, heller ikke etter retting; «Gå til oppsummering» åpner den. Ingen planfil før «Fullfør og lagre»; 1 aktivitet etterpå. Uten feil åpnes F8 automatisk med fokus på overskriften.
- Tabulatorrekkefølgen i F7 går gjennom alle kontroller med synlig ramme.
- Datovelgerknappen er 44 × 45 px (UX-03, rendret). F8 ved 800 px: ingen sidelengs rulling.
- Kontrast beregnet fra rendrede farger: statustekster 7,81–8,11:1, knappetekst 8,11:1, fremdriftslinjens ramme 10,7:1.


## 17. Sluttretest 678f98e og UX-godkjenning (13.12.2026)

Sebastian Byfuglien retestet `678f98e` (nyeste #64 `c04b482` + V2-rettelsen): V1.1–V1.4, B14/F7, A6, C2.1, C2.2, B14/F8 og V2/C3. **Alle ti bestått, ingen avvik eller øvrige observasjoner.** V1 og V2 er lukket. UX-ansvarlig godkjenner den manuelt verifiserte UX-løsningen for Story 3.11, inkludert Lars' datovelgerrettelse og V2-rettelsen. Dette er faglig UX-godkjenning, **ikke** formell PR-godkjenning av et ennå ikke integrert sluttbygg.

Gjenstår før `done`/merge (ikke UX): integrasjon av V2 (`fix/3-11-datovelger-lagdeling`, to linjer i `App.tsx`) og testdokumentasjonen i #64 (Lars), E1 og E3 på integrert sluttbygg, D5 (ikke prøvd), full testkjøring, NFR-6, samlet SM-2, sensorkontroll, uavhengig PR-godkjenning og kontrollerte KI-logger.

## 18. Review og retting 14.12.2026 (KI-agent)

V2 er integrert (fast-forward av `71c1650`). Fersk review av alternativ A, F7-CSS og V2 fant at 300 px-minstebredden fra `0a29262` stablet start- og sluttdato ved 1600 px og smalere. Rettet: datoraden har 220 px igjen, bare kategoriraden har 300 px. Målt i Edge headless med begge datovelgerne: datoene står side om side ved 1440, 1600 og 1920 px; alle 33 knapper er klikkbare og uten sidelengs rulling ved 800–1920 px. Sebastians retest på `678f98e` gjelder oppsettet før denne rettelsen.

**Retest for Sebastian (på endelig head):**

| ID | Forutsetning | Gjør | Forventet |
|---|---|---|---|
| B6 | Demo, TEST-01, Narrator på, ett godkjent forslag med tom tittel | Behandle alle de andre forslagene | F8 åpnes ikke; etter siste valg leses valget og «1 godkjent forslag har felt som må rettes.» |
| R1 | F7, vindu ca. 1440 px | Se på datoene; åpne begge datovelgerne | Start- og sluttdato side om side; kalenderen er helt synlig og kan brukes; Esc gir fokus tilbake |

A6, C2, B14 og C3 retestes ikke. Del E kjøres på endelig `main`.
