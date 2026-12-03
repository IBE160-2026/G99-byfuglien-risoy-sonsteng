# Klargjøring av Story 2.1–2.6

Arbeidsnotat 2026-12-03 (KI-agent for Lars). Ikke godkjent, ikke en spesifikasjon og ingen overtakelse av stories. Kodehenvisningene gjelder `feat/1-6-feltvalidering` (45eedd6 og senere).

## Stilling

| Story | Eier (sprintplanen i PR #12) | Kan ferdigstilles når (planen og `epics.md`) | Stilling 3.12 |
|---|---|---|---|
| 2.1 | Sebastian | 1.5 er merget (og 1.3) | Spesifikasjonsutkast på `feat/2-1-manedsvisning`, laget på forhånd; venter på arkitekturavklaring med Elias (ISO-uker) |
| 2.2 | Sebastian | 2.1 | Ingen pushet branch |
| 2.3 | Sebastian | 2.2 | Ingen pushet branch |
| 2.4 | Lars | 2.2 og 2.3 er merget | Kan startes når `åpneAktivitet(id, utløser)` er avtalt |
| 2.5 | Lars | 1.2, 1.5, 1.6, 2.4 | – |
| 2.6 | Lars | 1.2, 2.4 | – |

«Ingen pushet branch» bygger på `git fetch` 3.12. Lokalt arbeid hos andre vises ikke.

## Viktigste funn: 2.4–2.6 står bak Sebastians kjede

Ferdig 2.4 krever 2.3, som krever 2.2 og 2.1, som igjen krever at PR #13 og #14 merges. Redigering og sletting trengs senest 14.12 (SM-1).

**Motsetning i sprintplanen:** Risikopunktet «2.3 er ikke på C-5-stien og kan gli uten å blokkere andre» stemmer ikke med avhengighetstabellen (2.4 ferdigstilles når 2.2 og 2.3 er merget) og `epics.md`. Glir 2.3, glir 2.4, 2.5 og 2.6. Bør rettes ved neste `bmad-correct-course`, eller avhengigheten må endres der (2.4 uten dagsoversiktsradene krever deling av storyen).

## Forslag til kontrollpunktet fre 4.12 (BESLUTNING)

1. Spør Sebastian om 2.1 er påbegynt.
2. **Anbefalt hvis ikke:** Lars overtar 2.1 (før 1.4), og Sebastian informeres og overtakelsen føres i planen. 2.1 ligger på kritisk sti, og det finnes et utkast Lars støtter. 1.4 blokkerer ingen story. Konsekvens: mer på Lars, som også har 2.4–2.6, 3.7a og testarbeid.
3. Få dato for 2.2 og 2.3. Uten dem bør 2.6 ikke bare flyttes til Elias: den er blokkert uansett eier.
4. Avtal `åpneAktivitet` (under).

## Forslag til avtalen `åpneAktivitet` (presisering: Lars og eieren av 2.2/2.3)

```ts
/** F2 calls this from a block (2.2) or a day overview row (2.3). */
type ApneAktivitet = (id: string, utloser: HTMLElement) => void;
```

- `App` (Lars) eier funksjonen, tilstanden «åpen aktivitet» og den ene modalen for F3–F5. F2 får funksjonen som egenskap.
- `App` setter fokus på `utloser` før modalen åpnes, siden `Modal` husker elementet som har fokus (Safari fokuserer ikke knapper ved klikk).
- F2 gjør overskriftene fokuserbare (`tabIndex={-1}`) og merker dem `data-fokusmaal="dagsoversikt"` og `data-fokusmaal="maned"`.
- Retur etter «Lukk» eller lagret endring: `utloser` hvis den fortsatt står i dokumentet, ellers dagsoversiktens overskrift, ellers månedsoverskriften. Etter sletting brukes aldri `utloser`.
- Blokker og rader får React-nøkler med aktivitetens `id`, så et element aldri gjenbrukes for en annen aktivitet.
- Finnes ikke `id` i planen lenger, lukkes modalen med samme retur.

## 2.4 Aktivitetsdetaljer

- Visningen av F3 kan lages og testes uten F2: ren komponent med aktiviteten inn. `formaterDato` finnes i `shared/dato.ts`; kategorinavnet hentes fra `shared/kategorier.ts`.
- `Modal` leser `initialFokus` bare ved åpning. Når innholdet byttes (F3 → F4 → F5), må innholdet flytte fokus selv.
- [FORELØPIG]: «Ingen merknader».

## 2.5 Redigering

**Server (avhenger bare av 1.2):**
- `PUT /api/activities/:id` i `server/http/activities.ts`; kjernen får `oppdaterAktivitet(store, id, input)` på den eksisterende `store.endre`. Tekniske notater nevner `PlanStore.oppdater` og `slett`; **anbefalt:** ingen nye metoder i porten, `endre` dekker begge.
- Valider før oppslaget, som i `POST`. Ny kjernefeil for ukjent `id` → 404 `NOT_FOUND` med egen melding [FORELØPIG]. Kastes den inne i `endre`, skrives ingenting.
- `shared/api.ts`: skjemaene `AktivitetInput` og `Aktivitet` rekker; bare statuskodene i filhodet må suppleres (204).
- Overlapp: `server/http/error-handler.ts` endres også av Elias (3.3a, `fromCoreError`). Legg til etter at 3.3a er merget, eller regn med en liten konflikt. `app.ts` trenger ingen endring, og `originCheck` fra 3.3a ligger foran alle ruter.

**Klient:**
- `NyAktivitetModal.tsx` (555 linjer) har skjema, feltmeldinger, «Forkaste endringene?» og ukjent utfall. Trekk dette ut i en felles del som første, atferdsbevarende steg i 2.5, med testene for 1.5 og 1.6 uendret. `<Modal>` må ligge utenfor skjemaet, så F3 og F4 deler modal.
- `erEndret(felter, startverdier)` tar allerede startverdier. Startverdiene lages med `formaterDato`.
- Lenkene i `Feiloppsummering` har `href="#‹feltnavn›"`, men feltene har genererte id-er. Gi lenkene riktig mål i uttrekket.
- Ny `avklarRedigering(forrige, etter, id, innsendt)` i `lagringsutfall.ts`: *lagret* når aktiviteten har de innsendte verdiene; *ikke funnet* når den og planen ellers er uendret; ellers *uavklart*.

## 2.6 Sletting

- `DELETE /api/activities/:id` → 204 uten kropp; `utforSkriving` godtar tom kropp.
- `avklarSletting(forrige, etter, id)`: *lagret* når `id` er borte; *ikke funnet* når aktiviteten og planen ellers er uendret; ellers *uavklart*.
- `NOT_FOUND` er en bekreftet feil i modulen, men F5 skal behandle den som «finnes ikke lenger», ikke som mislykket sletting.
- [FORELØPIG]: slettefeilen, «Aktiviteten finnes ikke lenger i planen.», plassering av «Lukk».

## Rekkefølge uten å vente på 2.1–2.3

1. Avtale `åpneAktivitet` (4.12).
2. Spesifikasjon for 2.4 (CHECKPOINT 1 hos Lars), deretter F3 mot avtalen.
3. Serverdelene av 2.5 og 2.6 med tester, hver på sin story-branch. De merges ikke før storyen er ferdig (planens regel om uferdige delleveranser).
4. Uttrekket fra `NyAktivitetModal` først når PR-en for 1.6 er reviewet, så reviewen ikke må gjøres om.

Alt dette krever godkjent spesifikasjon for den aktuelle storyen og bygger på umergede brancher.

## Tillegg 2026-12-03: Lars' rekkefølge

Lars foretrekker nå Story 1.4 før 2.1, siden begge berører årshjulet og `App.tsx`. Det erstatter anbefalingen om 2.1 først under «Forslag til kontrollpunktet». Til orientering: verken `epics.md` eller sprintplanen oppfører 1.4 som avhengighet for 2.1; `epics.md` sier uttrykkelig at 1.4 ikke trengs. Eierskapet til begge er fortsatt ikke avklart.

Senere samme dag besluttet Lars: «Story 2.1 prioriteres før 1.4 dersom begge er tilgjengelige.» Det erstatter rekkefølgen i avsnittet over.
