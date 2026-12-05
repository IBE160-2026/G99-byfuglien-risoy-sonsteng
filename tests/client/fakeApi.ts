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

let avslutt = () => {};

/** Replaces fetch; every call the test has not prepared rejects. */
export function stubFetch(): FetchMock {
  const fetchMock: FetchMock = vi.fn((_url: string, _init?: RequestInit) =>
    Promise.reject<Response>(new Error('Uventet kall til fetch')),
  );
  const slutt = new Promise<never>((_resolve, reject) => {
    avslutt = () => reject(new Error('Testen er ferdig'));
  });
  slutt.catch(() => undefined);
  vi.stubGlobal('fetch', (url: string, init?: RequestInit) => Promise.race([fetchMock(url, init), slutt]));
  return fetchMock;
}

/**
 * Rejects every call still waiting for an answer, and every later one until the
 * next stubFetch(). Without this a write the test never answered reaches its
 * deadline during a later test, and the fetch that follows is counted there.
 * Needs real timers.
 */
export async function avbrytUbesvarteKall(): Promise<void> {
  avslutt();
  await new Promise((ferdig) => setTimeout(ferdig, 0));
}

export function kallMed(fetchMock: FetchMock, metode: 'GET' | 'POST' | 'PUT' | 'DELETE') {
  return fetchMock.mock.calls.filter(([, init]) => (init?.method ?? 'GET') === metode);
}
