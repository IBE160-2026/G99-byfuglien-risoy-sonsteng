# Nattøkt: ferdigstilling av PR-stabelen

## 2026-12-06 kl. 00:34 — Lars Tellef RisÃ¸y (KI-agent på mandat B1–B16, uten menneskelig deltakelse)

### Oppgave
Selvstendig nattøkt 05.–06.12.2026: ferdigstille Lars' åpne PR-er, rette D2, automatisere funksjonelle kontroller (e2e, NFR-6-prøve, C-5-forkontroll), lage isolert eval-fasitutkast og oppdatere 3.9/3.10 (B16). Ingen merge til main, ingen konstruerte godkjenninger.

### Plan
- Hovedrapport, fremdrift og støttemateriale utenfor repoet: `C:/IBE160 - Programmering med KI/nattarbeid-2026-12-05/` (`10-hovedrapport.md`, `00-fremdrift.md`).
- main inn i stabelen ovenfra og ned; D2 med TDD; bmad-code-review i ferske underagenter; kaskade av reviewrettelser; e2e og NFR-6 mot siste head.

### Resultat
- Heads (alle pushet, CI grønn): #13 ab3bedb, #14 d6e211a (D2), #17 78f1fee, #18 596f7e4, #19 6f19462, #20 062939a, #21 4f1d2f8, #22 a024d2c, #23 5f35ad8, #24 7307fdf, #25 d58177f, #26 c32ccc2, #27 c63af9e, #28 e67a49e, #29 1990160, #30 7a904de, #31 0fe2405.
- Origin-tester (AD-1) for 3.7a, PUT og DELETE, mutasjonsprøvd. D2 også for slettemeldingene i 2.6.
- Reviewer: 1.4, 2.1–2.6 og 3.7a; decision-needed ført i specene, ikke avgjort. [Tillegg 2026-12-06, B27: reviewene hoppet over workflowens stoppunkter (CHECKPOINT/HALT) under B11, og 2.3, 2.4 og 2.6 ble ikke kjørt i egen, fersk context. Rettet med nye reviews av 2.3, 2.4, 2.6 og 3.7a og etterkontroll for 1.4, 2.1, 2.2 og 2.5; se sesjonsloggen for 2026-12-06.] sprint-status satt av workflowene; ingen `done`.
- e2e (Edge/Chrome 158) mot 1990160: 7/8 OK, H5 feiler (synlighet i lavt vindu). NFR-6-prøve: 15 målinger per nettleser, 30 totalt, alle < 1 s, høyeste 43,4 ms – foreløpig, ikke kalibrert; koden (1990160) manglet 1.4, så formell måling må gjøres på samlet kode. [Rettet 2026-12-06 etter B27; opprinnelig stod det feilaktig «30 målinger per nettleser».] C-5-forkontroll fra ren klone grønn (ikke formell C-5).
- Eval-fasitutkast v0.1 (85 aktiviteter) isolert fra demo-svar, validator grønn, krysskontrollert; D13 og B3 rettet.
- KI-loggutkast (ikke godkjent) utenfor repoet: `nattarbeid-2026-12-05/ki-logg-utkast/`.

### Åpne punkter
- Decision-needed: 1.4 tegnforklaring under 1580 px; 2.2/2.3 tilgjengelig navn uten «[Kode]»/piler/«[U]»; 2.5 H5-synlighet og «Lagre likevel»-etikett; 2.1 em-bredder.
- Narrator-kontroll av D2 i 1.5 og 2.6 (koden er rettet).
- Lars godkjenner eval-fasitutkastet (13 faglige spørsmål i RAPPORT §2) og formatavklaring med Elias.
- NFR-6: kalibrere den automatiserte metoden mot ytelsesfanen eller måle manuelt.
- KI-loggutkastet for natten kontrolleres og lagres; KI-loggen for 2.2–2.6 (5.12) er utdatert.
- Ved merge av stabelen: sprint-status-konflikter løses per story (1.4 står backlog og 3.1–3.3a in-progress på toppen av 2.x).
