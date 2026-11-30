/** GET and POST /api/activities (AD-17, AR-21). */
import express from 'express';
import type { z } from 'zod';
import { AktivitetInput, type AktiviteterSvar, type FeltfeilDetaljer } from '../../shared/api';
import { hentAktiviteter, opprettAktivitet } from '../core/aktiviteter';
import type { PlanStore } from '../core/plan-store';
import { ApiError } from './api-error';
import { valideringsfeil } from './validering';

function erObjekt(verdi: unknown): verdi is Record<string, unknown> {
  return typeof verdi === 'object' && verdi !== null && !Array.isArray(verdi);
}

/** Turns zod's structure errors into field details: unknown fields, missing fields, wrong types. */
function strukturdetaljer(body: Record<string, unknown>, error: z.ZodError): FeltfeilDetaljer {
  const felt: FeltfeilDetaljer['felt'] = {};
  for (const issue of error.issues) {
    if (issue.code === 'unrecognized_keys') {
      for (const key of issue.keys) {
        felt[key] = { status: 'ugyldig', arsak: 'ukjent felt som ikke kan lagres' };
      }
      continue;
    }
    const key = issue.path[0];
    if (typeof key !== 'string') continue;
    felt[key] =
      body[key] === undefined
        ? { status: 'manglende', arsak: 'feltet mangler i forespørselen' }
        : { status: 'ugyldig', arsak: 'feltet må være tekst' };
  }
  return { felt };
}

export function createActivitiesRouter(store: PlanStore): express.Router {
  const router = express.Router();

  router.get('/', async (_req, res) => {
    const svar: AktiviteterSvar = { aktiviteter: await hentAktiviteter(store) };
    res.json(svar);
  });

  router.post('/', async (req, res) => {
    const body: unknown = req.body;
    if (!erObjekt(body)) {
      throw new ApiError(
        400,
        'VALIDATION_FAILED',
        'Forespørselen må være et JSON-objekt med aktivitetens felt. Aktiviteten ble ikke lagret. Last siden på nytt og prøv igjen.',
        { felt: {} } satisfies FeltfeilDetaljer,
      );
    }
    const input = AktivitetInput.safeParse(body);
    if (!input.success) throw valideringsfeil(strukturdetaljer(body, input.error));

    const aktivitet = await opprettAktivitet(store, input.data);
    res.status(201).json(aktivitet);
  });

  return router;
}
