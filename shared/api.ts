import { z } from 'zod';
import { FEILKODER } from './feilkoder';

/** Response from GET /api/status (AD-10). */
export const StatusSvar = z.strictObject({
  demoMode: z.boolean(),
});
export type StatusSvar = z.infer<typeof StatusSvar>;

/** Every error response from the API has this shape (AD-17). */
export const FeilSvar = z.strictObject({
  code: z.enum(FEILKODER),
  message: z.string().min(1),
  details: z.unknown().optional(),
});
export type FeilSvar = z.infer<typeof FeilSvar>;
