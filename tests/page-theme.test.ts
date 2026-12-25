import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lockPage } from '../src/lock.ts';
import { PAGE_THEME_KEY, PAGE_THEME_MENU, PAGE_THEME_SCRIPT } from '../src/page-theme.ts';

const SOURCE = PAGE_THEME_SCRIPT.replace(/^<script[^>]*>|<\/script>$/g, '');

// Runs the real script against a small fake page.
function open(storage: Map<string, string>, dark: boolean, blocked = false) {
  const dataset: Record<string, string> = {};
  const listeners: Record<string, (event: unknown) => void> = {};
  const system = { matches: dark, change: () => {}, addEventListener(_: string, fn: () => void) { this.change = fn; } };
  const guard = <T>(value: () => T): T => {
    if (blocked) throw new Error('Storage blocked');
    return value();
  };
  const document = {
    documentElement: { dataset },
    querySelector: () => null,
    addEventListener: (name: string, fn: (event: unknown) => void) => { listeners[name] = fn; },
  };
  const localStorage = {
    getItem: (key: string) => guard(() => storage.get(key) ?? null),
    setItem: (key: string, value: string) => guard(() => storage.set(key, value)),
  };
  new Function('document', 'localStorage', 'matchMedia', SOURCE)(document, localStorage, () => system);
  return {
    dataset,
    pick: (value: string) => listeners.change({ target: { name: 'page-theme', value } }),
    setSystem(next: boolean) { system.matches = next; system.change(); },
  };
}

test('Auto follows the system, also while the page is open', () => {
  const page = open(new Map(), true);
  assert.deepEqual(page.dataset, { theme: 'dark', themePick: 'auto' });
  page.setSystem(false);
  assert.equal(page.dataset.theme, 'light');
});

test('a pick beats the system and carries over to the next page', () => {
  const storage = new Map<string, string>();
  const page = open(storage, true);
  page.pick('light');
  assert.deepEqual(page.dataset, { theme: 'light', themePick: 'light' });
  page.setSystem(true);
  assert.equal(page.dataset.theme, 'light');
  assert.equal(open(storage, true).dataset.theme, 'light');
  page.pick('auto');
  assert.equal(page.dataset.theme, 'dark');
});

test('a damaged saved value counts as Auto', () => {
  assert.deepEqual(open(new Map([[PAGE_THEME_KEY, 'pink']]), false).dataset, { theme: 'light', themePick: 'auto' });
});

test('still works on the open page when storage is blocked', () => {
  const page = open(new Map(), true, true);
  page.pick('light');
  assert.equal(page.dataset.theme, 'light');
});

test('offers three options and sits before the styles on the passcode page', () => {
  assert.deepEqual([...PAGE_THEME_MENU.matchAll(/value="(\w+)"/g)].map((match) => match[1]), ['auto', 'light', 'dark']);
  const page = lockPage('<p>x</p>', 'correct-horse-battery', 1000);
  assert.ok(page.indexOf(PAGE_THEME_SCRIPT) > 0 && page.indexOf(PAGE_THEME_SCRIPT) < page.indexOf('<style>'));
});
