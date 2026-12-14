---
title: 'Story 3.10: Tastatur- og tilgjengelighetskontroll av kjerneflyten'
type: 'chore'
created: '2026-12-04'
status: 'done'
baseline_commit: 'cbae06010d22657b6ed65fccb1571c87c79b513b'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** NFR-7 og NFR-8 og UX-spinenes [VALIDERES]-punkter er ikke kontrollert samlet for kjerneflyten.

**Approach:** Skriv sjekklisten `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` for F1–F8; et menneske gjennomfører den, og hvert funn rettes eller registreres med eier.

## Boundaries & Constraints

**Always:**
- Akseptansekriteriene for Story 3.10 i `epics.md` gjelder ordrett.
- F1–F8 dekkes med: tastatur, synlig fokusring ved tastaturfokus, kontrast etter WCAG 2.1 1.4.3 med navngitt verktøy, synlige etiketter, feil og årsaker i tekst, status og kategori i gråtoner, klikkmål ≥ 44 px.
- Alle [VALIDERES]-punkter i EXPERIENCE.md og DESIGN.md som gjelder kjerneflyten, står som egne punkter med kilde.
- Resultat per punkt: dato, nettleser (siste Edge og Chrome), skjermoppløsning, bestått/ikke bestått. Tomt felt betyr ikke kontrollert.
- Agentens prøver (jsdom, hodeløs nettleser, beregnet kontrast) føres aldri som manuelt resultat.
- Uten projektor eller storskjerm: «ikke gjennomført» med begrunnelse.

**Never:** ny produktfunksjonalitet, Playwright som krav, full WCAG 2.1 AA som krav, forhåndsutfylte resultater.

## Innhold i sjekklisten

| Del | Punkter |
|---|---|
| Per flate F1–F8 | de sju faste kontrollene, tabulatorrekkefølge, fokusretur og annonsering etter «Accessibility Floor» |
| [VALIDERES] | størrelse og lesbarhet av kategorimerker, restindikator og tegnforklaring i F1 (også 20 aktiviteter i én måned); `disabled`/`aria-disabled` per komponent og at årsaken nås med tastatur og skjermleser; fokusring mot deaktivert flate (~3,0:1); valgt-markering mot «Må rettes»-ramme; feiloppsummeringens ramme; kategorimerkets utforming; demping bak modal, rammer, demo-modus-merke, fremdriftsindikator; kolonnebredder i F7; tastaturflyt og skjermleser; lesbarhet på PC og projektor |
| Projektor/storskjerm | F1, F7, F8: tekst, kategorimerker, fokusring, statusmarkeringer |
| Stikkprøve | Firefox og Safari (AD-12), føres adskilt fra Edge/Chrome |
| NFR-6 (testplanen) | 300 aktiviteter 2025–2027, ca. 150 i 2026, 30 målinger etter vedtatt metode i Edge og Chrome, under 1 s (Lars 4.12) |
| Funnlogg | nr., punkt, beskrivelse, rettet (commit/PR) eller åpent punkt med eier |

**Avklart (Lars 2026-12-05):** tekstkontrast (1.4.3) måles i kontrastvisningen i DevTools i Edge og Chrome (versjon føres); TPGi Colour Contrast Analyser brukes bare ved tvilstilfeller. Sjekklisten skrives nå, med flater som ikke finnes ennå merket [VENTER PÅ ‹story›].

</frozen-after-approval>

## Dependencies

- Sjekklisten kan skrives nå. Gjennomføring krever 3.8 merget (og dermed 3.6/3.7b); planlagt 13.–15.12.
- Gjennomføres av gruppen; Lars koordinerer. Narrator, projektor og måling kan bare gjøres av mennesker.
- Overlapper `_bmad-output/implementation-artifacts/manuell-kontroll-epic-1.md`: punktene gjenbrukes; allerede noterte resultater kan henvises til bare hvis koden er uendret.

## Code Map

- `ux-designs/…/EXPERIENCE.md` -- «Accessibility Floor», «Responsive & Platform», tabellen med videreførte [VALIDERES]
- `ux-designs/…/DESIGN.md` -- kontrasttabell (beregnet, ikke målt), komponentradene med [VALIDERES]
- `docs/testplan/testplan.md` §1, §3 -- sjekklistens sti, NFR-6, nettlesere, skjerm
- `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` -- ny

## Tasks & Acceptance

