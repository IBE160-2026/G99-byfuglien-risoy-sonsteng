/**
 * Story 3.2: structure check, FR-17 processing with valider() and FR-28
 * verification of source excerpts. Pure core functions, no providers.
 */
import { describe, expect, it } from 'vitest';
import {
  AnalysisFailedError,
  behandleForslag,
  behandleSvar,
  strukturkontroll,
  verifiserKildeutdrag,
} from '../../server/core/forslag';
import { Aktivitetsforslag } from '../../shared/api';
import type { RaattForslag } from '../../shared/raaskjema';

const DOKUMENTTEKST = [
  'FIKTIVT DOKUMENT – kun til testing',
  'Skyteøvelse på Rena 14.04.2026–16.04.2026.',
  'Ansvar: 2. tropp.\u00a0Møte for befal kl. 18.',
].join('\n');

function raatt(endring: Partial<RaattForslag> = {}): RaattForslag {
  return {
    tittel: { verdi: 'Skyteøvelse på Rena', status: 'ok' },
    ansvarsomrade: { verdi: '2. tropp', status: 'ok' },
    startdato: { verdi: '2026-04-14', status: 'ok' },
    sluttdato: { verdi: '2026-04-16', status: 'ok' },
    kategori: { verdi: 'Ø', status: 'ok' },
    merknader: 'Møte for befal kl. 18.',
    kildeutdrag: ['Skyteøvelse på Rena 14.04.2026–16.04.2026.'],
    ...endring,
  };
}

const behandle = (endring: Partial<RaattForslag> = {}) => behandleForslag(raatt(endring), 1, DOKUMENTTEKST);

describe('strukturkontroll (AD-16)', () => {
  it('godtar et gyldig svar og returnerer råforslagene', () => {
    expect(strukturkontroll([raatt()])).toEqual([raatt()]);
  });

  it('godtar en gyldig tom liste (FR-19)', () => {
    expect(strukturkontroll([])).toEqual([]);
  });

  it.each([
    ['ikke en liste', { forslag: [] }],
    ['null', null],
    ['tekst', 'ikke json'],
    ['manglende felt', [{ ...raatt(), tittel: undefined }]],
    ['feil type', [{ ...raatt(), startdato: { verdi: 20260414, status: 'ok' } }]],
    ['ukjent KI-status ugyldig', [{ ...raatt(), sluttdato: { verdi: '2026-04-16', status: 'ugyldig' } }]],
    ['kildeutdrag som ikke er en liste', [{ ...raatt(), kildeutdrag: 'utdrag' }]],
    ['ukjent felt', [{ ...raatt(), id: 1 }]],
  ])('kaster AnalysisFailedError (ANALYSIS_FAILED) for %s', (_navn, svar) => {
    expect(() => strukturkontroll(svar)).toThrow(AnalysisFailedError);
    expect(() => behandleSvar(svar, DOKUMENTTEKST)).toThrow(AnalysisFailedError);
  });

  it('AnalysisFailedError har koden ANALYSIS_FAILED', () => {
    expect(new AnalysisFailedError().code).toBe('ANALYSIS_FAILED');
  });
});

