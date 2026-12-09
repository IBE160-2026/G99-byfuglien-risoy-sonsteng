# Sprint Change Proposal 2026-12-09: omfordeling av Story 3.7b

Utarbeidet av Claude Code (Sonnet 5.5) for Lars Tellef Risøy. Modus: batch, fordi beslutningen er tatt og ingen alternativer skal vurderes. Dette er ikke gruppevedtak.

## 1. Utløser
Story 3.7b (klientdelen av fullføringen) ligger på kritisk sti til C-5 (3.9, 3.10, SM-1, SM-4) og står hos Sebastian i `sprint-plan.md`. Per 2026-12-09 formiddag fantes verken branch eller PR for 3.7b, 3.4, 3.5 eller 3.6 på `origin`. Senere samme dag ble 3.4 pushet (PR #53, stablet på 3.3b); 3.5, 3.6 og 3.7b finnes fortsatt ikke. Lars besluttet 2026-12-09 at han overtar 3.7b, og informerer gruppen senere.

## 2. Konsekvensanalyse
- **PRD og arkitektur:** ingen endring. Ingen AD, krav eller akseptansekriterier endres.
- **Epics:** 3.7b beholder tekst og avhengigheter (1.3, 3.6, 3.7a). Epics sier «Kan startes mot falske `/api`-svar; ferdigstilles når 3.7a er merget». 3.7a er på `main`.
- **Avhengighet som blir stående:** 3.7b trenger gjennomgangstilstanden fra 3.5/3.6. Den er ikke publisert. Arbeidet gjøres derfor mot et smalt grensesnitt (`GjennomgangForslag`), og koblingen i `App` venter.
- **Andre stories:** 3.9/3.10 (frigjøres av 3.7b), 3.8 (stablet på 3.3b; ikke berørt).

## 3. Anbefalt tilnærming: direkte justering (mindre)
Fordeling endres uten å endre scope. Lars er etter `sprint-plan.md` allerede gitt adgang til å overta ikke-påbegynte stories fra Sebastian, med to vilkår: Sebastian må være **informert**, og overtakelsen må være **ført i `sprint-plan.md`**. Inntil da står storyen formelt hos Sebastian, og en spesifikasjon laget på forhånd er ikke en overtakelse.

## 4. Obligatoriske avklaringer (ikke konstruert)
| # | Avklaring | Hvem | Status |
|---|---|---|---|
| 1 | Informere Sebastian om overtakelsen (vilkår i `sprint-plan.md`) | Lars | **Ikke gjort.** Lars informerer «senere». Storyen regnes formelt som overtatt først da |
| 2 | Føre overtakelsen i `sprint-plan.md` | Lars | Gjøres samtidig med nr. 1; ikke gjort her, for å unngå å antyde at Sebastian er informert |
| 3 | Samordne grensesnittet mellom 3.7b og 3.5/3.6 (`GjennomgangForslag`) med Sebastian, som eier gjennomgangstilstanden | Lars og Sebastian | Åpen. Hvis Sebastian allerede har lokalt arbeid på 3.5/3.6, kan formen avvike |
| 4 | Fersk `bmad-code-review` av 3.7b, helst av et annet gruppemedlem; PR krever godkjenning fra et annet medlem | Gruppen | Åpen |
| 5 | Godkjenning av [FORELØPIG] ordlyd i 3.7b | Sebastian (UX) | Åpen |

## 5. Endringer
- Ny spesifikasjon `spec-3-7b-oppsummering-og-fullforing-i-klienten.md` (denne branchen).
- Ingen endring i `epics.md`, `sprint-plan.md` eller `sprint-status.yaml` (status settes av workflowene; `sprint-plan.md` oppdateres når Sebastian er informert).

## 6. Handoff
Omfang: **mindre**. Utføres av Lars (Developer). Suksess: 3.7b er koblet til 3.5/3.6, code review og godkjenning er gjennomført, og 3.9/3.10 er frigjort.

## 7. Status (oppdatert 2026-12-09 kveld)
- **Sebastian er informert og har godkjent fordelingen** i kommentar på PR #45 (2026-12-09 kl. 18:25 UTC, https://github.com/IBE160-2026/G99-byfuglien-risoy-sonsteng/pull/45#issuecomment-7561505028): Lars har 3.7a, 3.7b, 3.9 og 3.10; Sebastian 3.3b–3.6; Elias Epic 4 og 3.8. Avklaring 1 og 2 i tabellen over er dermed oppfylt etter Lars' beslutning.
- Lars har besluttet å føre omfordelingen i `sprint-plan.md` (PR #56, venter på godkjenning fra et annet gruppemedlem). `sprint-status.yaml` har ingen eierfelt og er ikke endret.
- Avklaring 3 (grensesnitt mot 3.5): løst; 3.5 leverer `tilGjennomgangForslag(t)` med samme form. Avklaring 4 og 5 (review, ordlyd) er åpne.