**Execution** (ingen automatiske tester; leveransen er et dokument og en manuell gjennomføring):
- [x] `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` -- struktur over, stabile punkt-id-er, kolonner for Edge og Chrome
- [x] Dekningskontroll: søk etter `[VALIDERES]` i begge spiner; hvert treff er enten et punkt eller ført som utenfor kjerneflyten med grunn
- [x] Gjennomføring (menneske) og funnbehandling; rettelser følger G4 (test først der de kan automatiseres) — gjennomført av Lars 11.12 med dokumenterte utelatelser (sjekklisten 1.5–1.7)

**Acceptance Criteria:** `epics.md` Story 3.10 (fire Given-blokker). Bare den første kan oppfylles før gjennomføringen.

## Implementation Notes

- Grunnlaget er `origin/main` (cbae060). Eksisterende kontrollpunkter kan leses (ikke endres) i `C:/IBE160 - Programmering med KI/worktrees/1-6-feltvalidering/_bmad-output/implementation-artifacts/manuell-kontroll-epic-1.md` og `C:/IBE160 - Programmering med KI/nattarbeid-2026-12-04/MANUELL-KONTROLL-1.4-og-2.1.md`. Testplan v1.2 med NFR-6 ligger i `C:/IBE160-testplan/docs/testplan/testplan.md`. Spesifikasjonene for 2.2–2.6 ligger i `C:/IBE160 - Programmering med KI/worktrees/epic-2-stabel/_bmad-output/implementation-artifacts/`.

- **Ikke commit, push eller opprett PR** i denne gjennomføringen, og ikke bytt branch: all endring blir liggende ucommittet i arbeidskatalogen til Lars har kontrollert KI-loggen og gitt klarsignal (Lars 2026-12-05).

## Spec Change Log

**2026-12-05 – godkjent ved CHECKPOINT 1 av Lars Tellef Risøy**, inkludert B1–B7, med presiseringene: «Utnytt godkjent stabling og faktiske avhengigheter. Ikke vent på merge av urelaterte stories.» «Avklar merge- og ferdigstillingsrekkefølgen for 2.2–2.4 slik at vi ikke bryter sprintplanens regel om uferdige delleveranser. Dette skal ikke blokkere implementering på stablede brancher.» «Gjenbruk nødvendig felleskode fra 3.7a i 2.5 uten konkurrerende implementeringer.» «Behold korrekt håndtering av tidligere ukjent lagrings- og sletteutfall.» «Origin-testene skal være verifisert før de berørte storyene ferdigstilles.»

**2026-12-05 (dag) – NFR-6-avviket oppdatert mot PR #18 og #23 (KI-agent).** Ikke godkjent; status er `draft`.

**2026-12-08 – sjekklisten oppdatert mot `main` `acc188b` (KI-agent, nattoppdrag fra Lars).** Merker for merget funksjonalitet er fjernet, tidligere menneskelige kontroller (K1–K6) er vist til uten å fylle resultatceller, de utsatte skjermleserfunnene (2.2, 2.4, N4, N8) har fått egne punkter (F2-14, F3-12, F4-18, F4-19), og avsnitt 4.1 gir en kort runde som kan tas nå. Agentprøve (ikke ført i sjekklisten): axe 0 brudd i F6, F7 og forkastingsdialogen i integrert bygg med #45–#48; F1 har `label-content-name-mismatch` på hjulets månedssektorer (synlig «Jan», navn «Januar 2026, …»).

## Review Triage Log

**2026-12-14, `bmad-code-review` i fersk økt (Claude Code).** Avvik fra workflowen: gjennomført uten de parallelle underreviewerne; ingen tester eller nye kontroller. Ingen leveranseblokkerende funn. Triage, besluttet av Lars 14.12:

- B1 (etiketter og feiltekster ikke ført per flate, feil begrunnelse): akseptert testavvik; begrunnelsen rettet.
- B2 (ekstern skjerm mot «ingen storskjerm prøvd», AK3): avklart av Lars. Det var en vanlig PC-skjerm. Storskjerm/projektor er ikke gjennomført, ført med begrunnelse (sjekklisten §7).
- B3 (FU-01): tidligere aksept for v1 opprettholdes; F3-10 ikke bestått.
- Dokumentasjon (funnlograder, henvisninger, kode `M`, utdaterte statuser, fokusfunnet): rettet 14.12.
- Øvrige testhull og restrisiko (eldre bygg `e6c4614`, F6/F7 punkt 01 og 09, viewport i Chrome): akseptert, ikke ført som bestått.

