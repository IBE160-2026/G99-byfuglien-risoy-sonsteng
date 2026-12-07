/** GET and POST /api/activities (AD-17, AR-21). */
import express from 'express';
import { AktivitetInput, type AktiviteterSvar, type FeltfeilDetaljer } from '../../shared/api';
import { hentAktiviteter, opprettAktivitet } from '../core/aktiviteter';
import type { PlanStore } from '../core/plan-store';
import { ApiError } from './api-error';
import { erObjekt, strukturdetaljer, valideringsfeil } from './validering';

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
