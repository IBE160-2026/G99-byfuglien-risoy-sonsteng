/** POST /api/review/commit (AD-17, FR-26). */
import express from 'express';
import { z } from 'zod';
import { AktivitetInput, CommitRequest, type Aktivitet, type CommitFeilDetaljer, type CommitResponse } from '../../shared/api';
import { FullforingsFeil, fullforGjennomgang } from '../core/fullforing';
import type { PlanStore } from '../core/plan-store';
import { ApiError } from './api-error';
import { erObjekt, strukturdetaljer } from './validering';

/** CommitRequest without the element rules, so every element can be checked by itself. */
const Konvolutt = CommitRequest.extend({ aktiviteter: z.array(z.unknown()) });

type Feilliste = CommitFeilDetaljer['aktiviteter'];

// The messages only describe this attempt; they say nothing about the rest of the plan.
function feilForm(): ApiError {
  return new ApiError(
    400,
    'VALIDATION_FAILED',
    // [FORELØPIG] wording.
    'Forespørselen hadde feil form. Ingen aktiviteter ble lagret i dette forsøket. Prøv igjen.',
    { aktiviteter: [] } satisfies CommitFeilDetaljer,
  );
}

function feilIAktiviteter(feil: Feilliste, antall: number): ApiError {
  return new ApiError(
    400,
    'VALIDATION_FAILED',
    // [FORELØPIG] wording.
    `Ingen aktiviteter ble lagret i dette forsøket. Aktiviteter med felt som må rettes: ${feil.length} av ${antall}. Rett feltene og prøv igjen.`,
    { aktiviteter: feil } satisfies CommitFeilDetaljer,
  );
}

/** Checks the structure of the body and of every element; value rules are the core's. */
function lesAktiviteter(body: unknown): AktivitetInput[] {
  const konvolutt = Konvolutt.safeParse(body);
  if (!konvolutt.success) throw feilForm();

  const inputs: AktivitetInput[] = [];
  const feil: Feilliste = [];
  konvolutt.data.aktiviteter.forEach((element, indeks) => {
    if (!erObjekt(element)) {
      feil.push({ indeks, felt: {} });
      return;
    }
    const input = AktivitetInput.safeParse(element);
    if (input.success) inputs.push(input.data);
    else feil.push({ indeks, ...strukturdetaljer(element, input.error) });
  });
  if (feil.length > 0) throw feilIAktiviteter(feil, konvolutt.data.aktiviteter.length);
  return inputs;
}

export function createReviewRouter(store: PlanStore): express.Router {
  const router = express.Router();

  router.post('/commit', async (req, res) => {
    const inputs = lesAktiviteter(req.body);
    let nye: Aktivitet[];
    try {
      nye = await fullforGjennomgang(store, inputs);
    } catch (err) {
      // Only the core's validation error is translated: it is thrown before
      // anything is stored. Every other error goes to the global error handler,
      // so a failure after saving is never reported as «nothing was stored».
      if (!(err instanceof FullforingsFeil)) throw err;
      const feil = err.feil.map(({ indeks, feltstatus }) => ({ indeks, felt: { ...feltstatus } }));
      throw feilIAktiviteter(feil, inputs.length);
    }
    const svar: CommitResponse = { aktiviteter: nye };
    res.json(svar);
  });

  return router;
}
