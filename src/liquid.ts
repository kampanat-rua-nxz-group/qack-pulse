// Liquid Glass look, added after the base styles. Remove it from STYLE to go back.
// Bars and tooltips are glass. Cards and the table are only translucent, with no blur of their own,
// so tooltips inside them can still blur the page.
const WAVE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 420' fill='none' stroke='%232dd4bf' stroke-width='3' stroke-linejoin='round'%3E%3Cpath d='M0 210H250l26 34 34 -96 30 118 44 -238 58 330 46 -196 30 48H760l22 22 26 -52 28 30H1600'/%3E%3C/svg%3E")`;

const RIM = 'inset 0 1px 1px rgba(255,255,255,0.3), inset 0 -1px 1px rgba(255,255,255,0.12), 0 0 0 0.5px rgba(0,0,0,0.85)';
const FLOAT = `${RIM}, 0 2px 6px rgba(0,0,0,0.3), 0 16px 36px -10px rgba(0,0,0,0.6)`;

export const LIQUID = `
html { background: var(--ground); }
body { background: none; }
body::before {
  content: ""; position: fixed; z-index: -2; inset: 0;
  background:
    radial-gradient(56vmax 44vmax at 0% -4%, #14584a, transparent 72%),
    radial-gradient(58vmax 52vmax at 104% 12%, #22368a, transparent 70%),
    radial-gradient(56vmax 42vmax at 50% 112%, #5a2a16, transparent 72%),
    var(--ground);
}
body::after { content: ""; position: fixed; z-index: -1; inset: 14vh 0 auto; height: 26vw; background: ${WAVE} center / 100% auto no-repeat; opacity: 0.22; pointer-events: none; }

/* The material sits on ::before, so a tooltip inside the bar can blur the page itself. */
header { isolation: isolate; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: ${FLOAT}; }
header::before { content: ""; position: absolute; z-index: -1; inset: 0; border-radius: inherit; background: color-mix(in srgb, var(--glass) 62%, transparent); -webkit-backdrop-filter: blur(6px) saturate(1.7) brightness(0.8); backdrop-filter: blur(6px) saturate(1.7) brightness(0.8); }
.tip-text { background: color-mix(in srgb, var(--glass) 80%, transparent); -webkit-backdrop-filter: blur(16px) saturate(1.6); backdrop-filter: blur(16px) saturate(1.6); box-shadow: ${FLOAT}; }
.tip-button { background: rgba(237,245,242,0.16); box-shadow: inset 0 1px 0 rgba(255,255,255,0.25); }

.card, .attention, .trend-card, .month { background: color-mix(in srgb, var(--surface) 66%, transparent); box-shadow: ${RIM}, 0 14px 34px -16px rgba(0,0,0,0.5); }
.trend-card.overview { background: color-mix(in srgb, var(--surface-3) 70%, transparent); }
.counter { background: color-mix(in srgb, var(--chip-bg) 68%, transparent); box-shadow: ${RIM}, 0 14px 34px -16px rgba(0,0,0,0.5); }
:root { --color-border-subtle: rgba(237,245,242,0.12); --color-guide: rgba(237,245,242,0.16); --track: rgba(237,245,242,0.2); }
th { background: none; }
tr { --row-bg: transparent; }
tr.repo { --row-bg: rgba(237,245,242,0.05); }
tr.product { --row-bg: rgba(237,245,242,0.11); }
tr.module:hover { --row-bg: rgba(237,245,242,0.07); }
.fold:checked { box-shadow: inset 0 0 0 1.5px var(--accent), inset 0 2px 2px rgba(255,255,255,0.4); }
@media (max-width: 40rem) {
  /* The name column covers the cells that scroll under it, so it has to be solid. */
  th.name, tbody th.name { background-color: var(--surface); }
  tr.repo th.name { background-color: var(--surface-2); }
  tr.product th.name { background-color: var(--surface-3); }
}

/* History page */
.picker a, .month-choice { background: color-mix(in srgb, var(--glass) 58%, transparent); -webkit-backdrop-filter: blur(6px) saturate(1.7); backdrop-filter: blur(6px) saturate(1.7); box-shadow: ${RIM}, 0 8px 20px -10px rgba(0,0,0,0.5); }
.picker a:hover, .month-choice:hover { background: color-mix(in srgb, var(--surface-3) 80%, transparent); }
.mon:checked + .month-choice { background: var(--accent); box-shadow: inset 0 1px 1px rgba(255,255,255,0.7), 0 8px 20px -8px color-mix(in srgb, var(--accent) 60%, transparent); }
/* One drop glides between months, where the browser can anchor it. */
@supports (anchor-name: --month) {
  .job { position: relative; isolation: isolate; }
  .mon:checked + .month-choice { anchor-name: --month; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
  .job::before { content: ""; position: absolute; z-index: -1; position-anchor: --month; inset: anchor(top) anchor(right) anchor(bottom) anchor(left); border-radius: 1.375rem; background: var(--accent); box-shadow: inset 0 1px 1px rgba(255,255,255,0.7), 0 8px 20px -8px color-mix(in srgb, var(--accent) 60%, transparent); transition: inset var(--spring-slow); }
}
.day { background: rgba(237,245,242,0.05); }
.day.ran { background: color-mix(in oklch, var(--health) 36%, transparent); box-shadow: inset 0 1px 1px rgba(255,255,255,0.25), inset 0 -1px 1px rgba(255,255,255,0.08); }

@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  body::before { background: var(--ground); }
  body::after { display: none; }
  header::before, .tip-text, .card, .attention, .trend-card, .month, .picker a { background: var(--surface); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
`;
