import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KAEW } from '../src/kaew.ts';
import { STYLE } from '../src/style.ts';

const token = (name: string): string => KAEW.match(new RegExp(`--${name}: (#[0-9A-Fa-f]{6});`))?.[1] ?? assert.fail(`--${name} is not a hex color`);

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(token(a)), luminance(token(b))].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

test('keeps text at 4.5:1 or more on every surface it sits on', () => {
  const pairs = [
    ...['ground', 'surface', 'surface-2', 'surface-3'].flatMap((surface) => ['ink', 'ink-muted', 'accent', 'fail', 'flaky'].map((text) => [text, surface])),
    ...['passed', 'fail', 'flaky', 'skip'].map((status) => [status, `${status}-soft`]),
    ['on-accent', 'accent'],
  ];
  for (const [text, surface] of pairs) assert.ok(contrast(text, surface) >= 4.5, `${text} on ${surface} is ${contrast(text, surface).toFixed(2)}`);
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
