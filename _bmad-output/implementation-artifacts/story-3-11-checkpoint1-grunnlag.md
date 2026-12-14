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
| Beslutningen din | Retning A er valgt 13.12 (D8). Gjenstår: godkjenne ordlyden i avsnitt 3 ved Checkpoint 1 |

## 2. Det som må reforhandles: en konflikt i den frosne blokken

Under **Boundaries & Constraints › Never** står det: «… ny kontroll for direkte årsvalg; **endring av månedsnavigering**; automatisk lagring; …».

P01–P03 endrer månedsnavigeringen: piltegnene (chevron i stedet for «◀ ▶»), og fokus blir stående på knappen etter månedsbytte i stedet for å flyttes til sidetittelen. Implementasjonen bryter dermed en skranke slik den er skrevet. Det holder ikke å legge P01–P08 til som nye punkter; forbudet må endres av et menneske.

Skranken ble skrevet etterskuddsvis (12.12) og gjengir avgrensningen for UX-01…UX-09. P01–P03 kom fra din utprøving samme dag (B4: «harmoniser piler»).

## 3. Revidert frosset blokk: gammel og ny ordlyd (forslag til godkjenning, ikke påført)

Lars valgte 13.12 **alternativ A** og **godkjente ordlyden under, med presiseringen i 3.3, som grunnlag for behandlingen ved Checkpoint 1**. Det er ikke en passering av Checkpoint 1: den skjer i `bmad-build`.

### 3.1 Intent › Problem

**Gammel:** «… én manuell overgang for mye til oppsummeringen og doble statusmeldinger.»

**Ny:** «… én manuell overgang for mye til oppsummeringen og doble statusmeldinger. Manuell utprøving 12.12 viste dessuten ulike piler og ulik fokusatferd i års- og månedsvelgeren, usikkerhetsmerke på godkjente forslag i oversikten, ingen direkte vei til neste ubehandlede forslag, og en høy F7-topp og lite oversiktlig F8.»

### 3.2 Intent › Approach

**Gammel:** «Ni avgrensede UX-endringer (UX-01…UX-09) etter Sprint Change Proposal 2026-12-11 (…) og AC i `epics.md › Story 3.11`. UX-08 ligger i egne reverserbare commits (`448dc54`, `05f8717`).»

