// First-run screen: asks for the Jev key when the app does not have one yet, and a small
// "Jev key" button (bottom-left) to change it later.
(() => {
  const css = `
  .jk-veil{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:rgba(8,6,12,.82);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font:400 15px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;color:#f1edf5}
  .jk-card{width:min(440px,100%);background:#1b1820;border:1px solid #352f3c;border-radius:18px;padding:26px;box-shadow:0 30px 80px rgba(0,0,0,.5)}
  .jk-card h2{margin:0 0 6px;font-size:21px;font-weight:700;letter-spacing:-.01em}
  .jk-card p{margin:0 0 18px;color:#a79daf}
  .jk-card input{width:100%;box-sizing:border-box;height:46px;padding:0 14px;border-radius:12px;border:1px solid #3d3646;background:#121016;color:#fff;font:500 14px ui-monospace,Menlo,monospace}
  .jk-card input:focus{outline:2px solid #8c76ff;outline-offset:1px}
  .jk-card button{margin-top:12px;width:100%;height:46px;border:0;border-radius:12px;background:#673de6;color:#fff;font:700 15px system-ui,sans-serif;cursor:pointer}
  .jk-card button:disabled{opacity:.6;cursor:wait}
  .jk-card .jk-x{margin-top:8px;background:transparent;color:#a79daf;font-weight:500}
  .jk-err{margin:10px 0 0;color:#ff8a9a;font-size:14px;min-height:1em}
  .jk-open{position:fixed;left:10px;bottom:10px;z-index:2147482999;border:1px solid #352f3c;background:#1b1820cc;color:#a79daf;border-radius:999px;padding:5px 11px;font:500 12px system-ui,sans-serif;cursor:pointer}
  .jk-open:hover{color:#fff}`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function open(first) {
    const veil = document.createElement('div');
    veil.className = 'jk-veil';
    veil.innerHTML = `<form class="jk-card" role="dialog" aria-modal="true" aria-labelledby="jk-t">
      <h2 id="jk-t">${first ? 'Paste your Jev API key' : 'Change your Jev API key'}</h2>
      <p>${first ? 'You only do this once. Your key is saved locally on your own VPS and is only used to talk to Jev.' : 'The new key replaces the old one. It stays saved locally on your own VPS.'}</p>
      <input name="key" type="password" autocomplete="off" spellcheck="false" placeholder="Your Jev API key" required>
      <p class="jk-err" aria-live="polite"></p>
      <button type="submit">Save key</button>
      ${first ? '' : '<button type="button" class="jk-x">Cancel</button>'}
    </form>`;
    document.body.appendChild(veil);
    const form = veil.querySelector('form'), input = form.key, err = veil.querySelector('.jk-err'), btn = form.querySelector('[type=submit]');
    input.focus();
    veil.querySelector('.jk-x')?.addEventListener('click', () => veil.remove());
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      btn.disabled = true; btn.textContent = 'Checking the key…'; err.textContent = '';
      try {
        const r = await fetch('/api/jev-key', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key: input.value }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'Could not save the key. Try again.');
        veil.remove();
        if (first) location.reload();
      } catch (x) {
        err.textContent = x.message;
        btn.disabled = false; btn.textContent = 'Save key';
      }
    });
  }

  fetch('/api/jev-key').then((r) => r.json()).then(({ set }) => {
    if (!set) return open(true);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'jk-open'; b.textContent = 'Jev key';
    b.addEventListener('click', () => open(false));
    document.body.appendChild(b);
  }).catch(() => {});
})();
