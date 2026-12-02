/** Fake /api responses for the client tests (AD-14, AD-18): no server, no network. */
import { vi, type Mock } from 'vitest';
import type { Aktivitet, AktivitetInput } from '../../shared/api';

export const innsendt: AktivitetInput = {
  tittel: 'Skyteøvelse',
  ansvarsomrade: '2. lag',
  startdato: '2026-03-24',
  sluttdato: '2026-03-25',
  kategori: 'Ø',
  merknader: '',
};

export function aktivitet(nr: number, endring: Partial<AktivitetInput> = {}): Aktivitet {
  return { id: `00000000-0000-4000-8000-${String(nr).padStart(12, '0')}`, ...innsendt, ...endring };
}

export function jsonSvar(status: number, kropp: unknown): Response {
  return new Response(JSON.stringify(kropp), { status, headers: { 'Content-Type': 'application/json' } });
}

export function tekstSvar(status: number, tekst: string): Response {
  return new Response(tekst, { status });
}

/** A fetch call that never answers, but rejects like fetch does when it is aborted. */
export function utenSvar(_url: string, init?: RequestInit): Promise<Response> {
  return new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(new DOMException('Avbrutt', 'AbortError')));
  });
}

/** A response the test releases itself. */
export function utsatt() {
  let svar!: (res: Response) => void;
  let brudd!: (feil: unknown) => void;
  const lofte = new Promise<Response>((resolve, reject) => {
    svar = resolve;
    brudd = reject;
  });
  return { lofte, svar, brudd };
}

export type FetchMock = Mock<(url: string, init?: RequestInit) => Promise<Response>>;

/** Replaces fetch; every call the test has not prepared rejects. */
export function stubFetch(): FetchMock {
  const fetchMock: FetchMock = vi.fn((_url: string, _init?: RequestInit) =>
    Promise.reject<Response>(new Error('Uventet kall til fetch')),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

export function kallMed(fetchMock: FetchMock, metode: 'GET' | 'POST') {
  return fetchMock.mock.calls.filter(([, init]) => (init?.method ?? 'GET') === metode);
}
