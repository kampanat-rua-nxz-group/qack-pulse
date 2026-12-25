import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Kaew design tokens, light and dark. page-theme.ts puts data-theme on <html>. Shared by the dashboard, the history page, and the passcode page.
// Kaew's --pass color is named --passed here, because rows and cards already use --pass for their pass rate.
// The font goes into the page as base64, because each page must work as one file.
const FONT = readFileSync(join(import.meta.dirname, 'fonts', 'anuphan-latin-wght-normal.woff2')).toString('base64');

export const KAEW = `
@font-face { font-family: "Anuphan"; src: url("data:font/woff2;base64,${FONT}") format("woff2"); font-weight: 100 700; font-display: swap; unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
:root, [data-theme="light"] {
  color-scheme: light;
  --ground: #E9F0ED;
  --surface: #FBFDFC;
  --surface-2: #F0F5F3;
  --surface-3: #DCE6E2;
  --ink: #0E1A17;
  --ink-muted: #475753;
  --line: #CBD7D3;
  --line-strong: #6B7D77;
  --accent: #1A47C4;
  --accent-hover: #153BA6;
  --on-accent: #FFFFFF;
  --accent-soft: #DBE4FF;
  --accent-soft-hover: #C9D6FF;
  --on-accent-soft: #122D80;
  --passed: #0A673A;
  --passed-soft: #D3F0DF;
  --fail: #AE2219;
  --fail-soft: #FBE0DC;
  --flaky: #744B00;
  --flaky-soft: #FAE8C0;
  --skip: #4B5862;
  --skip-soft: #E0E7EC;
  --focus: #1A47C4;
  --glass: #FFFFFF;
  --glass-rim: rgba(255,255,255,0.95);
  --hover: rgba(14,26,23,0.09);
  --track: #BACAC4;
  --shadow-glass: inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -1px 1px rgba(8,24,20,0.08), 0 0 0 0.5px rgba(8,24,20,0.24), 0 1px 3px rgba(8,24,20,0.12), 0 10px 28px rgba(8,24,20,0.16);
  /* The health scale: teal to rose, gray for no rate. */
  --health-high: #0D8577;
  --health-low: #D81E48;
  --health-none: #766F74;
  /* The page behind everything, and the edges of glass. As in qack-maid, with fainter dots. */
  --blob-1: #bfe6d5;
  --blob-2: #c3d2ff;
  --blob-3: #ffdcc2;
  --dot: rgba(14,26,23,0.13);
  --bar: 60%;
  --rim-dark: rgba(8,24,20,0.3);
}
[data-theme="dark"] {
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
  /* The health scale: teal to rose, gray for no rate. */
  --health-high: #2dd4bf;
  --health-low: #f43f5e;
  --health-none: #918a8f;
  /* The page behind everything, and the edges of glass. As in qack-maid, with fainter dots. */
  --blob-1: #12463a;
  --blob-2: #1d2f78;
  --blob-3: #4a2414;
  --dot: rgba(237,245,242,0.12);
  --bar: 60%;
  --rim-dark: rgba(0,0,0,0.85);
}
:root {
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-lg-plus: 20px;
  --radius-xl: 28px;
  --font-sans: "Anuphan", ui-sans-serif, system-ui, sans-serif;
  /* Springs move and morph, and never overshoot. Fades change color and opacity. */
  --ease-spring-fast: linear(0, 0.054, 0.171, 0.307, 0.438, 0.555, 0.653, 0.733, 0.797, 0.847, 0.886, 0.915, 0.937, 0.954, 0.966, 0.975, 0.982, 0.987, 0.99, 0.993, 1);
  --spring-fast: 263ms var(--ease-spring-fast);
  --ease-spring-slow: linear(0, 0.054, 0.171, 0.307, 0.438, 0.555, 0.653, 0.733, 0.797, 0.847, 0.886, 0.915, 0.937, 0.954, 0.966, 0.975, 0.982, 0.987, 0.99, 0.993, 1);
  --spring-slow: 526ms var(--ease-spring-slow);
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
  box-shadow: var(--shadow-glass);`;
