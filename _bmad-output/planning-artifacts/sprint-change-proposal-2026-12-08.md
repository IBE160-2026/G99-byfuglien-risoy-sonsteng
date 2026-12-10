# Sprint Change Proposal 2026-12-08: tre UX-avklaringer

**Status:** Innholdet godkjent av Lars 2026-12-08 og ført inn. Formell gruppegodkjenning er et åpent punkt (se §5).
**Modus:** batch.

## 1. Utløsende forhold

Reviews og manuell kontroll av Story 1.4, 2.2, 2.3 og 2.6 avdekket tre forhold:

1. Museklikk på «Lukk» i meldingsstripen ga fokus til «Ny aktivitet» utenfor synsfeltet. Mellomrom etterpå åpnet skjemaet.
2. Blokker og rader i månedsvisningen viser kategorikoden, men det tilgjengelige navnet har den ikke.
3. Tegnforklaringen får ikke plass ved siden av hjulet under 1580 px.

Lars besluttet løsningene 2026-12-08.

## 2. Konsekvenser

- **Epics:** Epic 1 (UX-DR14, Story 1.4) og Epic 2 (Story 2.2, 2.3, 2.6, UX-DR10 og UX-DR21). Ingen stories legges til, fjernes eller flyttes.
- **PRD:** ingen endring.
- **Arkitektur:** ingen endring.
- **UX:** `EXPERIENCE.md` (F1, F2, meldingsstripe). `DESIGN.md` F1 sier «ved siden av hjulet» og får samme tillegg.
- **Kode:** implementert i #25 (`08070a2`), #26 (`cef12b2`), #29 (`3f92b57`); tegnforklaringen er alt bygget i #22.

## 3. Valgt vei

Direkte justering. Liten innsats, lav risiko. Tilbakerulling eller MVP-revisjon er ikke aktuelt.

## 4. Endringer

### 4.1 UX-DR10 (`epics.md`) og meldingsstripen (`EXPERIENCE.md`)
Tillegg etter «Lukk»:
> «Lukk» med tastatur gir fokus til «Ny aktivitet». Museklikk lukker uten å flytte fokus, og rulleposisjonen beholdes (besluttet av Lars 2026-12-08).

### 4.2 Story 2.2 (`epics.md`)
- Før: «… f.eks. «Skyteøvelse, Øvelser og oppdrag, 24.03.2026»»
- Etter: «blokken har et tilgjengelig navn med tittel og kategorikode slik de vises, deretter fullt kategorinavn og datoer, f.eks. «Skyteøvelse [Ø], Øvelser og oppdrag, 24.03.2026»»

### 4.3 Story 2.3 og UX-DR21 (`epics.md`), F2 (`EXPERIENCE.md`)
- Før: «radens tilgjengelige tekst har fullt kategorinavn (f.eks. «Utdanning og trening»)»
- Etter: «radens tilgjengelige navn har de to synlige linjene med kategorikoden, deretter fullt kategorinavn, f.eks. «Førstehjelpskurs, 18.03.2026 – 19.03.2026 · [U], Utdanning og trening»»

### 4.4 UX-DR14 og Story 1.4 (`epics.md`), F1 (`EXPERIENCE.md`, `DESIGN.md`)
- Før: «… står ved siden av hjulet …»
- Etter: «… står ved siden av hjulet; ved vindusbredder under 1580 px kan den stå under teksten, uten overlapp og med bevart lesbarhet …»

## 5. Overlevering og åpne punkter

Omfang: **Minor**; utvikleragenten gjør tekstendringene etter godkjenning, i en egen PR.

Åpent:
- Plasseringen «ved siden av hjulet» kommer fra gruppevedtak 2026-11-11. Etter `AGENTS.md` krever endring av vedtatte rammer gruppevedtak eller godkjenning fra den gruppen har gitt ansvaret (UX: Sebastian). Lars' beslutning er dokumentert; formell gruppegodkjenning er ikke gitt.
- Lars informerer Sebastian og Elias.
- Utenfor dette forslaget: axe melder fortsatt avvik for månedsforkortelsen i hjulet («Mar» mot «Mars 2026») og for «← forts.»-merket.
- Tegnforklaringen er ikke målt på nytt; målingene i spec-1-4 (1579 og 1580 px) gjelder. Projektor er ikke kontrollert.

## 6. Suksesskriterier

Epics, UX-spinene og koden sier det samme, og testene for navn og fokus er grønne.