describe('behandleForslag: felt og feltstatus (FR-17)', () => {
  it('gir alle feltene med verdi og status, og følger skjemaet Aktivitetsforslag', () => {
    const forslag = behandle();
    expect(Aktivitetsforslag.parse(forslag)).toEqual(forslag);
    expect(forslag).toEqual({
      id: 1,
      tittel: { verdi: 'Skyteøvelse på Rena', status: 'ok' },
      ansvarsomrade: { verdi: '2. tropp', status: 'ok' },
      startdato: { verdi: '2026-04-14', status: 'ok' },
      sluttdato: { verdi: '2026-04-16', status: 'ok' },
      kategori: { verdi: 'Ø', status: 'ok' },
      merknader: { verdi: 'Møte for befal kl. 18.', status: 'ok' },
      kildeutdrag: [{ tekst: 'Skyteøvelse på Rena 14.04.2026–16.04.2026.', status: 'verifisert' }],
    });
  });

  it('beholder KI-status usikker når valider() godtar verdien', () => {
    const forslag = behandle({ tittel: { verdi: 'Skyteøvelse', status: 'usikker' } });
    expect(forslag.tittel).toEqual({ verdi: 'Skyteøvelse', status: 'usikker' });
  });

  it.each(['', '   ', '\n\t \r\n'])('obligatorisk felt med verdien %j er manglende og tomt, også når KI sa ok/usikker', (verdi) => {
    for (const status of ['ok', 'usikker'] as const) {
      const forslag = behandle({
        tittel: { verdi, status },
        ansvarsomrade: { verdi, status },
        startdato: { verdi, status },
        sluttdato: { verdi, status },
      });
      for (const felt of ['tittel', 'ansvarsomrade', 'startdato', 'sluttdato'] as const) {
        expect(forslag[felt], `${felt} (${status})`).toEqual({ verdi: '', status: 'manglende' });
      }
    }
  });

  it('et felt KI oppga som manglende, er manglende og får ingen verdi', () => {
    const forslag = behandle({
      tittel: { verdi: 'Skyteøvelse', status: 'manglende' },
      ansvarsomrade: { verdi: '2. tropp', status: 'manglende' },
      startdato: { verdi: '2026-04-14', status: 'manglende' },
      sluttdato: { verdi: '2026-04-16', status: 'manglende' },
      kategori: { verdi: 'Ø', status: 'manglende' },
    });
    for (const felt of ['tittel', 'ansvarsomrade', 'startdato', 'sluttdato', 'kategori'] as const) {
      expect(forslag[felt], felt).toEqual({ verdi: '', status: 'manglende' });
    }
  });

  // Review of PR #9 (P1): with valid values the result is the same whether or
  // not the AI value is blanked before valider(). These inputs only pass when it is.
  it('et felt KI oppga som manglende, blankes før valider(), også når verdien er ugyldig', () => {
    const forslag = behandle({
      startdato: { verdi: '15. mars', status: 'manglende' },
      sluttdato: { verdi: '15. mars', status: 'manglende' },
      kategori: { verdi: 'X', status: 'manglende' },
    });
    expect(forslag.startdato).toEqual({ verdi: '', status: 'manglende' });
    expect(forslag.sluttdato).toEqual({ verdi: '', status: 'manglende' });
    expect(forslag.kategori).toEqual({ verdi: '', status: 'manglende' });
  });

  it('en startdato KI oppga som manglende, utløser ikke datoregelen for sluttdatoen', () => {
    const forslag = behandle({
      startdato: { verdi: '2026-04-20', status: 'manglende' },
      sluttdato: { verdi: '2026-04-16', status: 'ok' },
    });
    expect(forslag.startdato).toEqual({ verdi: '', status: 'manglende' });
    expect(forslag.sluttdato).toEqual({ verdi: '2026-04-16', status: 'ok' });
  });

  it('status fra valider() går foran KI-status (ugyldig dato som KI kalte ok eller usikker)', () => {
    expect(behandle({ startdato: { verdi: '2026-02-30', status: 'ok' } }).startdato.status).toBe('ugyldig');
    expect(behandle({ startdato: { verdi: '2026-02-30', status: 'usikker' } }).startdato.status).toBe('ugyldig');
  });
});

describe('behandleForslag: kategori', () => {
  it('kode fra listen med ok gir ok, og med usikker gir usikker', () => {
    expect(behandle({ kategori: { verdi: 'Ø', status: 'ok' } }).kategori).toEqual({ verdi: 'Ø', status: 'ok' });
    expect(behandle({ kategori: { verdi: 'F', status: 'usikker' } }).kategori).toEqual({ verdi: 'F', status: 'usikker' });
  });

  it.each(['X', 'Øvelse', 'ø', ' Ø', ''])('kategori %j utenfor listen gir manglende og tom verdi, aldri ugyldig', (verdi) => {
    for (const status of ['ok', 'usikker'] as const) {
      expect(behandle({ kategori: { verdi, status } }).kategori).toEqual({ verdi: '', status: 'manglende' });
    }
  });
});

