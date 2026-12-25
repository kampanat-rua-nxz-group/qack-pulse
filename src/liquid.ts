// Liquid Glass look, added after the base styles. Remove it from STYLE to go back.
// Bars and tooltips are glass. Cards and the table are nearly solid, so the dots stay out of the text. They have no blur of their own,
// so tooltips inside them can still blur the page.
const RIM = 'inset 0 1px 1px var(--glass-rim), inset 0 -1px 1px color-mix(in srgb, var(--glass-rim) 50%, transparent), 0 0 0 0.5px var(--rim-dark)';
const FLOAT = `${RIM}, 0 2px 6px rgba(6,14,12,0.08), 0 14px 34px -10px rgba(6,14,12,0.35)`;
const CARD = `${RIM}, 0 14px 34px -18px rgba(6,14,12,0.35)`;
const ink = (percent: number): string => `color-mix(in srgb, var(--ink) ${percent}%, transparent)`;

// A quiet canvas: a fine dot grid over soft light, as in qack-maid. Shared with the passcode page.
export const BACKDROP = `
html { background: var(--ground); }
body { background: none; }
body::before {
  content: ""; position: fixed; z-index: -1; inset: 0;
  background:
    radial-gradient(circle, var(--dot) 1px, transparent 1.4px) 0 0 / 20px 20px,
    radial-gradient(60vmax 46vmax at 4% -6%, var(--blob-1), transparent 72%),
    radial-gradient(58vmax 50vmax at 98% 4%, var(--blob-2), transparent 70%),
    radial-gradient(60vmax 44vmax at 42% 108%, var(--blob-3), transparent 72%),
    var(--ground);
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) { body::before { background: var(--ground); } }
`;

export const LIQUID = `${BACKDROP}
/* The material sits on ::before, so a tooltip inside the bar can blur the page itself. */
header { isolation: isolate; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: ${FLOAT}; }
header::before { content: ""; position: absolute; z-index: -1; inset: 0; border-radius: inherit; background: color-mix(in srgb, var(--glass) var(--bar), transparent); -webkit-backdrop-filter: blur(8px) saturate(1.6); backdrop-filter: blur(8px) saturate(1.6); }
.tip-text, .theme-menu fieldset { background: color-mix(in srgb, var(--glass) 80%, transparent); -webkit-backdrop-filter: blur(16px) saturate(1.6); backdrop-filter: blur(16px) saturate(1.6); box-shadow: ${FLOAT}; }
.tip-button { background: ${ink(14)}; }

.card, .attention, .trend-card, .month { background: color-mix(in srgb, var(--surface) 90%, transparent); box-shadow: ${CARD}; }
.trend-card.overview { background: color-mix(in srgb, var(--surface-3) 90%, transparent); }
.counter { background: color-mix(in srgb, var(--chip-bg) 90%, transparent); box-shadow: ${CARD}; }
:root { --color-border-subtle: ${ink(12)}; --color-guide: ${ink(16)}; --track: ${ink(20)}; }
th { background: none; }
tr { --row-bg: transparent; }
tr.repo { --row-bg: ${ink(5)}; }
tr.product { --row-bg: ${ink(11)}; }
tr.module:hover { --row-bg: ${ink(7)}; }
.fold:checked { box-shadow: inset 0 0 0 1.5px var(--accent), inset 0 2px 2px rgba(255,255,255,0.4); }
@media (max-width: 40rem) {
  /* The name column covers the cells that scroll under it, so it has to be solid. */
  th.name, tbody th.name { background-color: var(--surface); }
  tr.repo th.name { background-color: var(--surface-2); }
  tr.product th.name { background-color: var(--surface-3); }
}

/* History page */
.picker a, .month-choice { background: color-mix(in srgb, var(--glass) 58%, transparent); -webkit-backdrop-filter: blur(6px) saturate(1.7); backdrop-filter: blur(6px) saturate(1.7); box-shadow: ${RIM}, 0 8px 20px -12px rgba(6,14,12,0.35); }
.picker a:hover, .month-choice:hover { background: color-mix(in srgb, var(--surface-3) 80%, transparent); }
.mon:checked + .month-choice { background: var(--accent); box-shadow: inset 0 1px 1px rgba(255,255,255,0.7), 0 8px 20px -8px color-mix(in srgb, var(--accent) 60%, transparent); }
/* One drop glides between months, where the browser can anchor it. */
@supports (anchor-name: --month) {
  .job { position: relative; isolation: isolate; }
  .mon:checked + .month-choice { anchor-name: --month; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
  .job::before { content: ""; position: absolute; z-index: -1; position-anchor: --month; inset: anchor(top) anchor(right) anchor(bottom) anchor(left); border-radius: 1.375rem; background: var(--accent); box-shadow: inset 0 1px 1px rgba(255,255,255,0.7), 0 8px 20px -8px color-mix(in srgb, var(--accent) 60%, transparent); transition: inset var(--spring-slow); }
}
.day { background: ${ink(5)}; }
.day.ran { background: color-mix(in oklch, var(--health) 36%, transparent); }

@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  header::before, .tip-text, .theme-menu fieldset, .card, .attention, .trend-card, .month, .picker a { background: var(--surface); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
`;
