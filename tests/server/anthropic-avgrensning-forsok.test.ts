/**
 * Story 4.3: the default code in lagAvgrensning must change with the attempt
 * number. A real text cannot contain the code made from itself, so the hash is
 * replaced here: each distinct input gets the next code («a…», then «b…»).
 */
import { describe, expect, it, vi } from 'vitest';
import { lagAvgrensning } from '../../server/adapters/anthropic/prompt';

vi.mock('node:crypto', () => {
  const sett: string[] = [];
  return {
    createHash: () => {
      let inn = '';
      const hash = {
        update(del: string) {
          inn += del;
          return hash;
        },
        digest() {
          if (!sett.includes(inn)) sett.push(inn);
          return Buffer.alloc(32, sett.indexOf(inn));
        },
      };
      return hash;
    },
  };
});

describe('lagAvgrensning med standardkoden', () => {
  it('lager en annen kode i neste forsøk når teksten inneholder den første', () => {
    expect(lagAvgrensning('aaaaaaaaaaaa').start).toBe('<dokument-bbbbbbbbbbbb>');
  });
});
