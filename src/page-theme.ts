// Page theme: Auto follows the system, Light and Dark override it. The pick is shared by all pages through localStorage.
// This is the only script on the dashboard and history pages. It holds no data, and it runs before the styles,
// so a page never flashes in the other theme.
export const PAGE_THEME_KEY = 'qack-pulse.page-theme';

// A function scope, because the passcode page writes the unlocked page into the same window.
// The pick is read again each time, so a listener left over from the passcode page can't bring back an old one.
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
  const apply = () => {
    const pick = read();
    document.documentElement.dataset.theme = pick === 'auto' ? (system.matches ? 'dark' : 'light') : pick;
    document.documentElement.dataset.themePick = pick;
  };
  const menu = () => document.querySelector('.theme-menu');
  apply();
  system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    const option = document.querySelector('.theme-menu input[value="' + read() + '"]');
    if (option) option.checked = true;
  });
  document.addEventListener('change', (event) => {
    if (event.target.name !== 'page-theme') return;
    memory = event.target.value;
    try { localStorage.setItem('${PAGE_THEME_KEY}', memory); } catch {}
    apply();
  });
  document.addEventListener('click', (event) => {
    if (menu()?.open && !event.target.closest('.theme-menu')) menu().open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu()?.open) return;
    menu().open = false;
    menu().querySelector('summary').focus();
  });
})();`;

export const PAGE_THEME_SCRIPT = `<script data-page-theme>${SOURCE}</script>`;

const icon = (pick: string, shapes: string): string =>
  `<svg data-for="${pick}" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`;

const ICONS = [
  icon('auto', '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor"/>'),
  icon('light', '<circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1M8 13.5v1M1.5 8h1M13.5 8h1M3.4 3.4l.7.7M11.9 11.9l.7.7M12.6 3.4l-.7.7M4.1 11.9l-.7.7"/>'),
  icon('dark', '<path d="M13 9.6A5.6 5.6 0 0 1 6.4 3a5.6 5.6 0 1 0 6.6 6.6z"/>'),
].join('');

const option = (value: string, label: string): string =>
  `<label><input type="radio" name="page-theme" value="${value}"${value === 'auto' ? ' checked' : ''}><span>${label}</span></label>`;

export const PAGE_THEME_MENU = `<details class="theme-menu">
<summary aria-label="Page theme" title="Page theme">${ICONS}</summary>
<fieldset><legend>Page theme</legend>${option('auto', 'Auto')}${option('light', 'Light')}${option('dark', 'Dark')}</fieldset>
</details>`;

export const PAGE_THEME_STYLE = `
.bar-end { display: flex; align-items: center; gap: 0.75rem; }
.theme-menu { position: relative; }
.theme-menu summary { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 1.375rem; list-style: none; cursor: pointer; transition: border-radius var(--spring-fast), background-color var(--fade-fast); }
.theme-menu summary::-webkit-details-marker { display: none; }
.theme-menu summary:hover, .theme-menu[open] summary { background: var(--hover); }
.theme-menu summary:active, .theme-menu[open] summary { border-radius: var(--radius-md); }
.theme-menu summary:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
.theme-menu svg { display: none; }
:root:not([data-theme-pick]) .theme-menu svg[data-for="auto"], [data-theme-pick="auto"] .theme-menu svg[data-for="auto"], [data-theme-pick="light"] .theme-menu svg[data-for="light"], [data-theme-pick="dark"] .theme-menu svg[data-for="dark"] { display: block; }
.theme-menu fieldset { position: absolute; z-index: 30; top: calc(100% + 0.75rem); right: 0; width: 10rem; margin: 0; padding: 0.375rem; border: 0; border-radius: var(--radius-lg-plus); transform-origin: 100% 0; transition: scale var(--spring-fast), opacity var(--fade-fast); }
.theme-menu legend { float: left; width: 100%; padding: 0.5rem 0.75rem 0.25rem; color: var(--ink-muted); font-size: 0.8125rem; font-weight: 500; line-height: 1.25rem; }
.theme-menu label { clear: both; display: flex; align-items: center; min-height: 2.75rem; padding: 0 0.75rem; border-radius: 0.875rem; font-size: 0.875rem; font-weight: 500; cursor: pointer; }
.theme-menu label:hover, .theme-menu label:has(:focus-visible) { background: var(--hover); }
.theme-menu label:has(:focus-visible) { outline: 2px solid var(--focus); outline-offset: -2px; }
.theme-menu input { position: absolute; opacity: 0; pointer-events: none; }
.theme-menu label::before { content: ""; flex: none; width: 0.375rem; height: 0.6875rem; margin: -0.1875rem 0.75rem 0 0.25rem; border: solid currentColor; border-width: 0 2px 2px 0; rotate: 40deg; visibility: hidden; }
.theme-menu label:has(:checked)::before { visibility: visible; }
@starting-style { .theme-menu[open] fieldset { opacity: 0; scale: 0.85; } }
@media (max-width: 40rem) { .bar-end { flex: 1; justify-content: space-between; } }
`;
