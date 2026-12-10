import { describe, expect, it } from 'vitest';
import { analyser, lesEvents, rammer, type SporHendelse } from '../../scripts/nfr6/analyser-spor';

// Syntetisk, forenklet spor med samme form som et Chromium-spor (µs). Ingen ekte data.
const ev = (name: string, ph: string, ts: number, extra: Partial<SporHendelse> = {}): SporHendelse => ({ name, ph, ts, ...extra });
const dispatch = (type: string, ts: number) => ev('EventDispatch', 'X', ts, { args: { data: { type } } });
const ramme = (id: string, b: number, e: number, state: string): SporHendelse[] => [
  ev('PipelineReporter', 'b', b, { id2: { local: id }, args: { frame_reporter: { state } } }),
  ev('PipelineReporter', 'e', e, { id2: { local: id }, args: {} }),
];

describe('NFR-6 sporanalyse', () => {
  const grunn = [
    dispatch('pointermove', 900_000),
    dispatch('pointerdown', 1_000_000),
    dispatch('click', 1_010_000),
    ev('PrePaint', 'X', 1_060_000),
    ...ramme('0x1', 1_050_000, 1_070_000, 'STATE_DROPPED'), // inneholder oppdateringen, men ble droppet
    ...ramme('0x2', 1_070_000, 1_090_000, 'STATE_PRESENTED_ALL'),
  ];

  it('måler fra click (som utløser oppdateringen) til slutten av første presenterte ramme etter siste oppdatering', () => {
    const r = analyser(grunn);
    expect(r).toMatchObject({ ok: true, ms: 80, inndataType: 'click' });
  });

  it('holdetiden mellom pointerdown og click regnes ikke med, og uten click innen 1 s brukes pointerdown', () => {
    const manuell = [dispatch('pointerdown', 1_000_000), dispatch('click', 1_084_000), ev('PrePaint', 'X', 1_090_000), ...ramme('0x1', 1_130_000, 1_165_000, 'STATE_PRESENTED_ALL')];
    expect(analyser(manuell)).toMatchObject({ ok: true, ms: 81, inndataType: 'click' });
    const utenClick = [dispatch('pointerdown', 1_000_000), ev('PrePaint', 'X', 1_090_000), ...ramme('0x1', 1_130_000, 1_165_000, 'STATE_PRESENTED_ALL')];
    expect(analyser(utenClick)).toMatchObject({ ok: true, ms: 165, inndataType: 'pointerdown' });
    const forSent = [dispatch('pointerdown', 1_000_000), dispatch('click', 2_500_000), ev('PrePaint', 'X', 2_510_000), ...ramme('0x1', 2_520_000, 2_540_000, 'STATE_PRESENTED_ALL')];
    expect(analyser(forSent)).toMatchObject({ ok: true, inndataType: 'pointerdown' });
  });

  it('starter ved klikkets tidsstempel (Event Timing) når det finnes, slik at klikkets input delay regnes med, men ikke holdetiden', () => {
    const med = [dispatch('pointerdown', 1_000_000), ev('EventTiming', 'b', 1_080_000, { args: { data: { type: 'click', duration: 90 } } }), dispatch('click', 1_090_000), ev('PrePaint', 'X', 1_100_000), ...ramme('0x1', 1_130_000, 1_170_000, 'STATE_PRESENTED_ALL')];
    expect(analyser(med)).toMatchObject({ ok: true, ms: 90, inndataType: 'click' }); // 1 170 000 − 1 080 000, ikke 80
    const fjern = [dispatch('pointerdown', 1_000_000), ev('EventTiming', 'b', 500_000, { args: { data: { type: 'click', duration: 90 } } }), dispatch('click', 1_090_000), ev('PrePaint', 'X', 1_100_000), ...ramme('0x1', 1_130_000, 1_170_000, 'STATE_PRESENTED_ALL')];
    expect(analyser(fjern)).toMatchObject({ ms: 80 }); // en Event Timing langt før klikket brukes ikke
  });

  it('tastetrykk uten click måles fra keydown', () => {
    const tast = [dispatch('keydown', 1_000_000), ev('PrePaint', 'X', 1_020_000), ...ramme('0x1', 1_030_000, 1_050_000, 'STATE_PRESENTED_ALL')];
    expect(analyser(tast)).toMatchObject({ ok: true, ms: 50, inndataType: 'keydown' });
  });

  it('bruker siste «nfr6-endring»-merke når det finnes', () => {
    const r = analyser([
      ...grunn,
      ev('nfr6-endring', 'I', 1_095_000),
      ...ramme('0x3', 1_090_000, 1_120_000, 'STATE_PRESENTED_ALL'),
    ]);
    expect(r).toMatchObject({ ok: true, ms: 110 });
  });

  it('starter ved nfr6-start-merket og ignorerer tidligere inndata', () => {
    const r = analyser([dispatch('pointerdown', 10), ev('nfr6-start', 'I', 500_000), ...grunn.map((e) => ({ ...e, ts: e.ts + 500_000 }))]);
    expect(r).toMatchObject({ ok: true, ms: 80 });
  });

  it('rapporterer EventTiming som kontrollmål', () => {
    const r = analyser([...grunn, ev('EventTiming', 'b', 1_000_000, { args: { data: { type: 'pointerdown', duration: 88 } } })]);
    expect(r).toMatchObject({ ok: true, hendelseTimingMs: 88 });
  });

  it('kontrollmålet er den lengste Event Timing i interaksjonen (click, ikke bare pointerdown)', () => {
    const et = (type: string, duration: number) => ev('EventTiming', 'b', 1_000_500, { args: { data: { type, duration } } });
    const r = analyser([...grunn, et('pointerdown', 12), et('pointerup', 64), et('click', 64), et('pointermove', 900)]);
    expect(r).toMatchObject({ ok: true, hendelseTimingMs: 64 });
  });

  it('gir tydelig feil uten inndata, uten oppdatering eller uten presentert ramme', () => {
    expect(analyser([ev('PrePaint', 'X', 5)])).toMatchObject({ ok: false });
    expect(analyser([dispatch('click', 10)])).toMatchObject({ ok: false });
    expect(analyser([dispatch('click', 10), ev('PrePaint', 'X', 20), ...ramme('0x1', 15, 30, 'STATE_DROPPED')])).toMatchObject({ ok: false });
  });

  it('parer b/e per id også når id-ene gjenbrukes', () => {
    const r = rammer([...ramme('0x3', 0, 10, 'STATE_DROPPED'), ...ramme('0x3', 20, 40, 'STATE_PRESENTED_ALL')]);
    expect(r).toEqual([
      { start: 0, slutt: 10, tilstand: 'STATE_DROPPED' },
      { start: 20, slutt: 40, tilstand: 'STATE_PRESENTED_ALL' },
    ]);
  });

  it('leser både liste og { traceEvents }', () => {
    expect(lesEvents([{ ts: 1, name: 'a', ph: 'I' }])).toHaveLength(1);
    expect(lesEvents(JSON.stringify({ traceEvents: [{ ts: 1, name: 'a', ph: 'I' }, { name: 'uten-ts' }] }))).toHaveLength(1);
    expect(() => lesEvents({ x: 1 })).toThrow();
  });
});

