import { GLASS, KAEW } from './kaew.ts';
import { LIQUID } from './liquid.ts';
import { PAGE_THEME_STYLE } from './page-theme.ts';

// Names the rules below use, mapped to Kaew. Teal to rose is the health scale and nothing else:
// links and controls use the Kaew accent, so a teal mark always means a pass rate.
export const STYLE = `${KAEW}
:root {
  --color-brand-primary: var(--health-high);
  --color-form-error: var(--health-low);
  --color-health-none: var(--health-none);
  --color-health-track: var(--track);
  --color-focus-ring: var(--focus);
  --color-text-primary: var(--ink);
  --color-text-heading: var(--ink);
  --color-text-muted: var(--ink-muted);
  --color-border-subtle: var(--line);
  --color-error: var(--fail);
  --color-warn: var(--flaky);
  --color-row-module: var(--surface);
  --color-row-repo: var(--surface-2);
  --color-row-product: var(--surface-3);
  --color-row-hover: var(--surface-2);
  --color-guide: var(--line);
  --radius-card: var(--radius-xl);
  --radius-pill: 9999px;
  --container-main: 80rem;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  padding: 1rem 1.5rem 4rem;
  background: var(--ground);
  color: var(--color-text-primary);
  font: 400 0.9375rem/1.5rem var(--font-sans);
  -webkit-font-smoothing: antialiased;
}
main { max-width: var(--container-main); margin: 0 auto; }
header {
  position: sticky; top: 1rem; z-index: 20;
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 2rem; min-height: 3.75rem; margin-bottom: 2rem; padding: 0.5rem 1.25rem 0.5rem 0.625rem; border-radius: 1.875rem;${GLASS}
}
.brand { display: flex; align-items: center; gap: 0.75rem; }
.logo { flex-shrink: 0; width: 2.5rem; height: 2.5rem; }
h1 { margin: 0; font-size: 1.25rem; line-height: 1.75rem; font-weight: 700; }
h1 .accent { color: var(--color-brand-primary); }
.generated { margin: 0; font-size: 0.875rem; font-variant-numeric: tabular-nums; }
.scroll-hint { display: none; margin: 0 0 0.5rem; color: var(--color-text-muted); }
.tip-host { position: relative; }
.tip { display: inline-flex; margin-left: 0.375rem; vertical-align: middle; }
.tip-button { position: relative; display: inline-grid; place-items: center; width: 1.125rem; height: 1.125rem; padding: 0; border: 0; border-radius: 50%; background: var(--surface-3); color: var(--ink); font: 600 0.75rem/1 var(--font-sans); letter-spacing: 0; cursor: help; }
.tip-button::before { content: ""; position: absolute; inset: -0.8125rem; }
.tip-button:hover, .tip-button:focus-visible { background: var(--accent); color: var(--on-accent); }
.tip-button:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }
.tip-text { position: absolute; top: calc(100% + 0.25rem); left: 0; z-index: 10; width: max-content; max-width: min(20rem, calc(100vw - 2rem)); padding: 0.75rem 1rem; border-radius: var(--radius-lg); background: var(--surface-3); box-shadow: var(--shadow-glass); color: var(--color-text-primary); font-size: 0.8125rem; font-style: normal; font-weight: 400; line-height: 1.25rem; letter-spacing: 0; text-align: left; white-space: normal; visibility: hidden; opacity: 0; pointer-events: none; scale: 0.9; transition: opacity var(--fade-fast), scale var(--spring-fast); }
.tip:hover .tip-text, .tip-button:focus + .tip-text { visibility: visible; opacity: 1; scale: 1; }
.tip-end .tip-text { left: auto; right: 0; }
th.tip-host .tip-text { width: 16rem; }
td.tip-host .tip-text { top: auto; bottom: calc(100% + 0.25rem); }
.card {
  overflow-x: auto;
  border-radius: var(--radius-card);
  background: var(--color-row-module);
}
table { width: 100%; table-layout: auto; border-collapse: separate; border-spacing: 0; }
th { padding: 0.75rem 0.875rem; background: var(--color-row-module); color: var(--color-text-muted); font-size: 0.8125rem; font-weight: 600; text-align: left; }
td { padding: 0.5rem 0.875rem; border-top: 1px solid var(--color-border-subtle); background: var(--row-bg); overflow-wrap: anywhere; }
thead + tbody tr:first-child td, thead + tbody tr:first-child th { border-top: 0; }
th.num, td.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
td.bad { color: var(--color-error); font-weight: 600; }
td.history { white-space: nowrap; }
td.history a { display: inline-flex; align-items: center; min-height: 2.75rem; }
td.history a + a { margin-left: 0.75rem; }
tr {
  --tealShare: clamp(0, (var(--pass) - var(--rose-at)) / (1 - var(--rose-at)), 1);
  --health: color-mix(in oklch, var(--color-brand-primary) calc(var(--tealShare) * 100%), var(--color-form-error));
  --row-bg: var(--color-row-module);
}
tr.no-rate { --health: var(--color-health-none); }
tr.run-failed { --health: var(--color-form-error); }
tr.module:hover { --row-bg: var(--color-row-hover); }
.failed-text { color: var(--color-error); font-weight: 600; }
th.name, td.name { position: relative; min-width: 10rem; }
tbody th.name { padding: 0.5rem 0.875rem; border-top: 1px solid var(--color-border-subtle); border-bottom: 0; background: var(--row-bg); color: inherit; font-size: inherit; font-weight: inherit; overflow-wrap: anywhere; }
tr.product { --row-bg: var(--color-row-product); }
tr.product th.name { padding-left: 2.25rem; }
tr.product td, tr.product th.name { padding-top: 0.875rem; padding-bottom: 0.875rem; color: var(--color-text-heading); font-size: 1rem; font-weight: 700; }
tr.repo { --row-bg: var(--color-row-repo); }
tr.repo td, tr.repo th.name { font-weight: 600; }
tr.repo th.name { min-width: 18rem; padding: 0.5rem 0.875rem 0.5rem 2.875rem; }
.summary-name { display: block; }
.summary-status { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.5rem; }
.summary-status .sub, .summary-status .badge { margin-left: 0; white-space: nowrap; }
tr.module th.name { padding-left: 3.875rem; }
tr.repo th.name, tr.module th.name { background-repeat: no-repeat; background-size: 1px 100%; }
tr.repo th.name { background-image: linear-gradient(var(--color-guide), var(--color-guide)); background-position: 0.875rem 0; }
tr.module th.name { background-image: linear-gradient(var(--color-guide), var(--color-guide)), linear-gradient(var(--color-guide), var(--color-guide)); background-position: 0.875rem 0, 2.1875rem 0; }
.fold-label { display: flex; align-items: center; gap: 0.5rem; width: fit-content; min-height: 2.75rem; color: var(--color-text-muted); font-size: 0.8125rem; font-weight: 500; cursor: pointer; }
.fold { appearance: none; position: relative; flex: none; width: 2.25rem; height: 1.375rem; margin: 0; border-radius: 0.6875rem; background: var(--ground); box-shadow: inset 0 0 0 1.5px var(--line-strong); cursor: pointer; transition: background-color var(--fade-fast), box-shadow var(--fade-fast); }
.fold::after { content: ""; position: absolute; top: 0.3125rem; left: 0.3125rem; width: 0.75rem; height: 0.75rem; border-radius: 0.5rem; background: var(--line-strong); transition: left var(--spring-fast), top var(--spring-fast), width var(--spring-fast), height var(--spring-fast), background-color var(--fade-fast); }
.fold:checked { background: var(--accent); box-shadow: inset 0 0 0 1.5px var(--accent); }
.fold:checked::after { top: 0.1875rem; left: 1.0625rem; width: 1rem; height: 1rem; background: var(--on-accent); }
.fold:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 3px; }
@media (forced-colors: active) { .fold { appearance: auto; } .fold::after { display: none; } }
.incomplete { display: block; max-width: 12rem; margin-top: 0.25rem; color: var(--color-warn); font-size: 0.8125rem; line-height: 1.125rem; white-space: normal; }
.attention { margin: 0 0 2rem; padding: 0.5rem 1.25rem; border-radius: var(--radius-card); background: var(--surface); }
.attention summary { display: flex; align-items: center; gap: 0.5rem; min-height: 2.75rem; cursor: pointer; list-style: none; }
.attention summary::-webkit-details-marker { display: none; }
.attention summary::before { content: "▸"; color: var(--color-text-muted); transition: transform var(--spring-fast); }
.attention[open] summary::before { transform: rotate(90deg); }
.attention h2 { display: inline; margin: 0; font-size: 1.125rem; font-weight: 600; }
.attention h2 span { color: var(--color-text-muted); font-weight: 400; }
.attention ul { margin: 0; padding: 0; list-style: none; }
.attention li { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.25rem 1rem; padding: 0.5rem 0; border-top: 1px solid var(--color-border-subtle); overflow-wrap: anywhere; }
.attention li strong { font-weight: 600; }
.attention-reason { display: block; color: var(--color-warn); font-size: 0.8125rem; line-height: 1.25rem; }
.attention-links { display: flex; gap: 1rem; align-items: center; }
.attention-links a { display: inline-flex; align-items: center; min-height: 2.75rem; }
.sub { margin-left: 0.5rem; color: var(--color-text-muted); font-size: 0.8125rem; font-weight: 400; }
.reason { color: var(--color-text-muted); }
td:has(> .sub) { white-space: nowrap; }
td.failed-text:has(> .sub) { white-space: normal; }
.health { font-variant-numeric: tabular-nums; white-space: nowrap; }
.swatch { position: relative; display: inline-block; width: 4rem; height: 0.375rem; margin-right: 0.75rem; border-radius: var(--radius-pill); background: var(--color-health-track); vertical-align: 0.1875rem; }
.swatch::after { content: ""; position: absolute; inset: 0 auto 0 0; width: calc(var(--pass, 0) * 100%); border-radius: inherit; background: var(--health); animation: fill var(--spring-slow) both; }
.swatch::before { content: ""; position: absolute; top: -0.1875rem; bottom: -0.1875rem; left: calc(var(--rose-at) * 100%); z-index: 1; width: 1px; background: var(--ink-muted); }
tr.module.run-failed .swatch::after { width: 100%; }
tr.no-rate .swatch::before, tr.run-failed .swatch::before { display: none; }
@keyframes fill { from { width: 0; } }
.badge { margin-left: 0.5rem; padding: 0.125rem 0.625rem; border-radius: var(--radius-pill); background: var(--flaky-soft); color: var(--color-warn); font-size: 0.8125rem; font-weight: 600; }
tr.run-failed .badge { background: var(--fail-soft); color: var(--color-error); }
a { color: var(--accent); text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--accent) 45%, transparent); text-underline-offset: 0.25em; }
a:hover { text-decoration-color: currentColor; }
a:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; border-radius: 0.25rem; }
.coverage { margin: 0 0 0.75rem; color: var(--color-text-muted); }
.counters { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0.75rem; margin: 0 0 2rem; padding: 0; list-style: none; }
/* Icon and label on top, the count large below, its share beside it. */
.counter { display: grid; grid-template: "icon label label" auto "count count pct" auto / auto 1fr auto; align-items: center; gap: 0.75rem 0.375rem; padding: 1rem 1.25rem; border-radius: var(--radius-card); background: var(--chip-bg); color: var(--chip-text); font-variant-numeric: tabular-nums; }
.counter svg { grid-area: icon; }
.counter .label { grid-area: label; font-size: 0.875rem; font-weight: 600; }
.counter .count { grid-area: count; font-size: 2.25rem; line-height: 2.75rem; font-weight: 600; letter-spacing: -0.02em; }
.counter .pct { grid-area: pct; align-self: end; padding-bottom: 0.375rem; font-size: 0.875rem; font-weight: 500; }
.counter.zero .label { grid-column: 1 / -1; }
.counter.executed { --chip-bg: var(--surface-3); --chip-text: var(--ink); }
.counter.passed { --chip-bg: var(--passed-soft); --chip-text: var(--passed); }
.counter.failed { --chip-bg: var(--fail-soft); --chip-text: var(--fail); }
.counter.flaky { --chip-bg: var(--flaky-soft); --chip-text: var(--flaky); }
.counter.skipped { --chip-bg: var(--skip-soft); --chip-text: var(--skip); }
.counter.zero { --chip-bg: var(--surface); --chip-text: var(--color-text-muted); }
.counter.zero .count { font-weight: 400; }
.spark { vertical-align: middle; }
.spark path { fill: none; stroke: var(--health); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.spark circle { fill: var(--health); }
.trends { margin: 0 0 2rem; }
.trends h2 { margin: 0 0 0.75rem; color: var(--color-text-heading); font-size: 1.125rem; line-height: 1.625rem; font-weight: 600; }
.trend-group { margin: 0 0 1.25rem; }
.trend-group h3 { margin: 0 0 0.5rem; color: var(--color-text-heading); font-size: 0.9375rem; font-weight: 600; }
.trend-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr)); gap: 0.75rem; }
.trend-card {
  --tealShare: clamp(0, (var(--pass, 0) - var(--rose-at)) / (1 - var(--rose-at)), 1);
  --health: color-mix(in oklch, var(--color-brand-primary) calc(var(--tealShare) * 100%), var(--color-form-error));
  min-width: 0; padding: 1.25rem 1.25rem 0.5rem; border-radius: var(--radius-card); background: var(--surface);
}
.trend-card.overview { background: var(--surface-3); }
.trend-card:not([style]) { --health: var(--color-health-none); }
.trend-card h4 { margin: 0; overflow-wrap: anywhere; color: var(--color-text-heading); font-size: 0.9375rem; font-weight: 600; }
.hero { display: flex; align-items: baseline; gap: 0.625rem; margin: 0.25rem 0 0.5rem; }
.hero .rate { color: var(--color-text-heading); font-size: 1.875rem; line-height: 2.5rem; font-weight: 600; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.trend-details { margin-top: 0.5rem; color: var(--color-text-muted); }
.trend-details summary { padding: 0.75rem 0; cursor: pointer; }
.trend-card > .spark { display: block; width: 100%; height: auto; }
.delta { color: var(--color-text-muted); font-size: 0.8125rem; font-variant-numeric: tabular-nums; }
.worse .delta { color: var(--color-error); font-weight: 600; }
.better .delta { color: var(--passed); font-weight: 600; }
@media (max-width: 40rem) {
  body { padding: 0.75rem 0.75rem 3rem; }
  /* The bar wraps to two lines here, too tall to keep over the content. */
  header { position: relative; top: 0; margin-bottom: 1.25rem; }
  .generated { padding-left: 0.625rem; }
  .counters { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
  .counter.executed { grid-column: 1 / -1; }
  th, td { padding-left: 0.5rem; padding-right: 0.5rem; }
  th.name, td.name { min-width: 7rem; max-width: 7rem; }
  tr.repo th.name { min-width: 7rem; }
  tr.product th.name, tr.repo th.name, tr.module th.name { padding-left: 0.5rem; }
  th.name:has(> .sub) { white-space: normal; }
  th.name, td.name { position: sticky; left: 0; z-index: 1; }
  th.name { z-index: 2; }
  .scroll-hint { display: block; }
  .tip-end .tip-text { left: 0; right: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .swatch::after { animation: none; }
}
${PAGE_THEME_STYLE}${LIQUID}`;
