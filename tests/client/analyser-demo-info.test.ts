// @vitest-environment jsdom
// FR-20: når analysen feiler, skal brukeren få vite at demo-modus finnes.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { analyserDokument } from '../../client/src/analyse/analyser';
import { DEMO_SETNING } from '../../shared/feilkoder';

const svarMed = (svar: () => Promise<Response>) => vi.stubGlobal('fetch', vi.fn(svar));
const melding = async () => {
  const utfall = await analyserDokument(new File(['x'], 'TEST_FIKTIV.docx'));
  return 'melding' in utfall ? utfall.melding : '';
};

describe('FR-20: informasjon om demo-modus når analysen feiler', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['ingen kontakt med serveren', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['uleselig svar', () => Promise.resolve(new Response('<html>', { status: 502 }))],
    [
      'intern feil på serveren',
      () =>
        Promise.resolve(
          new Response(JSON.stringify({ code: 'INTERNAL_ERROR', message: 'Noe gikk galt på serveren.' }), {
            status: 500,
          }),
        ),
    ],
  ])('%s', async (_navn, svar) => {
    svarMed(svar);
    expect(await melding()).toContain(DEMO_SETNING);
  });

  it('en avvist fil får ikke setningen (analysen har ikke feilet)', async () => {
    svarMed(() =>
      Promise.resolve(new Response(JSON.stringify({ code: 'NO_TEXT', message: 'Kan ikke leses.' }), { status: 422 })),
    );
    expect(await melding()).toBe('Kan ikke leses.');
  });
});
