import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { LOGO } from './icons.ts';
import { KAEW } from './kaew.ts';

export const MIN_PASSCODE_LENGTH = 16;
const DEFAULT_ITERATIONS = 600_000;

// Runs in the browser and in the tests. Key = PBKDF2-SHA256, cipher = AES-256-GCM (tag at the end of data).
export const DECRYPT_SOURCE = `
const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
async function decryptPayload(payload, passcode) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passcode), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: fromBase64(payload.salt), iterations: payload.iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(payload.iv) }, key, fromBase64(payload.data));
  return new TextDecoder().decode(plain);
}`;

const PAGE_SCRIPT = `
${DECRYPT_SOURCE}
const payload = JSON.parse(document.getElementById('payload').textContent);
const form = document.getElementById('unlock');
const message = document.getElementById('message');
const input = document.getElementById('passcode');
const sessionKey = 'qack-pulse.passcode';
async function unlock(passcode) {
  message.className = '';
  message.textContent = 'Unlocking...';
  input.removeAttribute('aria-invalid');
  try {
    const html = await decryptPayload(payload, passcode);
    // Storage can be blocked by browser settings; manual unlock must still work.
    try { sessionStorage.setItem(sessionKey, passcode); } catch {}
    document.open();
    document.write(html);
    document.close();
    // document.write drops the scroll to the #anchor in the URL, so jump to it again.
    const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (target !== null) target.scrollIntoView();
  } catch {
    try { sessionStorage.removeItem(sessionKey); } catch {}
    message.className = 'error';
    message.textContent = 'Wrong passcode.';
    input.setAttribute('aria-invalid', 'true');
    input.value = '';
    input.focus();
  }
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  await unlock(input.value);
});
try {
  const passcode = sessionStorage.getItem(sessionKey);
  if (passcode !== null) void unlock(passcode);
} catch {}`;

// Layout follows the Lockbox sign-in card.
const PAGE_STYLE = `${KAEW}
:root { --color-brand-primary: #2dd4bf; }
* { box-sizing: border-box; }
body {
  display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem;
  background: var(--ground); color: var(--ink);
  font: 400 0.9375rem/1.5rem var(--font-sans);
  -webkit-font-smoothing: antialiased;
}
.card { width: min(100%, 25rem); padding: 2.25rem 2rem 2rem; border-radius: var(--radius-xl); background: var(--surface); }
.brand { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 2rem; }
.logo { flex-shrink: 0; }
.name { font-size: 1.25rem; font-weight: 700; line-height: 1.75rem; }
.name .accent { color: var(--color-brand-primary); }
.tagline { color: var(--ink-muted); font-size: 0.8125rem; line-height: 1.25rem; }
h1 { margin: 0; font-size: 1.5rem; line-height: 2.125rem; font-weight: 600; letter-spacing: -0.01em; }
.lede { margin: 0 0 1.5rem; color: var(--ink-muted); }
label { display: block; margin-bottom: 0.25rem; font-size: 0.875rem; line-height: 1.25rem; font-weight: 600; }
input {
  width: 100%; min-height: 2.75rem; padding: 0.5rem 0.75rem; border: 0; border-radius: var(--radius-md);
  background: var(--ground); box-shadow: inset 0 0 0 1px var(--line-strong); color: var(--ink); font: inherit; outline: none;
  transition: box-shadow var(--fade-fast), border-radius var(--spring-fast);
}
input::placeholder { color: var(--ink-muted); opacity: 1; }
input:focus { border-radius: var(--radius-lg); box-shadow: inset 0 0 0 2px var(--focus); }
input[aria-invalid="true"] { box-shadow: inset 0 0 0 2px var(--fail); }
button {
  width: 100%; min-height: 3rem; margin-top: 1.25rem; padding: 0 1rem; border: 0; border-radius: 1.5rem;
  background: var(--accent); color: var(--on-accent); font: inherit; font-weight: 600; cursor: pointer;
  transition: border-radius var(--spring-fast), background-color var(--fade-fast);
}
button:hover { background: var(--accent-hover); }
button:active { border-radius: var(--radius-sm); }
button:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
button:disabled { opacity: 0.6; cursor: not-allowed; }
#message { min-height: 1.25rem; margin: 0.5rem 0 0; color: var(--ink-muted); font-size: 0.8125rem; line-height: 1.25rem; }
#message.error { color: var(--fail); }
.foot { margin: 1rem 0 0; color: var(--ink-muted); font-size: 0.8125rem; text-align: center; }
html { background: var(--ground); }
body { background:
  radial-gradient(56vmax 44vmax at 0% -4%, #14584a, transparent 72%),
  radial-gradient(58vmax 52vmax at 104% 12%, #22368a, transparent 70%),
  radial-gradient(56vmax 42vmax at 50% 112%, #5a2a16, transparent 72%), var(--ground); }
.card { background: color-mix(in srgb, var(--glass) 60%, transparent); box-shadow: inset 0 1px 1px rgba(255,255,255,0.3), inset 0 -1px 1px rgba(255,255,255,0.12), 0 0 0 0.5px rgba(0,0,0,0.85), 0 24px 60px -20px rgba(0,0,0,0.7); }
input { background: rgba(6,14,12,0.45); }
button { box-shadow: inset 0 1px 1px rgba(255,255,255,0.7), 0 8px 20px -8px color-mix(in srgb, var(--accent) 60%, transparent); }`;

// Returns a page that holds the encrypted HTML and asks for the passcode before showing it.
export function lockPage(html: string, passcode: string, iterations: number = DEFAULT_ITERATIONS): string {
  if (passcode.length < MIN_PASSCODE_LENGTH) {
    throw new Error(`Passcode must be at least ${MIN_PASSCODE_LENGTH} characters`);
  }
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = pbkdf2Sync(passcode, salt, iterations, 32, 'sha256');
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(html, 'utf8'), cipher.final(), cipher.getAuthTag()]);
  const payload = { salt: salt.toString('base64'), iv: iv.toString('base64'), iterations, data: data.toString('base64') };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>qack-pulse</title>
<style>${PAGE_STYLE}</style>
</head>
<body>
<main class="card">
<div class="brand">
${LOGO}
<div><div class="name">QACK <span class="accent">PULSE</span></div><div class="tagline">Test automation results</div></div>
</div>
<h1>Sign in</h1>
<p class="lede">Enter the passcode to continue</p>
<form id="unlock">
<label for="passcode">Passcode</label>
<input id="passcode" type="password" autocomplete="current-password" placeholder="Enter passcode" autofocus required>
<button type="submit">Unlock</button>
<p id="message" role="status"></p>
</form>
<p class="foot">Internal tool. Restricted access.</p>
</main>
<script type="application/json" id="payload">${JSON.stringify(payload)}</script>
<script>${PAGE_SCRIPT}</script>
</body>
</html>
`;
}

export async function lockFile(
  inPath: string,
  outPath: string,
  passcode: string,
  iterations: number = DEFAULT_ITERATIONS,
): Promise<void> {
  const locked = lockPage(await readFile(inPath, 'utf8'), passcode, iterations);
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, locked);
}

if (import.meta.main) {
  const [inPath, outPath] = process.argv.slice(2);
  const passcode = process.env.PULSE_PASSCODE ?? '';
  if (inPath === undefined || outPath === undefined) {
    process.stderr.write('Usage: node src/lock.ts <in.html> <out.html> (passcode in PULSE_PASSCODE)\n');
    process.exitCode = 1;
  } else {
    try {
      await lockFile(inPath, outPath, passcode);
      process.stdout.write(`Wrote ${outPath}\n`);
    } catch (error) {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = 1;
    }
  }
}
