/**
 * AnalysisProvider for normal mode until Epic 4 adds the Anthropic adapter
 * (Story 3.3a, AD-9, AD-10): every analysis fails with MODEL_NOT_CONFIGURED.
 * It makes no network calls, reads no key and never switches to demo mode.
 */
import { type AnalysisProvider, ModelNotConfiguredError } from '../core/ports';

export function createModelNotConfiguredProvider(): AnalysisProvider {
  return {
    async analyser(): Promise<unknown> {
      throw new ModelNotConfiguredError();
    },
  };
}
