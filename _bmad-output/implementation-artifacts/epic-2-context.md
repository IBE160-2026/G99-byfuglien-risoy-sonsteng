# Epic 2 Context: Månedsvisning og vedlikehold av aktiviteter

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Troppssjefen kan zoome fra årshjulet til en måned med ISO-uker, bla direkte mellom måneder (også over årsskiftet), finne hver aktivitet i rutenettet eller dagsoversikten, og åpne, redigere og slette aktiviteter. Epicen bygger på Epic 1 og krever ingen senere epic.

## Stories

- Story 2.1: Zoome fra årshjulet til månedsvisning med ISO-uker
- Story 2.2: Aktiviteter i månedsrutenettet, også over måneds- og årsskifte
- Story 2.3: Dagsoversikt for dager med mange aktiviteter
- Story 2.4: Åpne aktivitetsdetaljer
- Story 2.5: Redigere aktivitet
- Story 2.6: Slette aktivitet med bekreftelse

## Requirements & Constraints

- Månedsvisningen viser alle ISO 8601-uker som berører måneden (mandag først), men bare aktiviteter som berører selve kalendermåneden. Aktiviteter bare i nabomånedens dager gjør ikke måneden ikke-tom. En tom måned viser hele rutenettet og en tydelig melding.
- Zoom ut gir årsvisningen for kalenderåret til måneden som vises. Månedsnavigasjon går over årsskiftet.
- En flerdagsaktivitet vises i alle måneder og uker den berører, men er én aktivitet. Endring og sletting gjelder alle perioder.
- Høyst to aktivitetsblokker per dag, deretter «+N flere» til dagsoversikten. Ingen aktivitet skjules uten angivelse.
- Kategori vises med fast bokstavkode, kjennelig uten farge.
- Redigering følger samme valideringsregler som opprettelse. Sletting krever bekreftelse og kan ikke angres. Lagring er atomisk; ingen melding om vellykket lagring uten bekreftelse.
- Visningsbytte og åpning gjør ingen API-kall og tar under 1 s (testmengden er ikke fastsatt).
- Full tastaturbetjening, synlig fokus, klikkmål minst 44 px, feil i tekst. PC og projektor, siste Edge og Chrome.
- Alt brukerinnhold vises som ren tekst. Brukertekst på bokmål; ikke vedtatt mikrotekst merkes [FORELØPIG].
- Test først for alt som kan verifiseres automatisk; `npm test` uten nøkkel, nett og ekte planfil.

## Technical Decisions

- Ingen router: visningsvalg, vist år og måned og sist besøkte måned ligger i klientens tilstand på øverste nivå. Visningene beregnes fra planen som allerede er hentet.
- Datoer er `ÅÅÅÅ-MM-DD` uten tid; omregning bare i dato-hjelperne i `shared/`. ISO-uker lagres aldri. `dd.mm.åååå` finnes bare i UI.
- Kategoriliste, `valider()`, skjemaer og feilkoder kommer fra `shared/`.
- `PUT` og `DELETE /api/activities/:id` går gjennom lagringskøen; kroppen er `AktivitetInput` (ukjente felt avvises), ukjent `id` gir `NOT_FOUND`, uleselig planfil gir `STORE_CORRUPT`. Feil er alltid `{ code, message, details? }`.
- Uleselig eller manglende svar og `INTERNAL_ERROR` er ukjent utfall: ingen automatisk gjentakelse, planen hentes på nytt og sammenlignes (*lagret*, *ikke funnet*, *uavklart*).
- Ingen komponentbibliotek. Bare CSS-variablene i den globale stilfilen; oransje bare til tastaturfokus. Komponenttester i jsdom.

## UX & Interaction Patterns

- Toppfeltet i månedsvisningen: månedsnavigasjon «◀ Februar 2026 | Mars 2026 | April 2026 ▶», «Til årsvisning (2026)» og «Ny aktivitet». Direkte visningsbytte uten zoomanimasjon.
- Rutenett: ukenummerkolonne og mandag–søndag; dager utenfor måneden i panelfarge med dempet dato.
- Flerukesaktiviteter: én blokk per ukerad med «forts. →» / «← forts.».
- Dagsoversikten er en utvidbar liste i månedsvisningen, ikke en modal; Esc/«Lukk» gir fokus tilbake til «+N flere».
- Detaljer, redigering og sletting deler én modal som bytter innhold; Esc er trygt valg; fokus går tilbake til utløseren eller et varig element (dagsoversiktens overskrift eller månedsoverskriften).
- Lagret ny aktivitet: brukeren blir i visningen hen startet fra; meldingsstripe, med lenke til riktig periode når aktiviteten ligger utenfor vist periode. «Ny aktivitet» fra månedsvisningen: datovelgeren åpner på vist måned uten forhåndsvalgt dato.
- Sist besøkte måned markeres nøytralt i årshjulet (kant, panelbakgrunn og tekst «Valgt: Mars 2026»).

## Cross-Story Dependencies

- 2.1 kan startes når årshjulet (1.3) er merget, og ferdigstilles når skjemaet «Ny aktivitet» (1.5) er merget. 1.4 og 1.6 trengs ikke.
- 2.2 bygger på ukeberegningen og rutenettet fra 2.1; 2.3 på beregningen fra 2.2.
- 2.4 kan startes mot en avtalt `åpneAktivitet(id, utløser)` og ferdigstilles etter 2.2 og 2.3.
- 2.5 avhenger av 1.2, 1.5, 1.6 og 2.4; 2.6 av 1.2 og 2.4. Modal, feltkomponenter, meldingsstripe og lagringsutfall fra 1.5 gjenbrukes.
- Opplasting i Epic 3 forutsetter månedsvisningen fra 2.1.
