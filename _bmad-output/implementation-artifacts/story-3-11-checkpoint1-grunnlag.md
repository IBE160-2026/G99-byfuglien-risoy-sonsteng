# Story 3.11 – beslutningsgrunnlag for Checkpoint 1 (13.12.2026)

Skrevet av Claude Code. **Ingen godkjenning er gitt.** Den frosne blokken i specen er ikke endret, og status er ikke satt.

## 1. Kort

| | |
|---|---|
| Spec | `spec-3-11-ux-polering-av-kjerneflyten.md`, `status: draft` |
| Kode | PR #64 (draft), branch `planning/ux-polering-2026-12-11` |
| Frosset intent | Dekker UX-01…UX-09 |
| Utenfor frosset intent | P01–P08 (`66caa25`…`1bdb4d1`, rettelser `886d3b8`, `1bb6fc0`) |
| Akseptansekriterier | `epics.md › Story 3.11`, inkludert blokken «Sluttjusteringer P01–P08» (merket forslag) |
| Beslutningen din | A, B eller C i avsnitt 4 |

## 2. Det som må reforhandles: en konflikt i den frosne blokken

Under **Boundaries & Constraints › Never** står det: «… ny kontroll for direkte årsvalg; **endring av månedsnavigering**; automatisk lagring; …».

P01–P03 endrer månedsnavigeringen: piltegnene (chevron i stedet for «◀ ▶»), og fokus blir stående på knappen etter månedsbytte i stedet for å flyttes til sidetittelen. Implementasjonen bryter dermed en skranke slik den er skrevet. Det holder ikke å legge P01–P08 til som nye punkter; forbudet må endres av et menneske.

Skranken ble skrevet etterskuddsvis (12.12) og gjengir avgrensningen for UX-01…UX-09. P01–P03 kom fra din utprøving samme dag (B4: «harmoniser piler»).

## 3. Foreslåtte tekstendringer i den frosne blokken (ikke påført)

**3.1 Approach** – legg til etter siste setning:

> Sluttjusteringene P01–P08 (Lars' manuelle utprøving 12.12.2026) harmoniserer års- og månedsvelgeren, beholder fokus på månedsknappen, skjuler «? Usikker» i oversikten for godkjente forslag, legger til «Neste ›», og gjør F7-toppen og F8 mer kompakte og lesbare.

**3.2 Never** – erstatt «endring av månedsnavigering» med:

> annen endring av månedsnavigeringen enn P01–P03 (ikoner, knappestruktur og fokus etter bytte; rekkefølge, omfang og tastaturbetjening er uendret)

**3.3 I/O & Edge-Case Matrix** – nye rader:

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Bytte måned med knapp | Enter/klikk på forrige/neste måned | Fokus blir på samme knapp; ny måned meldes én gang i en usynlig live-region |
| Godkjent usikkert forslag | forslag med usikkert felt godkjennes | Oversikten viser ikke «? Usikker»; feltmerknaden i detaljvisningen står |
| «Neste ›» | aktivt forslag, andre ubehandlede finnes | Neste ubehandlede blir aktivt; ingen behandling registreres; F8 åpnes ikke |
| «Neste ›» uten flere ubehandlede | bare det aktive er ubehandlet, eller ingen | Knappen er utilgjengelig med synlig årsak |

## 4. Dine valg

| Valg | Betyr | Konsekvens |
|---|---|---|
| **A (anbefalt)** | Godkjenn blokken med 3.1–3.3 | Én story, ett sett AC, review av hele diffen. Ærlig dersom avviket (etterskuddsvis spec) står |
| B | Godkjenn blokken for UX-01…UX-09 og registrer P01–P08 som egen oppfølging | Krever ny nøkkel i `epics.md` og sprintplanen. Det er en endring av backloggen og krever gruppens godkjenning |
| C | Avvis hele eller deler | Koden reverseres. UX-08 kan reverseres, men ikke konfliktfritt (gjennomføringsdokumentet kap. 9) |

## 5. Konsekvenser

| Område | Konsekvens | Hvem avgjør |
|---|---|---|
| Akseptansekriterier | `epics.md` har fortsatt de gamle kriteriene i Story 1.3, 1.6, 2.1 og UX-DR7/DR20 som motsier 3.11 (avviksmatrisen A-01) | Sebastian |
| PRD | Ingen endring. P04 er forenlig med FR-21 (markeringen står i detaljvisningen) og FR-23. P05 gir ingen ny status og ingen ny funksjon utover gjennomgangen | – |
| UX | `EXPERIENCE.md`/`DESIGN.md` har tillegg merket FORESLÅTT, mens brødteksten sier noe annet (A-02). F7-telleren er ikke lenger live-region | Sebastian |
| Arkitektur | Ingen AD berøres; ingen nye avhengigheter; `shared/` eier fortsatt regler og meldinger (bare `arsak`-tekster endret) | – |

## 6. Trengs `bmad-correct-course`?

**Ikke som nytt endringsforslag, etter min vurdering.** Endringene er allerede ført i Sprint Change Proposal 2026-12-11 med tillegg 12. og 13.12, og de endrer verken PRD, omfang, AD-er eller fordelingen. Etter AGENTS.md er UX-ordlyd og -atferd en presisering UX-ansvarlig (Sebastian) avgjør.

Det **trengs** hvis du velger B (ny story), eller hvis Sebastian avviser deler slik at vedtatte UX-DR-er må omskrives på en annen måte enn forslaget beskriver.

## 7. Dokumenterte avvik fra ordinær BMAD-prosess

1. Implementasjonen kom før specen; `bmad-build` var ikke kjørt.
2. Checkpoint 1 er ikke passert.
3. P01–P08 ble laget utenfor den frosne blokken, og P01–P03 går mot skranken i avsnitt 2.
4. `bmad-code-review` er ikke kjørt. Gjennomgangene av ferske agenter (kap. 10) erstatter den ikke.
5. UX-ansvarlig og gruppen har ikke godkjent.

## 8. Instruks til en fersk økt

Lim inn etter at du har valgt A, B eller C:

```text
Story 3.11 (hele nøkkelen: 3-11-ux-polering-av-kjerneflyten), branch planning/ux-polering-2026-12-11.
Les _bmad-output/implementation-artifacts/story-3-11-checkpoint1-grunnlag.md.
Mitt valg ved Checkpoint 1: <A | B | C>.
Kjør bmad-build. Implementasjonen finnes allerede og skal ikke gjøres på nytt: vis meg
den frosne blokken med endringene fra avsnitt 3 ved Checkpoint 1 og vent på svaret mitt.
Kontroller deretter hvert akseptansekriterium mot koden. Dokumenter at dette skjer etter
implementasjonen. Ikke sett status for hånd, ikke merge.
```

Deretter i en ny økt, helst hos et annet gruppemedlem: `bmad-code-review` mot diffen fra `daad55e` til branchens HEAD (utelat endringer som er flettet inn fra `main`).

## 9. Gjenstår før `done`

Checkpoint 1 · `bmad-code-review` · Sebastians UX-godkjenning · gruppevedtak (UX-08) · godkjenning av PR av annet medlem · manuell sluttkontroll (`story-3-11-manuell-testprotokoll.md`) · kontrollerte KI-logger · grønn CI på sluttcommit.
