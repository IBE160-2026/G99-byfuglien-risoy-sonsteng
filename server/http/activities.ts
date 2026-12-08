/** GET and POST /api/activities, and PUT and DELETE /api/activities/:id (AD-17, AR-21). */
import express from 'express';
import { AktivitetInput, type AktiviteterSvar, type FeltfeilDetaljer } from '../../shared/api';
import { hentAktiviteter, oppdaterAktivitet, opprettAktivitet, slettAktivitet } from '../core/aktiviteter';
import type { PlanStore } from '../core/plan-store';
import { ApiError } from './api-error';
import { erObjekt, strukturdetaljer, valideringsfeil } from './validering';

/** The body as AktivitetInput, or VALIDATION_FAILED with field details. */
function lesInput(body: unknown): AktivitetInput {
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
  return input.data;
}

export function createActivitiesRouter(store: PlanStore): express.Router {
  const router = express.Router();

  router.get('/', async (_req, res) => {
    const svar: AktiviteterSvar = { aktiviteter: await hentAktiviteter(store) };
    res.json(svar);
  });

  router.post('/', async (req, res) => {
    const aktivitet = await opprettAktivitet(store, lesInput(req.body));
    res.status(201).json(aktivitet);
  });

  router.put('/:id', async (req, res) => {
    res.json(await oppdaterAktivitet(store, req.params.id, lesInput(req.body)));
  });

  router.delete('/:id', async (req, res) => {
    await slettAktivitet(store, req.params.id);
    res.status(204).end();
  });

  return router;
}
