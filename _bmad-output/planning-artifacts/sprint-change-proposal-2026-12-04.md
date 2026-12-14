---
workflow: bmad-correct-course
mode: batch
created: '2026-12-04'
status: approved
approved_by: 'Lars Tellef Risøy 2026-12-05 etter gjennomlesing av beslutningsgrunnlaget, med E2–E4 og endret reviewordning (E1). Dokumentet er utarbeidet av KI-agent. Ingen gruppevedtak er registrert.'
trigger: 'Ny arbeidsfordeling, godkjente tekniske avklaringer og reviewfunn (Lars Tellef Risøy, 2026-12-04)'
---

# Sprint Change Proposal – arbeidsfordeling og presiseringer 2026-12-04

## 1. Utløser og beslutninger

Lars har 4.12 gjennomgått status, arbeidsfordeling, tekniske løsninger og reviewfunn, med ChatGPT som beslutningsstøtte, og besluttet:

1. **Arbeidsfordeling:** Lars: 1.3–1.6, hele Epic 2, 3.7a, 3.9, 3.10, testplan, testdokumenter, eval-fasit og koordinering. Elias: 3.1–3.3a med PR #8–#10, Epic 4, arkitektur og evalueringsverktøy. Sebastian: 3.3b–3.6, 3.7b, primæransvar for 3.8, UX og mikrotekster.
2. **Story 2.1:** spesifikasjonen med alle dokumenterte avvik er godkjent, inkludert heltallsbasert ISO-ukeberegning.
3. **Story 3.7a:** API-kontrakten med alternativ A for begge svarene er godkjent. Meldinger om bekreftet mislykket lagring beskriver bare det aktuelle forsøket.
4. **Lagringsmeldinger (review av PR #14):** «Lagringsforsøket mislyktes. Prøv igjen.» ved bekreftet feil og «Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.» ved ukjent utfall. Sebastian fastsetter endelig ordlyd.
5. **Fokus (review av PR #17):** `epics.md` og `EXPERIENCE.md` følges ved serverens feltfeil etter ukjent utfall; advarselen beholdes.
6. **Felles grensesnitt for Epic 2:** `type ApneAktivitet = (id: string, utloser: HTMLElement) => void`. `App` eier åpen aktivitet og modaltilstanden; én modal for F3–F5.

Tillegg besluttet senere 4.12 og 5.12:

7. **Epic 2 (4.12 og 5.12):** løsningene i spesifikasjonene for 2.2–2.6 og stablingen 2.1 → 2.6 er godkjent; spesifikasjonene for 2.2–2.6, 3.9 og 3.10 ble godkjent ved CHECKPOINT 1 5.12. 2.2–2.4 lander samlet på `main`.
8. **Elias (5.12):** følger opp PR #8–#10, demo-manifestet og Origin-sikkerheten. Testdokumentene beholdes.
9. **Origin-testen i 3.7a (5.12):** sperrer ferdigstillingen av 3.7a, men ikke annet arbeid. Origin-testene skal være verifisert før berørte stories ferdigstilles.
10. **Skjermleser (5.12):** det kombinerte navnet i 1.4/2.1 beholdes foreløpig, og Sebastian informeres.
11. **Reviewordning (5.12):** den faste fordelingen for 7.–12.12 er fjernet. Alle gruppemedlemmer kan reviewe alle andres leveranser gjennom resten av prosjektet. Reviews fordeles fortløpende etter kapasitet, kompetanse og kritisk sti, uten dobbeltarbeid eller unødvendig venting på bestemte reviewere. Kravene til uavhengig review og godkjenning beholdes.

## 2. Konsekvensanalyse

| Område | Påvirkning |
|---|---|
| Epics og stories | Ingen story legges til, fjernes eller deles. Meldingsteksten i 1.5 og tekniske notater i 2.1/2.2 er presisert. |
| PRD | Ingen endring. |
| Arkitektur | Ingen AD endres. `date-fns` står fortsatt i teknologitabellen og `package.json`, men brukes ikke til ISO-uker. |
| UX | `EXPERIENCE.md` har gammel meldingstekst; endelig ordlyd er Sebastians. |
| Sprintplan | Fordeling, avhengigheter, risiko og arbeidsmengde oppdatert. |
| Sprintstatus | Settes av workflowene. |

**Rettet motsetning:** sprintplanen sa at 2.3 kunne gli uten å blokkere, mens avhengighetstabellen og `epics.md` krever 2.3 før 2.4 kan ferdigstilles. Avhengighetene gjelder; risikopunktet er rettet.

## 3. Anbefalt tilnærming

Direkte justering. Omfang: moderat (omfordeling og presiseringer). Risiko: Lars' kjede er lang og må reviewes av andre. 3.7a (mål merget 8.12) avhenger av #8 → #9 → #10; 7.12 er et ønsket koordineringsmål for Elias, ikke en avtalt frist.

## 4. Gjennomførte endringer i denne branchen

| Artefakt | Før | Etter |
|---|---|---|
| `sprint-plan.md` | Fordeling per 2.12 | Eget avsnitt «Arbeidsfordeling fra 2026-12-04», utfylte avhengigheter for 1.4 og 2.2–2.6, rettet risikopunkt om 2.3, merge-rekkefølge, arbeidsmengde |
| `epics.md` 1.5 | «Lagringen mislyktes. Ingen endringer er lagret. Prøv igjen.» | «Lagringsforsøket mislyktes. Prøv igjen.» [FORELØPIG] |
| `epics.md` 2.1 (teknisk notat) | `{ uke, aar }`, `ukerIMaaned`, `date-fns` internt | `{ uke, ar }`, `ukerIManed`, heltall |
| `epics.md` 2.2 (teknisk notat) | `aar`, `maaned`, `ukerIMaaned` | `ar`, `maned`, `ukerIManed` |

## 5. Foreslått, ikke gjennomført

| Hva | Hvem avgjør | Merknad |
|---|---|---|
| `epics.md` 2.5 og `EXPERIENCE.md`: samme meldingstekst som i 1.5 for redigering | Besluttet av Lars 4.12; Sebastian fastsetter ordlyd | Spesifikasjonen for 2.5 er godkjent med teksten; `epics.md` 2.5 endres ved neste correct-course [FORELØPIG] |
| `EXPERIENCE.md` F4: ny tekst for bekreftet feil og ukjent utfall | Sebastian | [FORELØPIG] i koden |
| Arkitekturspinen: `date-fns` i teknologitabellen | Elias | Fjerne eller merke som ubrukt til ISO-uker |
| 2.1: tom måned viser hele rutenettet; «Forrige måned: Februar 2026» | Sebastian | Godkjente avvik fra wireframe og mock |
| 1.6: egen forkastingstekst etter ukjent utfall, kategoriårsak, merknadsmelding og teller | Sebastian | Godkjente avvik 2–4 i spesifikasjonen |
| Feilmelding etter ukjent utfall i `epics.md` 2.5, 2.6 og 3.7b | Lars, Sebastian | Videreført fra 2.12 |
| `DESIGN.md` («Mar») og åpent punkt 9 (piltaster desember–januar) | Sebastian, Elias | Videreført fra 3.12 |
| Språkkonvensjonen for filnavn og identifikatorer mot spinens «Språk i kode» | Elias | Videreført fra 3.12 |
| Story 3.1: årsskifteperioden i TEST-02 mot akseptansekriteriet | Gruppen | Lars' anbefaling 3.12; ikke vedtatt |

## 6. Overlevering

| Hvem | Hva |
|---|---|
| Lars | Informere gruppen, også om reviewordningen. |
| Elias | Informeres om ISO-uker, kontrakten for 3.7a og punktene i avsnitt 5. |
| Sebastian | Informeres om kontrakten for 3.7a og `ApneAktivitet`; fastsetter ordlyd. |
