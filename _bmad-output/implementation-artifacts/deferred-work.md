# Utsatt arbeid

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Lagringen godtar planfiler med ugyldige eller omvendte datoer, som årshjulet teller feil uten melding (low).
  evidence: `server/adapters/json-store.ts` validerer med `Aktivitet`-skjemaet, der datoene er `z.string()`; bare håndredigerte filer rammes. Eier av lagringen: Elias.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Hjulstørrelsen regner med fast høyde på toppfelt og marg, og ingen automatisk test fanger at noe nytt skyver hjulet under vinduskanten (low).
  evidence: `TOPPFELT_OG_MARG` i `client/src/arshjul/Arshjul.tsx`; meldingsstripen i Story 1.5 del B legger til høyde. Kontrolleres manuelt ved 1920 × 1080. Oppdatering 2026-12-03: 1.5 del B måler nå hvor hjulet starter, så stripen og toppfeltet regnes med og konstanten `TOPPFELT_OG_MARG` er borte; `MARG_UNDER` og `STANDARD_OVER` gjentar fortsatt mål fra CSS, og selve layouten testes bare manuelt.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Fokusringens synlighet og at stilarket for hjulet er koblet til, kontrolleres bare som kildetekst (low).
  evidence: Sletting av `import './Arshjul.css'` består alle tester. Krever nettlesertest eller notert manuell kontroll før storyen er ferdig.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: `epics.md` › Åpne punkter nr. 9 (piltaster fra desember til januar) og `DESIGN.md` › Typography («mar») er ikke rettet etter beslutningene 2026-12-02 (low).
  evidence: Lars besluttet sirkulær navigasjon og «Mar». Rettes med `bmad-correct-course`.

## Til neste avgrensede `bmad-correct-course` (notert 2026-12-03)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Presiser i `epics.md` Story 1.6 og `EXPERIENCE.md` at advarselen beholder fokus ved serverens feltfeil etter ukjent utfall, og at forkastingsspørsmålet da har egen tekst [FORELØPIG].
  evidence: Godkjent av Lars 2026-12-03. F4-mock og skisse avviker også i ordlyd for kategori, merknad og teller.

- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-zoome-til-manedsvisning-med-iso-uker.md`
  summary: ISO-uker med heltall i stedet for `date-fns`, og navnene `isoUke`/`ukerIManed` med `ar`; gjelder `epics.md` Story 2.1 og arkitekturspinens teknologiliste.
  evidence: Lars støtter løsningen 2026-12-03. Arkitekturavviket avklares med Elias før implementering; ikke avklart ennå. Wireframe og mock avviker også (tom måned, navn på forrige måned).

- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Aksepterte restrisikoer ved ukjent lagringsutfall (uriktig «lagret» ved lik aktivitet fra annen fane; mulig duplikat uten varsel) og stabling av 1.5 del B på umerget 1.3.
  evidence: Godkjent av Lars 2026-12-03. Ingen idempotensnøkkel og ingen endring i lagringsarkitekturen nå.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Rulling ved enkelte skjermstørrelser og skaleringer.
  evidence: Akseptert foreløpig av Lars 2026-12-03; vurderes ved manuell kontroll.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Språkkonvensjonen: nye filnavn og ikke-domeneidentifikatorer er på norsk, mens arkitekturspinen («Språk i kode») og `AGENTS.md` sier engelsk. Avklar om konvensjonen eller koden skal endres.
  evidence: Funn i `bmad-code-review` av PR #13; samme mønster på `main`. Lars ba 2026-12-03 om at det tas i neste avgrensede `bmad-correct-course`. Gjelder vedtatt arkitektur, så Elias (arkitektur) må være med.

## Deferred from: code review (2026-12-03) of spec-1-3-arshjul-antall-per-maned-og-kalenderar.md

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Filnavn og ikke-domeneidentifikatorer er på norsk, mens arkitekturspinen («Språk i kode») og `AGENTS.md` sier engelsk (low).
  evidence: For eksempel `client/src/arshjul/`, `hentPlan.ts`, `statustekst`; samme mønster i `shared/dato.ts` på `main`. Konvensjonen eller koden avklares med `bmad-correct-course`; ingen omdøping i PR #13.


## Deferred from: bmad-build review (2026-12-03) of spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Avklares lagringsutfallet mens «Forkaste endringene?» står, får meldingen øverst ikke fokus, og den blir kanskje ikke lest opp når skjemaet vises igjen (maybe-false; medium hvis det stemmer, ikke verifisert).
  evidence: Fokus kan ikke settes på skjult innhold. Avgjøres ved å prøve i Windows Narrator: «Avbryt» under henting, vent på svaret, «Fortsett redigeringen».

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Omlasting, lukking av fanen og tilbakeknappen forkaster et endret eller uavklart skjema uten spørsmål (low).
  evidence: Ingen `beforeunload`-håndtering i klienten; slik også i 1.5. Story 1.6 gjelder «Avbryt» og Esc.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Observert ustabilitet i `tests/client/NyAktivitetModal.test.tsx` (løst 2026-12-03: ubesvarte skrivekall nådde klientfristen i en senere test; se «Review Findings» i spesifikasjonen).
  evidence: Sett én gang 2026-12-03 under retting etter review: to tester som bruker `lagreMedUkjentUtfall` (den nye «Lagre likevel»-testen for holdt Enter og «etter ukjent utfall (etter «ikke funnet»)») fikk to GET-kall der ett var ventet. Ikke gjenskapt i 10 kjøringer av filen eller i full kjøring (742 tester).

## Deferred from: code review (2026-12-03) of spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Enter i et første felt som selv har feil, flytter ikke fokus; skjermleser får kanskje ikke vite at lagringen stoppet (maybe-false; medium hvis det stemmer, ikke verifisert).
  evidence: `focus()` på elementet som alt har fokus gir ingen hendelse, og oppsummeringen har ingen `aria-live`. Prøves i Windows Narrator: Enter i tomt «Tittel».

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Tillegg til punktet om utfall bak «Forkaste endringene?»: fokus kan gå tilbake til knappen som nå heter «Lagre likevel» (maybe-false; medium, ikke verifisert).
  evidence: Advarselen står synlig øverst. Skal fokus heller til meldingen, må matriseraden «Fortsette» forhandles på nytt.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: I Safari kan datovelgeren lukkes straks etter museklikk på velgerknappen (maybe-false; medium hvis det stemmer, ikke verifisert).
  evidence: Safari gir ikke knapper fokus ved klikk; fokus går trolig til dialogen, og den utsatte lukkingen kjører etter klikket. Prøves i Safari-stikkprøven (AD-12). Mulig rettelse: gi knappen fokus ved `mousedown`.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Klikk på en måned med mus flytter hjulets tabulatorstopp, og testen med `fireEvent.click` fanger det ikke.
  evidence: Review PR #13 (Elias, A2). Ikke et AC-brudd; ingen synlig ring. Ansvar: Lars. Oppfølging: manuell kontroll E3; avgjøres sammen med Story 2.1, som gjør månedene aktiverbare.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Meldingsstripens `aria-live` omfatter også knappene, så de kan leses opp i hver kunngjøring.
  evidence: Review PR #14 (Elias, A2; Sebastian, punkt 4). Ikke-blokkerende til bekreftet i Narrator (Lars 4.12: ingen spekulativ rettelse). Ansvar: Lars. Oppfølging: manuell kontroll D3b.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Ukedagsnavn, månedsoverskrift og dagknappenes etikett i datovelgeren er ikke merket [FORELØPIG].
  evidence: Review PR #14 (Elias, A4). Bare merking av mikrotekst. Ansvar: Sebastian, i samlet gjennomgang av mikrotekst i 1.3–1.6.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: 413 viser «Lagringsforsøket mislyktes. Prøv igjen.» uten årsak, og et nytt forsøk gir samme svar.
  evidence: Review PR #14 (Elias, U1). Hører til åpent punkt 9 (grense for tittel). Ansvar: Lars, ved avklaring av punkt 9.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Datoinntasting godtar bare `dd.mm.åååå`, og datovelgeren mangler Home/End/PageUp/PageDown.
  evidence: Review PR #14 (Elias, U3). AC krever bare piltaster, Enter og Esc. Ansvar: Lars; senere forbedring.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Låste tekstfelt bruker `readonly`, ikke `aria-disabled` som spesifikasjonens ordlyd.
  evidence: Review PR #14 (Elias, U4). Valget er begrunnet i Design Notes. Ansvar: Lars; presiseres ved `bmad-correct-course`.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-zoome-til-manedsvisning-med-iso-uker.md`
  summary: Enkelte lange tester passerer tidvis fristen på 5 s når maskinen er belastet (`App` «1999 og 2100», `Arvelger` «ingen grense», servertesten med 20 samtidige `POST`).
  evidence: Observert 4.12 i flere fulle kjøringer, også på utgangspunktet uten 2.1; grønt ved ny kjøring og med lengre frist. Kan gjøre CI rød. Eier: Lars (klienttestene).

## Deferred from: bmad-build review (2026-12-04) of spec-3-7a-atomisk-fullforing-pa-serveren.md

- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: `strukturdetaljer` mister feltnavnet når det ukjente feltet heter `__proto__`.
  evidence: Prøvd i review 4.12: svaret er `{ indeks, felt: {} }`. Gjelder også `POST /api/activities` og fantes før storyen. Eier: den som neste gang endrer `server/http/validering.ts`.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: Filhodet i `shared/api.ts` sier at planen er uendret også ved `INTERNAL_ERROR`.
  evidence: Testen «feil etter vellykket rename» viser at aktivitetene kan være lagret. Eier: Elias.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: Meldingene fra `error-handler.ts` som når `/api/review/commit`, passer ikke for fullføringen: `INTERNAL_ERROR` ber brukeren prøve igjen (kan gi dobbel lagring), `STORE_WRITE_FAILED` sier at planen er uendret, 413 ber om en mindre endring, og ugyldig JSON ber om omlasting (gjennomgangen går tapt).
  evidence: 3.7b må bruke egne tekster og behandle `INTERNAL_ERROR` som ukjent utfall. Eiere: Sebastian (3.7b, ordlyd) og Elias (feilhåndtereren).
- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: Origin-kontrollen er ikke verifisert i en test på denne branchen (N7).
  evidence: PR #10 er ikke i `main`. Etter at #10 er merget, merges `main` inn og `it.todo` erstattes av testen før storyen settes til ferdig. Eier: Lars.
