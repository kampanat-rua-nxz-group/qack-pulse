import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KAEW } from '../src/kaew.ts';
import { STYLE } from '../src/style.ts';

const THEMES = ['light', 'dark'] as const;
type Theme = (typeof THEMES)[number];
const block = (theme: Theme): string => KAEW.match(new RegExp(`\\[data-theme="${theme}"\\] \\{([^}]*)\\}`))?.[1] ?? assert.fail(`no ${theme} theme`);
const token = (theme: Theme, name: string): string => block(theme).match(new RegExp(`--${name}: (#[0-9A-Fa-f]{6});`))?.[1] ?? assert.fail(`--${name} is not a hex color in ${theme}`);

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (theme: Theme, a: string, b: string): number => {
  const [light, dark] = [luminance(token(theme, a)), luminance(token(theme, b))].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

test('keeps text at 4.5:1 or more on every surface it sits on', () => {
  const pairs = [
    ...['ground', 'surface', 'surface-2', 'surface-3'].flatMap((surface) => ['ink', 'ink-muted', 'accent', 'fail', 'flaky'].map((text) => [text, surface])),
    ...['passed', 'fail', 'flaky', 'skip'].map((status) => [status, `${status}-soft`]),
    ['on-accent', 'accent'],
  ];
  for (const theme of THEMES) for (const [text, surface] of pairs) assert.ok(contrast(theme, text, surface) >= 4.5, `${theme}: ${text} on ${surface} is ${contrast(theme, text, surface).toFixed(2)}`);
});

test('keeps the health colors at 3:1 or more, so bars and lines are visible in both themes', () => {
  for (const theme of THEMES) for (const color of ['health-high', 'health-low', 'health-none']) assert.ok(contrast(theme, color, 'surface-3') >= 3, `${theme}: ${color} is ${contrast(theme, color, 'surface-3').toFixed(2)}`);
});

test('sets the same tokens in both themes', () => {
  const names = (theme: Theme): string[] => [...block(theme).matchAll(/--([\w-]+):/g)].map((match) => match[1]);
  assert.deepEqual(names('light'), names('dark'));
});

test('has springs that never overshoot', () => {
  for (const [, points] of KAEW.matchAll(/--ease-spring-\w+: linear\(([^)]*)\)/g)) assert.ok(points.split(',').every((point) => Number(point) <= 1));
});

test('does not define --pass, which rows and cards use for their pass rate', () => {
  assert.doesNotMatch(KAEW, /--pass:/);
  assert.doesNotMatch(STYLE, /color: var\(--pass\)/);
});

test('embeds the font so each page works as one file', () => {
  const urls = [...KAEW.matchAll(/url\("([^"]{0,30})/g)].map((match) => match[1]);
  assert.equal(urls.length, 1);
  assert.match(urls[0], /^data:font\/woff2;base64,/);
});
