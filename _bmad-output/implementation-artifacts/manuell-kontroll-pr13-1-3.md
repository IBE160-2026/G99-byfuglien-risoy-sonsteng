# Manuell kontroll: Story 1.3 (PR #13), 2026-12-06

Kontrollert av Lars Tellef Risøy. Testcommit `78f1fee` (`origin/feat/1-6-feltvalidering`, som inneholder #13 med main #8–#10, #14 og #17). Edge 158.0.4370.61, Chrome 158.0.8127.108, Windows 11 26H2 (build 26300.9974), `innerHeight` 834 px (målt med utviklerverktøyet åpent). Samlet rapport: `manuell-kontroll-epic-1.md` på PR #17.

**M** = manuelt utført av Lars. **A** = automatisk/tidligere dokumentert, ikke manuell kontroll.

| Punkt | AC / krav | Art | Resultat |
|---|---|---|---|
| A1 tolv sektorer, januar øverst, sterke linjer, antall, år i sentrum, «0»/«Ingen aktiviteter» | 1.3 AC (hjulet) | M, Edge | Bestått |
| A5 årvelger, tomt år | 1.3 AC (kalenderårvelger, tomt år) | M, Edge | Bestått |
| A3 tastatur: Tab, piltaster, Home, End, hel fokusring | UX-DR15, NFR-7 | M, Edge | Bestått |
| A4/E3 museklikk på måned; tabulatorfokus etter klikk | review PR #13 A2 | M, Edge | Bestått; Lars: tabulatorrekkefølge og fokusflyt akseptabel |
| A6 gråtoner | UX-DR39 | M, Edge | Bestått |
| A2 125 % | – | M, Edge | Bestått; rulling akseptabel |
| Chrome: hjul og fokusring, gråtoner, 125 % | – | M, Chrome | Bestått |
| D1 Narrator: månedens navn og antall | UX-DR15 (tilgjengelig navn) | M, Edge | Bestått |
| A7 skadet planfil | 1.3 AC (feil ved henting) | A (B25 A7a), Edge og Chrome | Verifisert funksjonelt; ordlyd er Sebastians [FORELØPIG] |
| A8 årbytte under 1 s | NFR-6 | A (automatisk måling) | Under 1 s; formell NFR-6 ikke gjort |
| E1 projektor | Sebastians vilkår | – | **Ikke utført** |
| E2 Safari | – | – | **Ikke utført** (gjelder 1.5, ikke tilgjengelig) |

Ingen avvik for 1.3. Sebastian må avklare: om projektorkravet må oppfylles før Approve, endelig [FORELØPIG]-mikrotekst, og aksept av automatiske kontroller (A7, A8).