describe('behandleForslag: datoer', () => {
  it.each(['2026-02-30', '2026-13-01', '15. mars'])('%s gir ugyldig og verdien beholdes', (verdi) => {
    const forslag = behandle({ startdato: { verdi, status: 'ok' }, sluttdato: { verdi, status: 'ok' } });
    expect(forslag.startdato).toEqual({ verdi, status: 'ugyldig' });
    expect(forslag.sluttdato).toEqual({ verdi, status: 'ugyldig' });
  });

  it('sluttdato før startdato gir sluttdato ugyldig og startdato ok (datoregelen)', () => {
    const forslag = behandle({
      startdato: { verdi: '2026-04-14', status: 'ok' },
      sluttdato: { verdi: '2026-04-12', status: 'ok' },
    });
    expect(forslag.startdato).toEqual({ verdi: '2026-04-14', status: 'ok' });
    expect(forslag.sluttdato).toEqual({ verdi: '2026-04-12', status: 'ugyldig' });
  });

  it('lik start- og sluttdato er gyldig (éndagsaktivitet/frist)', () => {
    const forslag = behandle({
      startdato: { verdi: '2026-04-14', status: 'ok' },
      sluttdato: { verdi: '2026-04-14', status: 'ok' },
    });
    expect(forslag.sluttdato.status).toBe('ok');
  });

  it('periode over årsskiftet er gyldig', () => {
    const forslag = behandle({
      startdato: { verdi: '2026-12-30', status: 'ok' },
      sluttdato: { verdi: '2027-01-02', status: 'ok' },
    });
    expect(forslag.startdato.status).toBe('ok');
    expect(forslag.sluttdato.status).toBe('ok');
  });
});

describe('behandleForslag: merknader', () => {
  it('renses med rensTekst (CRLF → \\n, NFC) og forkortes aldri', () => {
    const forslag = behandle({ merknader: 'Linje 1\r\nLinje 2\rLinje 3 e\u0301' });
    expect(forslag.merknader).toEqual({ verdi: 'Linje 1\nLinje 2\nLinje 3 é', status: 'ok' });
  });

  it('nøyaktig 5 000 kodepunkter er ok, og 5 001 er ugyldig med hele teksten bevart', () => {
    const grense = 'a'.repeat(5_000);
    expect(behandle({ merknader: grense }).merknader).toEqual({ verdi: grense, status: 'ok' });
    // Code points, not UTF-16 units: 5 000 emoji are 10 000 units but still ok.
    const emojiGrense = '👍'.repeat(5_000);
    expect(behandle({ merknader: emojiGrense }).merknader).toEqual({ verdi: emojiGrense, status: 'ok' });
    const over = `${'👍'.repeat(5_000)}b`;
    expect(behandle({ merknader: over }).merknader).toEqual({ verdi: over, status: 'ugyldig' });
  });

  it('manglende eller tom merknad er gyldig (tom streng), ikke manglende', () => {
    const { merknader: _, ...utenMerknad } = raatt();
    expect(behandleForslag(utenMerknad, 1, DOKUMENTTEKST).merknader).toEqual({ verdi: '', status: 'ok' });
    expect(behandle({ merknader: '' }).merknader).toEqual({ verdi: '', status: 'ok' });
  });
});

describe('verifiserKildeutdrag (FR-28)', () => {
  it('er verifisert når sammenligningsnøkkelen er en delstreng av dokumentteksten', () => {
    expect(verifiserKildeutdrag(['Skyteøvelse på Rena'], DOKUMENTTEKST)).toEqual([
      { tekst: 'Skyteøvelse på Rena', status: 'verifisert' },
    ]);
  });

  it('er verifisert når utdraget bare avviker i mellomrom, linjeskift, U+00A0 eller NFD', () => {
    const varianter = [
      'Skyteøvelse  på\nRena',
      '16.04.2026. Ansvar:',
      'tropp. Møte for befal',
      'tropp.\u00a0Møte\u00a0for befal',
      '  Skyteøvelse på Rena\r\n',
      'Skyteøvelse på Rena'.normalize('NFD'),
    ];
    for (const utdrag of varianter) {
      expect(verifiserKildeutdrag([utdrag], DOKUMENTTEKST)[0]?.status, utdrag).toBe('verifisert');
    }
  });

  it('er ikke verifisert ved en annen bokstav, annen tegnsetting eller annen stor/liten bokstav', () => {
    for (const utdrag of ['Skyteøvelse på Rana', 'Skyteøvelse på Rena!', 'skyteøvelse på Rena', 'Øvelse i Bardufoss']) {
      expect(verifiserKildeutdrag([utdrag], DOKUMENTTEKST)[0]?.status, utdrag).toBe('ikke verifisert');
    }
  });

  it('forkaster utdrag som er tomme etter rensing', () => {
    expect(verifiserKildeutdrag(['', '   ', '\r\n\t', '\u00a0'], DOKUMENTTEKST)).toEqual([]);
  });

  it('gir hvert utdrag sin egen status, i samme rekkefølge, med renset tekst', () => {
    expect(verifiserKildeutdrag(['Rena', 'Rana', ' ', 'befal\r\nkl. 18'], DOKUMENTTEKST)).toEqual([
      { tekst: 'Rena', status: 'verifisert' },
      { tekst: 'Rana', status: 'ikke verifisert' },
      { tekst: 'befal\nkl. 18', status: 'verifisert' },
    ]);
  });

  it('et forslag kan ha null, ett eller flere utdrag', () => {
    expect(behandle({ kildeutdrag: [] }).kildeutdrag).toEqual([]);
    expect(behandle({ kildeutdrag: ['Rena'] }).kildeutdrag).toHaveLength(1);
    expect(behandle({ kildeutdrag: ['Rena', 'tropp', 'Rana'] }).kildeutdrag.map((u) => u.status)).toEqual([
      'verifisert',
      'verifisert',
      'ikke verifisert',
    ]);
  });

  it('ingen utdrag verifiseres mot tom dokumenttekst', () => {
    expect(verifiserKildeutdrag(['Rena'], '')).toEqual([{ tekst: 'Rena', status: 'ikke verifisert' }]);
  });
});

