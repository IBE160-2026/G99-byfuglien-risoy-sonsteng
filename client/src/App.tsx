import { PRODUKTNAVN } from '../../shared/produkt';
import { DemoMerke, useDemoModus } from './DemoMerke';
import './App.css';

/**
 * App shell: top bar, then main content (DESIGN.md › Layout & Spacing).
 * Later stories add the calendar year picker and actions to the top bar, the
 * review indicator / message strip between them, and the views F1–F8 in main.
 * DOM order gives the tab order top bar → main content (UX-DR39).
 */
export function App() {
  // Shown only when the server reports demoMode: true (AD-10).
  const demoModus = useDemoModus();
  return (
    <div className="app">
      <header className="app-header">
        <span className="app-header__product">{PRODUKTNAVN}</span>
        {demoModus && <DemoMerke />}
      </header>
      <main className="app-main">
        <section className="panel">
          <h1 className="page-title">Årshjulet</h1>
          <p>Appen er under oppbygging. Årshjulet og aktivitetene kommer i de neste storyene.</p>
        </section>
      </main>
    </div>
  );
}
