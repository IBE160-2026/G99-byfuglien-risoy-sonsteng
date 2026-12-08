# Manuell kontroll 2.1–2.6, 2026-12-07 (PR #27–#29)

Kontrollert av: Lars Tellef Risøy. Testcommit bc90898, demo-modus, FIKTIV-kontroll-2x.json.
Miljø (lest automatisk fra maskinen): Edge 158.0.4370.61, Windows 10.0.26300, én aktiv skjerm 3000×2000, Windows-skalering 200 %.

| ID | Resultat | Observasjon (Lars) |
|---|---|---|
| H1 | Bestått (M, Edge) | Blokkene lå over riktige dager ved 100 % og 125 % zoom. Ingen problematisk overlapp eller avkorting. |
| H2 | Bestått (M, Edge) | Hel fokusring ved tastatur på blokker og «+N flere». Ingen ring etter ren musebruk. Ingen avvik. |
| H3 | Bestått (M, Edge, 125 %) | Dagsoversikten synlig og tilgjengelig. Fokus tilbake til «+N flere» etter lukking med mus og Esc. Ingen avvik. |
| H4 | Bestått (M, Edge), del A (blokk) og B (rad) | Ingen vannrett rulling, knappene ryddige, fokus tilbake til blokk og rad. Kjent avvik 2 (loddrett rulling til knappene, lang merknad) fortsatt til stede og inngår i AC-vurderingen. Del B brukte to midlertidige aktiviteter 24.03, slettet etterpå. |
| G1 | Bestått (M, Edge), juni 2026 | Hele rutenettet med alle uker og datoer. Melding om tom måned vises (ordlyden ikke gjengitt). Ingen avvik. |
| G3 | Bestått (M, Edge, bare tastatur) | Fokus på sidetittelen etter desember og etter overgang til «Januar 2027». Knappen heter «Til årsvisning (2027)». Synlig fokusring på januar etter retur. |
 
