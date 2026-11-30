import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../client/src/App';

afterEach(() => {
  cleanup();
});

describe('app shell', () => {
  it('shows the product name in the top bar', () => {
    render(<App />);
    const header = screen.getByRole('banner');
    expect(within(header).getByText('Årshjul (arbeidstittel)')).toBeTruthy();
  });

  it('has one main region after the top bar, so tab order is top bar → main content', () => {
    render(<App />);
    const header = screen.getByRole('banner');
    const main = screen.getByRole('main');
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(header.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(header.contains(main)).toBe(false);
  });

  it('runs in jsdom', () => {
    expect(navigator.userAgent).toContain('jsdom');
  });
});