**Ny:** samme tekst, etterfulgt av: «Sluttjusteringene P01–P08 (Lars' manuelle utprøving 12.12.2026) harmoniserer års- og månedsvelgeren, beholder fokus på månedsknappen, skjuler «? Usikker» i oversikten for godkjente forslag, legger til «Neste ›», og gjør F7-toppen og F8 mer kompakte og lesbare. P01–P08 ble tatt inn i intensjonen etter at de var implementert.»

### 3.3 Boundaries › Never

**Gammel:** «… ny kontroll for direkte årsvalg; endring av månedsnavigering; automatisk lagring; …»

**Ny:** «… ny kontroll for direkte årsvalg; endring av månedsnavigeringen utover (a) samme piltegn og knappestruktur som i årsvelgeren (P01–P02) og (b) at fokus blir stående på knappen etter månedsbytte, med ny måned meldt i en usynlig live-region (P03) – månedsrekkefølge, årsskifte, hvor man kan navigere og «← Til årshjulet» er uendret, og tastaturbetjeningen er uendret utover den beskrevne fokusendringen i (b); automatisk lagring; …»

Resten av «Never» og hele «Always» står uendret. **Presisering (Lars 13.12):** alle tidligere krav om individuell godkjenning, validering, kildeverifisering og eksplisitt fullføring og lagring gjelder uendret. Denne setningen legges til sist i «Always».

### 3.4 I/O & Edge-Case Matrix

**Gammel:** seks rader. **Ny:** de samme seks, pluss:

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Bytte måned med knapp | Enter/klikk på forrige/neste måned, også over årsskifte | Fokus blir på samme knapp; ny måned meldes én gang i en usynlig live-region |
| Godkjent usikkert forslag | forslag med usikkert felt godkjennes | Oversikten viser ikke «? Usikker»; detaljvisningens feltmerknad står |
| «Neste ›» | andre ubehandlede finnes | Neste ubehandlede blir aktivt (ellers fra begynnelsen); forslaget forblir ubehandlet; F8 åpnes ikke |
| «Neste ›» uten andre ubehandlede | bare det aktive er ubehandlet, eller ingen | Knappen er utilgjengelig med synlig årsak |
| Behandlingsvalg | godkjenn eller avvis | Statusoversikt og fremdriftslinje oppdateres; meldingen etter valget er den ene kunngjøringen (telleren er ikke live-region) |

## 3A. Dekker akseptansekriteriene P01–P08?

Alle åtte har eget punkt i `epics.md › Story 3.11 › Sluttjusteringer`, og alle har automatiske tester. Testene beviser atferd og DOM, ikke utseende.

| P | Automatisk test | Gjenstår for menneske (testprotokollen) |
|---|---|---|
| P01–P02 | `Arvelger.test.tsx`, `Manedsnavigasjon.test.tsx` | Visuelt lik utforming |
| P03 | `Manedsnavigasjon.test.tsx`, `App.test.tsx` | Fokusring; melding i skjermleser |
| P04 | `Gjennomgang.test.tsx` | UX-vurdering opp mot FR-21 |
| P05 | `Gjennomgang.test.tsx` | Plassering og ordlyd |
| P06–P07 | `oppsummeringsutforming.test.tsx` | Farger, kontrast, linjebryting |
| P08 | `Gjennomgang.test.tsx` m.fl. | Kompakt topp i Edge/Chrome; telleren i skjermleser |

## 3B. Hvem godkjenner hva

| Del | Godkjennes av | Kilde |
|---|---|---|
| Frosset blokk (Checkpoint 1) | Du, som menneskelig eier av intensjonen | `bmad-build` |
| Story 3.11 som ny story, rekkefølge og avhengigheter | **Gruppen** | endringsforslaget §2.2 |
| UX-08 (automatisk F8, endrer kriterier i 3.5/3.7b) | **Gruppevedtak**, med Sebastian | §2.2 |
| UX-01, 02, 04, 05, 06 | Sebastian | §2.2 |
| P01–P08 | Sebastian (UX-atferd og utseende). P03 og P08 endrer beskrevet fokus-/live-atferd, P04 tolker FR-21 | min vurdering; AGENTS.md «Beslutningsnivåer» |
| Hele diffen | PR-godkjenning fra annet medlem | AGENTS.md |

Checkpoint 1 kan passeres før de andre godkjenningene, men storyen kan ikke bli `done` uten dem.

## 4. Dine valg

| Valg | Betyr | Konsekvens |
|---|---|---|
| **A (valgt som retning 13.12)** | Godkjenn blokken med 3.1–3.4 | Én story, ett sett AC, review av hele diffen. Ærlig dersom avviket (etterskuddsvis spec) står |
| B | Godkjenn blokken for UX-01…UX-09 og registrer P01–P08 som egen oppfølging | Krever ny nøkkel i `epics.md` og sprintplanen. Det er en endring av backloggen og krever gruppens godkjenning |
| C | Avvis hele eller deler | Koden reverseres. UX-08 kan reverseres, men ikke konfliktfritt (gjennomføringsdokumentet kap. 9) |

## 4A. Status for godkjenninger 13.12

| Fra | Hva | Kilde |
|---|---|---|
| Lars | Alternativ A og ordlyden som grunnlag for Checkpoint 1 | instruks i Claude-økten 13.12 |
| Sebastian (UX) | B1: godkjenner UX-01–09 og P01–P08 **med forbehold om sluttverifikasjon**; B2: støtter UX-08 og Story 3.11 som sitt bidrag til gruppevedtaket; B3: støtter alternativ A | [kommentar på PR #64](https://github.com/IBE160-2026/G99-byfuglien-risoy-sonsteng/pull/64), 13.12 kl. 13:27 UTC, skrevet med KI på hans vegne |
| Gruppen | **Ikke fattet.** Sebastians støtte er én stemme; Lars' og Elias' standpunkt til gruppevedtaket er ikke ført her | – |

## 5. Konsekvenser

| Område | Konsekvens | Hvem avgjør |
|---|---|---|
| Akseptansekriterier | `epics.md` har fortsatt de gamle kriteriene i Story 1.3, 1.6, 2.1 og UX-DR7/DR20 som motsier 3.11 (avviksmatrisen A-01, lokalt arbeidsdokument) | Sebastian |
| PRD | Ingen endring. P04 er forenlig med FR-21 (markeringen står i detaljvisningen) og FR-23. P05 gir ingen ny status og ingen ny funksjon utover gjennomgangen | – |
| UX | `EXPERIENCE.md`/`DESIGN.md` har tillegg merket FORESLÅTT, mens brødteksten sier noe annet (A-02, samme sted). F7-telleren er ikke lenger live-region | Sebastian |
| Arkitektur | Ingen AD berøres; ingen nye avhengigheter; `shared/` eier fortsatt regler og meldinger (bare `arsak`-tekster endret) | – |

## 6. Trengs `bmad-correct-course`?

**Ikke som nytt endringsforslag, etter min vurdering.** Endringsforslaget fra 11.12 (skrevet med `bmad-correct-course`, «moderat – vesentlig endring av vedtatt UX og akseptansekriterier») har tillegg 12. og 13.12 og dekker endringen. Det som mangler er godkjenningene i 3B, særlig gruppens. P01–P08 endrer verken PRD, omfang, AD-er eller fordeling.

Det **trengs** hvis du velger B (ny story), eller hvis Sebastian avviser deler slik at vedtatte UX-DR-er må omskrives på en annen måte enn forslaget beskriver.

## 7. Dokumenterte avvik fra ordinær BMAD-prosess

1. Implementasjonen kom før specen; `bmad-build` var ikke kjørt.
2. Checkpoint 1 er ikke passert.
3. P01–P08 ble laget utenfor den frosne blokken, og P01–P03 går mot skranken i avsnitt 2.
4. `bmad-code-review` er ikke kjørt. Gjennomgangene av ferske agenter (kap. 10) erstatter den ikke.
5. UX-ansvarlig og gruppen har ikke godkjent.

## 8. Instruks til en fersk økt

Lim inn i en fersk økt:

```text
Story 3.11 (hele nøkkelen: 3-11-ux-polering-av-kjerneflyten), branch planning/ux-polering-2026-12-11.
Les _bmad-output/implementation-artifacts/story-3-11-checkpoint1-grunnlag.md.
13.12: alternativ A og ordlyden i avsnitt 3 er godkjent som grunnlag. Checkpoint 1 er ikke passert.
Kjør bmad-build. Implementasjonen finnes allerede og skal ikke gjøres på nytt: vis meg
den frosne blokken med ny ordlyd fra avsnitt 3 (3.1–3.4, inkludert presiseringen) ved Checkpoint 1 og vent på svaret mitt.
Legg til i prosessavviket over blokken (ikke erstatt): «13.12.2026: Lars valgte alternativ A; intensjonen ble utvidet til P01–P08 etter implementering.»
Kontroller deretter hvert akseptansekriterium mot koden. Dokumenter at dette skjer etter
implementasjonen. Ikke sett status for hånd, ikke merge.
```

Deretter i en ny økt, helst hos et annet gruppemedlem: `bmad-code-review` mot storyens egne endringer etter `daad55e`: `git diff origin/main...HEAD` (presisert 13.12; `daad55e..HEAD` tar også med #62, #31, #69 og #66 fra `main`).

## 9. Gjenstår før `done`

Checkpoint 1 · `bmad-code-review` · Sebastians UX-godkjenning · gruppevedtak (UX-08) · godkjenning av PR av annet medlem · manuell sluttkontroll (`story-3-11-manuell-testprotokoll.md`) · kontrollerte KI-logger · grønn CI på sluttcommit.
