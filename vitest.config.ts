import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// AD-14 / AD-18: shared/ and server/ tests run in node, client component tests
// in jsdom. No test needs an API key, network access or the real plan file.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'node',
          environment: 'node',
          include: ['tests/shared/**/*.test.ts', 'tests/server/**/*.test.ts'],
        },
      },
      {
        plugins: [react()],
        test: {
          name: 'klient',
          environment: 'jsdom',
          include: ['tests/client/**/*.test.{ts,tsx}'],
        },
      },
    ],
  },
});
