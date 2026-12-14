# UX-retest 14.12.2026: faktiske resultater

**Testet av:** Sebastian Byfuglien (menneskelig test). **Commit:** `4087dc5` (`integrasjon/kandidat-1412`). **Miljø:** Windows 11, demo-modus på port 3014. **Gjelder bare 4087dc5**; skal ikke gjentas uten relevante kodeendringer.

| ID | Resultat | Observasjon og forbehold |
|---|---|---|
| B2 | Bestått | Edge 159.0.4402.55 og Chrome 158.0.8127.108, 1920 × 1080, Windows-skalering 100 %, maksimerte vinduer uten DevTools. 100 % zoom: 14/14 visuelle kontrollpunkter. 125 % zoom: 8/8, loddrett rulling nødvendig og akseptabel. Edge viewport 1912 × 948, SVG 839 × 839; Chrome viewport 1920 × 911, SVG 802 × 802. Ingen målt overflyt ved 100 %. CSS-tekststørrelser 40, 18, 28 og 16 px uendret mellom testede visningsstørrelser. *Forbehold:* eksakte yttergrenser for hjuldiameter er ikke separat verifisert. |
| B6 | Bestått 4/4 | Windows Narrator. Ett godkjent forslag med tom tittel hindret automatisk overgang til F8; siste valg og meldingen om blokkerende feil ble kunngjort. |
| R1 | Delvis | Datofeltene står over hverandre ved målt viewport 1358 × 636 og side om side ved skjermoppløsning 1600 × 900. Begge kalendere fullt synlige, begge månedspiler fungerer, Escape og fokusretur bestått. *Gjenstår:* eksakt viewport rundt 1440 px. |
| U1 | Visuelt bestått | Lagringsknappen ble sperret med synlig årsak da serveren var stoppet. Etter retur til F7, omstart og ny åpning av F8 ble planen hentet og aktivitetene meldt som ikke funnet. Ingen automatisk lagring observert. *Forbehold:* POST-antall ikke målt separat. |
| U2 | Bestått | Melding T3 vist ordrett etter forkasting. |
| U3 | Bestått | Melding T5 vist ordrett ved retur til årshjulet uten server; gjennomgangen fortsatt aktiv. |
| U4 | Bestått | T3 og T6 vist ordrett ved forkasting uten server; gjennomgangen avsluttet. |

Ikke retestet her: A6, C2, B14, C3 (bestått tidligere på `678f98e`). Retest av #91 (datovelger) og R1 ved ca. 1440 px utføres på Lars' endelige kandidat. SM-4 er dokumentert i [sm4-resultat-2026-12-14.md](sm4-resultat-2026-12-14.md).
