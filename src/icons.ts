// Status shapes follow the Playwright HTML reporter: check, cross, warning triangle, skip glyph.
// Each icon pairs with a text label, so color is never the only signal.
const svg = (shapes: string): string =>
  `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`;

export const ICONS: Record<'executed' | 'passed' | 'failed' | 'flaky' | 'skipped', string> = {
  executed: svg('<path d="M2.5 8h2.5l1.5-4 3 8 1.5-4h2.5"/>'),
  passed: svg('<path d="M3.5 8.5l3 3 6-7"/>'),
  failed: svg('<path d="M4 4l8 8M12 4l-8 8"/>'),
  flaky: svg('<path d="M8 2.5l6 10.5H2z"/><path d="M8 7v2.5M8 11.3v.1"/>'),
  skipped: svg('<circle cx="8" cy="8" r="5.5"/><path d="M4.3 11.7l7.4-7.4"/>'),
};

export const LOGO =
  '<svg class="logo" viewBox="0 0 44 44" width="44" height="44" fill="none" aria-hidden="true"><rect width="44" height="44" rx="20" fill="var(--ground)"/><path d="M6 22h32" stroke="var(--line-strong)" stroke-width="1" stroke-dasharray="2 3"/><path d="M6 22h6l2 2 2-5 2 3l2.5 6 3.5-18 4.5 20 8.5-15" stroke="var(--color-brand-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="15" r="2" fill="var(--color-brand-primary)"/></svg>';

const APP_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><path d="M29.54 13.61A13.75 13.75 0 1 1 15.04 2.28" stroke="#0DB5A3" stroke-width="3.5"/><path d="M16.96 2.28A13.75 13.75 0 0 1 29.08 11.75" stroke="#FF4662" stroke-width="3.5"/><path d="M8 16.5H11.5L14.2 11L18.2 21.5L20.6 16.5H24" stroke="#0DB5A3" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// Embedded, because each page is one self-contained file.
export const FAVICON = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${Buffer.from(APP_ICON).toString('base64')}">`;
