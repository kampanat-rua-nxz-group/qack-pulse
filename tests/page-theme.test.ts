import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lockPage } from '../src/lock.ts';
import { PAGE_THEME_KEY, PAGE_THEME_SCRIPT, PAGE_THEME_STYLE, PAGE_THEME_SWITCH } from '../src/page-theme.ts';

const SOURCE = PAGE_THEME_SCRIPT.replace(/^<script[^>]*>|<\/script>$/g, '');
const BOX = { left: 700, right: 764, top: 10, bottom: 46, width: 64, height: 36 };

type Options = { blocked?: boolean; transitions?: boolean; reduced?: boolean };
type Listener = (event: unknown) => void;

// Runs the real script against a small fake page.
function open(storage: Map<string, string>, dark: boolean, options: Options = {}) {
  const dataset: Record<string, string> = {};
  const attributes: Record<string, string> = {};
  const listeners = new Map<string, Listener[]>();
  const animations: { keyframes: Keyframe[]; timing: KeyframeAnimationOptions }[] = [];
  const transitions: { skipped: boolean; finish(): void }[] = [];
  const system = { matches: dark, change: () => {}, addEventListener(_: string, fn: () => void) { this.change = fn; } };
  const guard = <T>(value: () => T): T => {
    if (options.blocked) throw new Error('Storage blocked');
    return value();
  };
  const button = {
    setAttribute: (name: string, value: string) => { attributes[name] = value; },
    getBoundingClientRect: () => BOX,
  };
  const add = (name: string, fn: Listener) => listeners.set(name, [...(listeners.get(name) ?? []), fn]);
  const emit = (name: string, event: unknown = {}) => (listeners.get(name) ?? []).forEach((fn) => fn(event));
  const startViewTransition = (update: () => void) => {
    let finish = () => {};
    const finished = new Promise<void>((resolve) => { finish = resolve; });
    const transition = { skipped: false, finish: () => finish() };
    transitions.push(transition);
    update();
    return { ready: Promise.resolve(), finished, skipTransition() { transition.skipped = true; finish(); } };
  };
  const document = {
    documentElement: {
      dataset,
      animate: (keyframes: Keyframe[], timing: KeyframeAnimationOptions) => animations.push({ keyframes, timing }),
    },
    querySelector: () => button,
    addEventListener: add,
    removeEventListener: (name: string, fn: Listener) => listeners.set(name, (listeners.get(name) ?? []).filter((kept) => kept !== fn)),
    ...(options.transitions ? { startViewTransition } : {}),
  };
  const localStorage = {
    getItem: (key: string) => guard(() => storage.get(key) ?? null),
    setItem: (key: string, value: string) => guard(() => storage.set(key, value)),
  };
  const matchMedia = (query: string) => (query.includes('reduced-motion') ? { matches: options.reduced ?? false } : system);
  new Function('document', 'localStorage', 'matchMedia', 'innerWidth', 'innerHeight', SOURCE)(document, localStorage, matchMedia, 800, 600);
  emit('DOMContentLoaded');
  return {
    dataset,
    attributes,
    animations,
    transitions,
    click: (onSwitch = true) => emit('click', { target: { closest: () => (onSwitch ? button : null) } }),
    press: (clientX: number, clientY: number) => emit('pointerdown', { clientX, clientY }),
    setSystem(next: boolean) { system.matches = next; system.change(); },
  };
}

const settle = () => new Promise((done) => setImmediate(done));

test('follows the system until the switch is flipped, also while the page is open', () => {
  const page = open(new Map(), true);
  assert.equal(page.dataset.theme, 'dark');
  assert.equal(page.attributes['aria-checked'], 'true');
  page.setSystem(false);
  assert.equal(page.dataset.theme, 'light');
  assert.equal(page.attributes['aria-checked'], 'false');
});

test('a flip beats the system and carries over to the next page', () => {
  const storage = new Map<string, string>();
  const page = open(storage, true);
  page.click();
  assert.equal(page.dataset.theme, 'light');
  assert.equal(page.attributes['aria-checked'], 'false');
  page.setSystem(true);
  assert.equal(page.dataset.theme, 'light');
  assert.equal(open(storage, true).dataset.theme, 'light');
});

test('flipping back to the system theme follows the system again', () => {
  const page = open(new Map(), true);
  page.click();
  page.click();
  page.setSystem(false);
  assert.equal(page.dataset.theme, 'light');
});

test('a click elsewhere leaves the theme alone', () => {
  const page = open(new Map(), true);
  page.click(false);
  assert.equal(page.dataset.theme, 'dark');
});

test('a damaged or old Auto saved value follows the system', () => {
  for (const saved of ['pink', 'auto']) {
    assert.equal(open(new Map([[PAGE_THEME_KEY, saved]]), false).dataset.theme, 'light');
  }
});

test('still works on the open page when storage is blocked', () => {
  const page = open(new Map(), true, { blocked: true });
  page.click();
  assert.equal(page.dataset.theme, 'light');
});

test('the new theme grows from the switch in two beats', async () => {
  const page = open(new Map(), false, { transitions: true });
  page.click();
  await settle();
  assert.equal(page.dataset.theme, 'dark');
  const [{ keyframes, timing }] = page.animations;
  assert.deepEqual(timing, { duration: 800, pseudoElement: '::view-transition-new(root)' });
  const radii = keyframes.map((frame) => Number(/circle\(([\d.]+)px at 732px 28px\)/.exec(String(frame.clipPath))?.[1]));
  assert.equal(radii[0], 0);
  assert.ok(radii[1] > radii[2] && radii[3] > radii[4], 'each beat swells and falls back');
  assert.equal(radii.at(-1), Math.hypot(732, 572));
});

test('reduced motion keeps the plain cross-fade', async () => {
  const page = open(new Map(), false, { transitions: true, reduced: true });
  page.click();
  await settle();
  assert.equal(page.dataset.theme, 'dark');
  assert.equal(page.animations.length, 0);
});

test('a press ends the animation, and a press on the switch also flips back', async () => {
  const page = open(new Map(), false, { transitions: true });
  page.click();
  page.press(100, 300);
  assert.equal(page.transitions[0].skipped, true);
  assert.equal(page.dataset.theme, 'dark');
  await settle();
  page.click();
  page.press(732, 28);
  assert.equal(page.transitions[1].skipped, true);
  assert.equal(page.dataset.theme, 'dark');
});

test('a finished animation stops listening for presses', async () => {
  const page = open(new Map(), false, { transitions: true });
  page.click();
  page.transitions[0].finish();
  await settle();
  page.press(732, 28);
  assert.equal(page.transitions.length, 1);
});

test('is a labelled switch, and the script sits before the styles on the passcode page', () => {
  assert.match(PAGE_THEME_SWITCH, /^<button type="button" class="theme-switch" role="switch" aria-checked="false" aria-label="Dark mode"/);
  assert.match(PAGE_THEME_STYLE, /prefers-reduced-motion: no-preference/);
  const page = lockPage('<p>x</p>', 'correct-horse-battery', 1000);
  assert.ok(page.indexOf(PAGE_THEME_SCRIPT) > 0 && page.indexOf(PAGE_THEME_SCRIPT) < page.indexOf('<style>'));
});
