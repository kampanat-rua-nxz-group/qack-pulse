// Page theme: the page follows the system until the switch is flipped. Flipping back to the system's theme follows it again.
// The pick is shared by all pages through localStorage. This is the only script on the dashboard and history pages.
// It holds no data, and it runs before the styles, so a page never flashes in the other theme.
export const PAGE_THEME_KEY = 'qack-pulse.page-theme';

// A function scope, because the passcode page writes the unlocked page into the same window.
// The pick is read again each time, so a listener left over from the passcode page can't bring back an old one.
// A flipped theme grows from the switch in two beats; reduced motion keeps the browser's plain cross-fade.
const SOURCE = `(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  let memory = 'auto'; // used when the browser blocks storage
  const read = () => {
    try {
      const saved = localStorage.getItem('${PAGE_THEME_KEY}');
      if (saved === 'light' || saved === 'dark') return saved;
      if (saved !== null) return 'auto';
    } catch {}
    return memory;
  };
  const systemTheme = () => (system.matches ? 'dark' : 'light');
  const theme = () => document.documentElement.dataset.theme;
  const sync = () => document.querySelector('.theme-switch')?.setAttribute('aria-checked', String(theme() === 'dark'));
  const apply = () => {
    const pick = read();
    document.documentElement.dataset.theme = pick === 'auto' ? systemTheme() : pick;
    sync();
  };
  const flip = () => {
    const next = theme() === 'dark' ? 'light' : 'dark';
    memory = next === systemTheme() ? 'auto' : next;
    try { localStorage.setItem('${PAGE_THEME_KEY}', memory); } catch {}
    apply();
  };
  // Each beat swells and falls back: [time, share of the radius that covers the page].
  const BEATS = [[0, 0], [0.18, 0.3], [0.32, 0.24], [0.5, 0.6], [0.62, 0.54], [1, 1]];
  const change = async (button) => {
    if (!document.startViewTransition) return flip();
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(flip);
    // Clicks cannot reach the page during a view transition, so a press ends it.
    // A press on the switch also flips back, or a quick second click would be lost.
    const press = (event) => {
      transition.skipTransition();
      const { clientX: px, clientY: py } = event;
      if (px >= box.left && px <= box.right && py >= box.top && py <= box.bottom) change(button);
    };
    document.addEventListener('pointerdown', press, true);
    transition.finished.finally(() => document.removeEventListener('pointerdown', press, true));
    try { await transition.ready; } catch { return; } // skipped: the theme still changes
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.animate(
      BEATS.map(([offset, share]) => ({ offset, clipPath: 'circle(' + radius * share + 'px at ' + x + 'px ' + y + 'px)', easing: 'ease-in-out' })),
      { duration: 800, pseudoElement: '::view-transition-new(root)' },
    );
  };
  apply();
  system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', sync);
  document.addEventListener('click', (event) => {
    const button = event.target.closest('.theme-switch');
    if (button) change(button);
  });
})();`;

export const PAGE_THEME_SCRIPT = `<script data-page-theme>${SOURCE}</script>`;

const icon = (shapes: string): string =>
  `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`;

const SUN = icon('<circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1M8 13.5v1M1.5 8h1M13.5 8h1M3.4 3.4l.7.7M11.9 11.9l.7.7M12.6 3.4l-.7.7M4.1 11.9l-.7.7"/>');
const MOON = icon('<path d="M13 9.6A5.6 5.6 0 0 1 6.4 3a5.6 5.6 0 1 0 6.6 6.6z"/>');

export const PAGE_THEME_SWITCH = `<button type="button" class="theme-switch" role="switch" aria-checked="false" aria-label="Dark mode" title="Dark mode"><span class="thumb"></span>${SUN}${MOON}</button>`;

export const PAGE_THEME_STYLE = `
.bar-end { display: flex; align-items: center; gap: 0.75rem; }
.theme-switch { position: relative; display: inline-flex; align-items: center; justify-content: space-between; flex: none; width: 4rem; height: 2.25rem; margin: 0.25rem 0; padding: 0 0.625rem; border: 0; border-radius: 1.125rem; background: var(--hover); box-shadow: inset 0 0 0 1px var(--line); color: var(--ink-muted); cursor: pointer; }
.theme-switch::after { content: ""; position: absolute; inset: -0.25rem 0; }
.theme-switch .thumb { position: absolute; top: 0.25rem; left: 0.25rem; width: 1.75rem; height: 1.75rem; border-radius: 50%; background: var(--accent); transition: translate var(--spring-fast), scale var(--spring-fast); }
.theme-switch svg { position: relative; transition: color var(--fade-fast); }
.theme-switch:active .thumb { scale: 0.9; }
.theme-switch:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
[data-theme="dark"] .theme-switch .thumb { translate: 1.75rem 0; }
[data-theme="light"] .theme-switch svg:nth-of-type(1), [data-theme="dark"] .theme-switch svg:nth-of-type(2) { color: var(--on-accent); }
@media (forced-colors: active) { .theme-switch { border: 1px solid ButtonText; } .theme-switch .thumb { background: Highlight; forced-color-adjust: none; } }
@media (prefers-reduced-motion: no-preference) { ::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; } }
@media (max-width: 40rem) { .bar-end { flex: 1; justify-content: space-between; } }
`;
