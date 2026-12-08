# Manuell kontroll: Story 1.5 (PR #14), 2026-12-06

Kontrollert av Lars Tellef Risøy. Testcommit `78f1fee` (`origin/feat/1-6-feltvalidering`: #13 + #14 + #17 med main #8–#10 og D2-rettelsen `d6e211a`). Edge 158.0.4370.61, Chrome 158.0.8127.108, Windows 11 26H2 (build 26300.9974). Den samlede rapporten med alle punkter ligger i `manuell-kontroll-epic-1.md` på PR #17 (`feat/1-6-feltvalidering`).

**M** = manuelt utført av Lars. **A** = automatisk (Playwright, Edge og Chrome), ikke en manuell kontroll; Sebastians aksept av automatiske kontroller er ikke avklart.

| Punkt | AC / krav | Art | Resultat |
|---|---|---|---|
| B1 tastaturflyt, datovelger | 1.5 AC1, AC3 | M, Edge | Bestått |
| B2 modal, bakgrunn utilgjengelig | UX-DR9 | M, Edge | Bestått |
| B3, B4 lagringsfeil, sperrede felt (visuelt, også gråtoner) | 1.5 AC lagringsfeil | M, Edge | Bestått |
| B3, B4 (fokus, synsfelt, `readOnly`/`aria-disabled`) | samme | A, Edge og Chrome | Verifisert |
| B5, B6, B7 | samme | A, Edge og Chrome | Verifisert; ikke manuelt utført |
| B8 125 % | – | M, Edge | Bestått; rulling akseptabel (Lars) |
| Chrome: tastatur ny aktivitet, gråtoner, 125 % | – | M, Chrome | Bestått |
| D1 hjul | 1.3 | M, Narrator | Bestått |
| D2 stripe etter lagring | 1.5 AC (aria-live) | M, Narrator | Bestått med merknad (N2): leses automatisk, noe forsinket når annen opplesing pågår. `d6e211a` virker |
| D3b knappenavn i stripen | review PR #14 A2, Sebastian punkt 4 | M, Narrator | Bestått |
| D3 lagringsfeil | 1.5 AC «kan nås med skjermleser» | M, Narrator | **N4, utsatt funn:** Narrator leser først sidetittelen fra bakgrunnen, deretter feilmeldingen. AC oppfylt (meldingen ble lest) |

N2 og N4 er ført i `deferred-work.md`, med oppfølging i Story 3.10. Ingen kodeendring. Sebastians aksept av utsettelsen og av de automatiske kontrollene er **ikke** avklart. Ikke utført: Safari, projektor.
