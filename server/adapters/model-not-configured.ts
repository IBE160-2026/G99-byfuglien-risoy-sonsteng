/**
 * AnalysisProvider for normal mode without ANTHROPIC_MODEL (AD-9, AD-10,
 * FR-20): every analysis fails with MODEL_NOT_CONFIGURED. It makes no network
 * calls, reads no key and never switches to demo mode.
 */
import { type AnalysisProvider, ModelNotConfiguredError } from '../core/ports';

export function createModelNotConfiguredProvider(): AnalysisProvider {
  return {
    async analyser(): Promise<unknown> {
      throw new ModelNotConfiguredError();
    },
  };
}