Blokk 1 (H1–H4, G1, G3) avsluttet 07.12: alle bestått i Edge, med kjent avvik 2 (H4). Observasjon under kontrollen: månedsnavn og piler i månedsnavigasjonen gjør det samme (redundans), egen UX-endring på #21.
| H5 | Bestått (M, Edge), del A og B | Lagringsmeldingen synlig uten manuell rulling, også over årsskiftet (del A) og med lavt vindu og lang merknad (del B). Testdata gjenopprettet etterpå. |
| H7 del B | **Ikke bestått** (synlighet) | «FIKTIV travel dag 6 er slettet.» vises, men Lars må rulle opp for å se den; siden flyttes ikke til toppen. Fokusplassering ikke verifisert manuelt. |
| G2, H9 | Bestått (M, Edge, achromatopsia) | Dager utenfor måneden, kategorier, «+N flere», markeringer og tastaturfokus kan identifiseres uten farger. Ingen avvik. Emuleringen slått av. |
| G5 | Utsatt (godkjent av Lars 07.12) | Tas på oppdatert stabel etter navigasjonsendringen i #21. Ikke kontrollert. |
| H7 del A | Bestått (M, Edge) | Sletting fra rutenettet. Lars 07.12: «gjennomført og OK». |
| G8 | Bestått med merknad (M, Edge, Narrator) | Sidetittel, ukedager, ukenummer og markert måned i årshjulet forståelige. Merknad (Lars): «Egen måned leses ikke opp» (tolket som at dagene i vist måned ikke får månedsnavn lest). Vurdert mot AC 2.1, UX-DR15/18/20: ingen krav om det; måneden går fram av sidetittel og tabellnavn. Ingen endring. Navigasjonsknappene kontrolleres på oppdatert stabel (ikke kontrollert). |
Steg 7 for 2.1 og 3.7a (Lars 07.12): valg 3. 2.1 spec-notat føres på #21 etter synk.
| G9 | Bestått med merknader (M, Edge, Narrator) | Forskjellen mellom datoene forståelig. Merknader (Lars, omtrentlig gjengivelse): Ctrl+Alt+pil virker først etter klikk i tabellen; 23. februar leses som «2, kolonne man, kolonne 2 av 8»; 1. april som «1 4, uke 14, rad 7 av 7»; Narrator veksler mellom kolonne- og radinfo etter navigasjonsretning. Vurdering (kodelesing, ikke testet): semantisk tabell uten fokuserbare celler; Ctrl+Alt+pil er Narrators tabellnavigasjon og krever at Narrator-markøren står i tabellen. Rad/kolonne-veksling er Narrators egen atferd. Ikke vurdert som avvik. |
| G11 | Bestått (M, Edge, Narrator) | Etter Enter på neste-år leses knappen («2029»), deretter «Ingen aktiviteter er lagt inn i 2028» automatisk. Ingen avvik. |
| H10 | Gjennomført med ett avvik (M, Edge, Narrator) | Steg 1 (blokknavn), 3 («+N flere»), 4 (dagsoversikt) og 5 (detaljer) bestått. Steg 2 avvik: vinterøvelsen leses ikke på 6. mars, dagen kan virke ledig. Tab måtte brukes for å komme inn i tabellen før Ctrl+Alt+pil virket. Vurdering: ikke brudd på AC 2.2 (blokken har tilgjengelig navn med tittel, kategori, datoer og fortsettelse) eller NFR-7; bekrefter det utsatte funnet i deferred-work («dag 2 og utover kan oppfattes som ledig», tidligere uverifisert). Forbedring, eier Lars, vurderes i 3.10; ingen kodeendring. |
| H11 del A | Bestått med merknad (M, Edge, Narrator) | «Endringene er lagret.», «Forkaste endringene?», slettebekreftelsen og slettemeldingen lest automatisk. Merknad: slettemeldingen leses med betydelig forsinkelse, etter sidetittel og annet innhold øverst. Kravet (kunngjort via aria-live, fokus flyttes ikke til meldingen) er oppfylt; ingen kodeendring. |
| 2.5 «advarsel sammen med feltfeil» (Narrator) | **Uverifisert**, utsatt til 3.10 (godkjent av Lars 07.12) | Innholdet dekkes av automatiske tester, opplesningen ikke. |
| H11 del B | Bestått (M, Edge, Narrator) | Feilmeldingen lest automatisk, dialogen ble stående, aktiviteten fortsatt i kalenderen (ordlyden Narrator leste er ikke gjengitt). Fremprovosert med skrivebeskyttet testfil; fjernet etterpå, data uendret. Blokk 3 avsluttet. |
| Chrome H1, H2 | Bestått (M, Chrome 158.0.8127.108) | Riktig ved 100 % og 125 %, ingen overlapp, hel fokusring ved tastatur, ingen ring etter musebruk. |
| Chrome H3, H4 | Bestått (M, Chrome) | Dagsoversikten synlig, fokus returnerer, ingen vannrett rulling. Kjent avvik 2 (loddrett rulling ved lang merknad) til stede. Ingen nye avvik. |
| Chrome punkt 3 (redigering og sletting, bare tastatur) | Bestått, med mulig tilgjengelighetsavvik (M, Chrome) | A: redigering virker, fokus tilbake til blokken. B: sletting fra rutenettet virker, fokus ser ut til å havne på månedsoverskriften, men **ingen synlig fokusring** (mulig avvik, undersøkes). C: sletting fra dagsoversikten, oversikten åpen, fokus på overskriften. Ellers synlig fokusring. Testdata gjenopprettet. Blokk 4 avsluttet. |
| Chrome B, fokusring (automatisk diagnose, ikke manuell) | Ikke reprodusert | Hodeløs Chrome, ny stabel 882a390: etter sletting med tastatur har månedsoverskriften :focus-visible og outline (to slettinger). Etter museklikk ingen ring, som forutsatt. Sjekkes på nytt manuelt sammen med G3. |
| G3 ny stabel (Chrome, 882a390) | Bestått (M) | Ring på desember- og januaroverskriften, ett Tab-stopp per retning, ring på januar i hjulet. Lars godkjenner den nye månedsnavigasjonen. |
| Fokus etter sletting fra rutenettet (Chrome) | **Avvik, reproduserbart** (M) | Ingen synlig ring på månedsoverskriften etter sletting med tastatur, observert på bc90898 og 882a390. Ikke reprodusert i hodeløs Chrome. Mot NFR-7 (synlig fokus) / UX-DR3; undersøkes. |
| G3 ny stabel (Edge, 882a390) | Bestått (M) | Tastaturnavigasjon og fokus. |
| G5 1440 px (Edge) | Bestått (M) | Stabil klikkflate. |
| G5 1366 px (Edge) | **Avvik** (M) | Lars: «Størrelsen på månedene (altså nanvne) er annerledes så blokkene flytter seg». Overlapp ikke rapportert. Kodefakta: fast minstebredde gjelder fra 1440 px. |

## Etter kontrollen (agent, ikke menneskelig verifisert)

- G5 ved 1366 px: rettet i `403e3bb` (stabil klikkflate fra 1366 px). Etterkontroll ved 1366 og 1440 px gjenstår.
- H7 del B: rettet i `295d78f` (meldingsstripen følger toppen). Etterkontroll av H7 A/B og lagret-melding gjenstår.
- Fokusring etter sletting i Chrome: fortsatt åpent avvik, ikke endret.