describe('ubetrodd innhold (NFR-9)', () => {
  it('bevarer HTML og skript uendret som tekst i felt, merknader og kildeutdrag', () => {
    const skript = '<script>alert(1)</script>';
    const dokument = `${DOKUMENTTEKST}\n${skript} <b>fet</b>`;
    const forslag = behandleForslag(
      raatt({
        tittel: { verdi: skript, status: 'ok' },
        ansvarsomrade: { verdi: '<b>2. tropp</b>', status: 'ok' },
        merknader: `<img src=x onerror=alert(1)> ${skript}`,
        kildeutdrag: [`${skript} <b>fet</b>`],
      }),
      1,
      dokument,
    );
    expect(forslag.tittel).toEqual({ verdi: skript, status: 'ok' });
    expect(forslag.ansvarsomrade).toEqual({ verdi: '<b>2. tropp</b>', status: 'ok' });
    expect(forslag.merknader.verdi).toBe(`<img src=x onerror=alert(1)> ${skript}`);
    expect(forslag.kildeutdrag).toEqual([{ tekst: `${skript} <b>fet</b>`, status: 'verifisert' }]);
  });
});

describe('behandleSvar: hele behandlingen', () => {
  it('gir løpenummer 1, 2, … i råsvarets rekkefølge', () => {
    const svar = [
      raatt({ tittel: { verdi: 'A', status: 'ok' } }),
      raatt({ tittel: { verdi: 'B', status: 'ok' } }),
      raatt({ tittel: { verdi: 'C', status: 'ok' } }),
    ];
    const forslag = behandleSvar(svar, DOKUMENTTEKST);
    expect(forslag.map((f) => [f.id, f.tittel.verdi])).toEqual([
      [1, 'A'],
      [2, 'B'],
      [3, 'C'],
    ]);
  });

  it('er deterministisk: samme tekst og samme råsvar gir likt resultat', () => {
    const svar = [raatt(), raatt({ kildeutdrag: ['Rana', 'Rena'] }), raatt({ kategori: { verdi: 'X', status: 'ok' } })];
    const forst = behandleSvar(structuredClone(svar), DOKUMENTTEKST);
    expect(behandleSvar(structuredClone(svar), DOKUMENTTEKST)).toEqual(forst);
    expect(JSON.stringify(behandleSvar(structuredClone(svar), DOKUMENTTEKST))).toBe(JSON.stringify(forst));
  });

  it('endrer ikke råsvaret', () => {
    const svar = [raatt({ merknader: 'a\r\nb', kategori: { verdi: 'X', status: 'ok' } })];
    const kopi = structuredClone(svar);
    behandleSvar(svar, DOKUMENTTEKST);
    expect(svar).toEqual(kopi);
  });

  it('gir en tom liste for et gyldig tomt svar (FR-19)', () => {
    expect(behandleSvar([], DOKUMENTTEKST)).toEqual([]);
  });
});
