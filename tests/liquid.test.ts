import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BACKDROP, LIQUID } from '../src/liquid.ts';
import { STYLE } from '../src/style.ts';

test('comes last, so it restyles the base rules', () => {
  assert.ok(STYLE.endsWith(LIQUID));
});

test('turns glass solid for people who ask for less transparency or more contrast', () => {
  const block = LIQUID.slice(BACKDROP.length).split('@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)')[1] ?? '';
  assert.match(block, /header::before[^}]*background: var\(--surface\); [^}]*backdrop-filter: none;/);
  assert.match(BACKDROP, /prefers-contrast: more\) \{ body::before \{ background: var\(--ground\); \} \}/);
});

test('keeps the sticky name column solid on narrow screens, where cells scroll under it', () => {
  const block = LIQUID.split('@media (max-width: 40rem)')[1] ?? '';
  for (const row of ['tbody th.name', 'tr.repo th.name', 'tr.product th.name']) assert.match(block, new RegExp(`${row} \\{ background-color: var\\(--surface`));
});