## Verification

**Kommandoer:** `npm test`, `npm run typecheck`, `npm run build` grønne (relevant ved rettelser).

**Manuelle kontroller:** hele sjekklisten; ikke verifisert før resultat er notert.

## Avvik

- NFR-6: målemetoden og mengden (Lars 2.12, bekreftet 4.12) står i testplan v1.2 i PR #18, ikke i `main` ennå. #18 må merges før målingene gjøres. Forslag til testdata ligger i PR #23.
- NFR-6 er ikke et akseptansekriterium i Story 3.10; den tas med fordi testplanen fører resultatet i sjekklisten.
- **Presisering 2026-12-06 (KI-agent, mandat B16):** Testmengden (300 FIKTIVE aktiviteter, PR #23) og testplanen v1.2 (PR #18) er fortsatt ikke i `main`; #18 har fått `main` inn (596f7e4). En automatisert prøvemåling er gjort 6.12 (Playwright med installert Edge 158.0.4370.61 og Chrome 158.0.8127.108, N1–N5 × 3 per nettleser, 30 målinger, fra inndatahendelse til første malte ramme etter siste DOM-endring, med Event Timing som kontrollmål; høyeste 32,3 ms). Den er **foreløpig**: metoden er ikke kalibrert mot ytelsesfanen (testplan §3.2), og den erstatter ikke den formelle målingen. Formell NFR-6 krever at #18 og #23 er merget, at metoden enten kalibreres og godkjennes av Lars eller at målingen gjøres manuelt etter §3.2, og at miljøet dokumenteres i sjekklisten. Rådata: `nattarbeid-2026-12-05/e2e/nfr6-msedge.json` og `nfr6-chrome.json` (utenfor repoet).

## Oppfølging fra manuell kontroll 2026-12-07

- H10 (Narrator, `bc90898`): i tabellnavigasjon leses ikke en flerdagsaktivitet på dag 2 og utover, så dagen kan virke ledig. Vurdert av Lars som forbedringsmulighet, ikke brudd på akseptansekriteriene i 2.2 eller NFR-7. Eier: Lars. Ingen kodeendring vedtatt.
- 2.5, Narrator på «advarsel sammen med feltfeil»: **uverifisert**, utsatt hit (godkjent av Lars 2026-12-07). Automatiske tester dekker innholdet, ikke opplesningen. Eier: Lars.
- H11: slettemeldingen leses med betydelig forsinkelse (etter sidetittel og innhold øverst). Meldingen kunngjøres, så kravet er oppfylt. Ses sammen med N2. Eier: Lars.

**2026-12-10 – sjekklisten oppdatert mot `main` `821ad1d` (KI-agent, nattmandat fra Lars).** `main` flettet inn. Markører for 1.4 og 3.3b–3.6 fjernet (merket betyr ikke at noe er kontrollert); gjenværende merker gjelder 3.7b og 3.8 (PR #58). Nytt avsnitt 1.2 viser Sebastians M1–M7 (M7 delvis, avvik A1) med forbehold. Ingen kontroll er markert som bestått utover det Sebastian har rapportert. Formell sluttverifikasjon av samlet produkt venter til #58 er merget.

**2026-12-11 – sjekklisten oppdatert mot `main` `33d4b66` (KI-agent, mandat fra Lars).** #58 (3.7b og 3.8) er merget; markørene for 3.7b og 3.8 er fjernet (merket betyr ikke at noe er kontrollert). A1 (M7) er ført inn: Lars' verifikasjon 11.12 med 3G-profil og Narrator, lukket uten kodeendring, og Lars' beslutning om M7 etter muntlig delegasjon fra Sebastian. Ingen nye kontroller er markert som bestått. Gjenstående: projektor, kontrast, gråtoner, klikkmål, 125 %-skalering og øvrige punkter i avsnitt 4.

## Ferdigstilling 2026-12-14

Code review 14.12 uten de parallelle underreviewerne (dokumentert unntak). Testhull og FU-01 beholdes.

Besluttet av Lars Tellef Risøy (og gruppen der det står). Endelig først etter godkjent PR fra et annet medlem, bekreftelse av unntakene og grønn CI. Grunnlag: `statusavstemming-2026-12-14.md`.
