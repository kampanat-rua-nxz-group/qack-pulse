import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Kaew design tokens, dark theme only. Shared by the dashboard, the history page, and the passcode page.
// Kaew's --pass color is named --passed here, because rows and cards already use --pass for their pass rate.
// The font goes into the page as base64, because each page must work as one file.
const FONT = readFileSync(join(import.meta.dirname, 'fonts', 'anuphan-latin-wght-normal.woff2')).toString('base64');

export const KAEW = `
@font-face { font-family: "Anuphan"; src: url("data:font/woff2;base64,${FONT}") format("woff2"); font-weight: 100 700; font-display: swap; unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
:root {
  color-scheme: dark;
  --ground: #0B1210;
  --surface: #141D1A;
  --surface-2: #1B2623;
  --surface-3: #283531;
  --ink: #EDF5F2;
  --ink-muted: #A9BBB5;
  --line: #2E3C38;
  --line-strong: #7C908A;
  --accent: #AEC0FF;
  --accent-hover: #C3D0FF;
  --on-accent: #0B1C5C;
  --accent-soft: #23346F;
  --accent-soft-hover: #2C4087;
  --on-accent-soft: #DEE6FF;
  --passed: #83DDA8;
  --passed-soft: #12392A;
  --fail: #FFB3AA;
  --fail-soft: #4D1814;
  --flaky: #F4C766;
  --flaky-soft: #412F08;
  --skip: #B9C6D0;
  --skip-soft: #2A343B;
  --focus: #AEC0FF;
  --glass: #16201D;
  --glass-rim: rgba(255,255,255,0.34);
  --hover: rgba(237,245,242,0.13);
  --track: #3C4C47;
  --shadow-glass: inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 1px rgba(0,0,0,0.3), 0 0 0 0.5px rgba(0,0,0,0.8), 0 1px 3px rgba(0,0,0,0.4), 0 12px 32px rgba(0,0,0,0.45);
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-lg-plus: 20px;
  --radius-xl: 28px;
  --font-sans: "Anuphan", ui-sans-serif, system-ui, sans-serif;
  /* Springs move and morph. Fades change color and opacity. */
  --ease-spring-fast: linear(0, 0.051, 0.174, 0.334, 0.504, 0.663, 0.801, 0.911, 0.993, 1.048, 1.08, 1.093, 1.093, 1.085, 1.071, 1.055, 1.039, 1.025, 1.013, 1.004, 0.998, 0.994, 0.992, 0.991, 0.991, 0.993, 0.994, 0.996, 1);
  --spring-fast: 338ms var(--ease-spring-fast);
  --ease-spring-slow: linear(0, 0.033, 0.112, 0.218, 0.333, 0.448, 0.555, 0.651, 0.735, 0.804, 0.861, 0.906, 0.941, 0.967, 0.985, 0.998, 1.007, 1.012, 1.014, 1.015, 1.015, 1.014, 1.012, 1.01, 1.008, 1.007, 1.005, 1.004, 1);
  --spring-slow: 544ms var(--ease-spring-slow);
  --fade-fast: 129ms linear(0, 0.143, 0.382, 0.591, 0.742, 0.843, 0.907, 0.945, 0.969, 0.982, 0.99, 0.994, 1);
}
@media (prefers-reduced-motion: reduce) {
  :root { --spring-fast: 1ms linear; --spring-slow: 1ms linear; }
}
`;

// Glass is only for bars that float above scrolling content. liquid.ts adds the final look on top.
// 71% fill keeps the ink color above 4.5:1 over any backdrop.
export const GLASS = `
  background: color-mix(in srgb, var(--glass) 71%, transparent);
  -webkit-backdrop-filter: blur(10px) saturate(1.5);
  backdrop-filter: blur(10px) saturate(1.5);
  box-shadow: var(--shadow-glass), inset 0 0 0 1px rgba(255,255,255,0.1);`;
