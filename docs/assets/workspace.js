'use strict';

const form = document.querySelector('#unlock');
const field = document.querySelector('#pw');
const notice = document.querySelector('#status');
const access = document.querySelector('#access');
const workspace = document.querySelector('#workspace');
const viewer = document.querySelector('#view');
let materials = null;
let selected = null;
const titles = { chapter: 'Dream and Reality', slides: 'Svapnavārāhī slides' };

async function decrypt(passphrase) {
  const encoded = JSON.parse(document.querySelector('#workspace-data').textContent);
  const bytes = s => Uint8Array.from(atob(s), character => character.charCodeAt(0));
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(encoded.s), iterations: encoded.n, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(encoded.i) }, key, bytes(encoded.c))));
}

function renderView() {
  if (!materials) return;
  let hash;
  try { hash = decodeURIComponent(location.hash.slice(1)); } catch { hash = ''; }
  const requested = hash.startsWith('workspace-') ? hash.slice(10) : 'outline';
  const mode = Object.hasOwn(titles, requested) ? requested : 'outline';
  if (selected !== mode) {
    if (mode === 'outline') viewer.innerHTML = materials.outline;
    else {
      const frame = document.createElement('iframe');
      frame.className = 'work-frame';
      frame.title = titles[mode];
      frame.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
      frame.srcdoc = materials[mode];
      viewer.replaceChildren(frame);
    }
    selected = mode;
    for (const link of workspace.querySelectorAll('[data-view]')) {
      if (link.dataset.view === mode) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  const target = mode === 'outline' ? document.getElementById(hash) : null;
  if (target && viewer.contains(target)) {
    for (let el = target; el && el !== viewer; el = el.parentElement) if (el.tagName === 'DETAILS') el.open = true;
    target.scrollIntoView();
  } else if (requested === mode && hash.startsWith('workspace-')) {
    workspace.scrollIntoView();
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = form.querySelector('button');
  submit.disabled = true;
  notice.textContent = 'Opening workspace…';
  try {
    materials = await decrypt(field.value);
    field.value = '';
    notice.textContent = '';
    access.hidden = true;
    workspace.hidden = false;
    renderView();
  } catch {
    notice.textContent = globalThis.crypto?.subtle ? 'Incorrect password.' : 'Open the secure site over HTTPS to continue.';
    field.select();
  } finally {
    submit.disabled = false;
  }
});

document.querySelector('#lock-work').addEventListener('click', () => {
  materials = selected = null;
  viewer.replaceChildren();
  workspace.hidden = true;
  access.hidden = false;
  history.replaceState(null, '', location.pathname);
  field.focus();
});
window.addEventListener('hashchange', renderView);
