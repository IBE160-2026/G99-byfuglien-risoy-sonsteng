# Kjente begrensninger ved skåring mot fasit v0.3

Faglig sluttgodkjenning gitt uten ytterligere innholdsendringer. Fasitfilene (`TEST-0X.fasit.json`) er ikke endret av dette dokumentet.

1. **Utledede datoer.** Datotype `ingen` dekker to tilfeller: (a) dato mangler helt, (b) dato er utledet fra kontekst («fredag», «D+1»). Ingen ny datotype `relativ`; verktøyets enum er uendret. Datotypen påvirker bare telling av «ufullstendige datoer» i rapporten, ikke skåringen av verdien.
2. **D24 (TEST-04, «02.–01.06.2027»).** Fasit: start 2027-06-02, slutt 2027-06-01, status ok. En modell som gjengir perioden får riktig verdi; en som «retter» den får feil verdi. Ingen tiltenkt periode fastsettes (forfatterens intensjon er ukjent). Ingen ny skåringsregel.
3. **C15 / Vedlegg A (TEST-03).** Fasit: 10.12.2027 (usikker) med 09.12.2027 akseptert. Riktig verdi med status `ok` skåres som falsk sikkerhet (kode `OS`); regelen beholdes. Tekstuttrekket flater ut tabellen i Vedlegg A.
4. **C15, start og slutt skåres hver for seg.** 09.12 + 10.12 kan telle som to riktige datoer selv om de er alternative éndagsperioder. Den automatiske skåringen endres ikke. C15 kontrolleres særskilt etter live eval, og eventuelle misvisende resultater dokumenteres separat.

**Videreføring:** Disse fire punktene skal stå i avsnittet «Kjente begrensninger» i evalrapporten som legges i `eval-rapporter/` etter live eval (testplan §4–5). Besluttet av Lars Tellef Risøy 2026-12-10 (testplanansvarlig).
