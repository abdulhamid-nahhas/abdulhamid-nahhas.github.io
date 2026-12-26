/* Looks and day or night. Load it in <head>, without defer, so that the page is first drawn in the chosen look.
   Put <span data-theme-switch></span> where the circles and the sun or moon should be.
   Until the visitor taps the sun or moon, day and night follow their device.
   Themes.get() → {look, mode}; Themes.set({look, mode}); Themes.mount(el) fills an element added later;
   document gets a 'themechange' event with the same {look, mode} in detail. */
(() => {
  const KEY = 'profile-theme-1',
    LOOKS = {
      soft: ['ناعم بارز', 'Soft raised'],
      drops: ['قطرات زجاج', 'Glass drops'],
      smoke: ['زجاج دخاني', 'Smoked glass'],
    },
    MODE = ['الوضع الليلي', 'Night mode'],
    GROUP = ['شكل الصفحة', 'Page look'],
    root = document.documentElement,
    night = matchMedia('(prefers-color-scheme: dark)');
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {}

  const get = () => ({
    look: Object.hasOwn(LOOKS, saved.look) ? saved.look : 'soft',
    mode: /^(light|dark)$/.test(saved.mode) ? saved.mode : night.matches ? 'dark' : 'light',
  });
  const name = pair => pair[(root.lang || 'ar').startsWith('ar') ? 0 : 1];
  const label = (el, text) => {
    el.setAttribute('aria-label', text);
    if (el.tagName === 'BUTTON') el.title = text;
  };

  // Brings every switch on the page, and the colour of the browser's own bar, in line with the choice.
  function sync() {
    const { look, mode } = get();
    document.querySelectorAll('.th-switch').forEach(box => {
      label(box, name(GROUP));
      box.querySelectorAll('.th-look').forEach(b => {
        b.setAttribute('aria-pressed', b.dataset.v === look);
        label(b, name(LOOKS[b.dataset.v]));
      });
      const m = box.querySelector('.th-mode');
      m.setAttribute('aria-checked', mode === 'dark');
      label(m, name(MODE));
    });
    const bar = document.querySelector('meta[name=theme-color]');
    if (bar) bar.content = getComputedStyle(root).getPropertyValue('--bg').trim();
  }
  function apply() {
    const now = get();
    root.dataset.style = now.look;
    root.dataset.theme = now.mode;
    sync();
    document.dispatchEvent(new CustomEvent('themechange', { detail: now }));
  }
  function set(change) {
    saved = { ...saved, ...change };
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {}
    apply();
  }
  function mount(el) {
    el.className = `${el.className} th-switch`.trim();
    el.setAttribute('role', 'group');
    el.innerHTML = `${Object.keys(LOOKS)
      .map(k => `<button type="button" class="th-look" data-v="${k}"><i data-th-pv="${k}" aria-hidden="true"></i></button>`)
      .join('')}<button type="button" class="th-mode" role="switch"><svg class="th-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg><svg class="th-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.6A8.3 8.3 0 0 1 9.4 4a8.3 8.3 0 1 0 10.6 10.6z"/></svg></button>`;
    el.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.v) set({ look: b.dataset.v });
      else set({ mode: get().mode === 'dark' ? 'light' : 'dark' });
    };
    sync();
  }

  apply();
  night.addEventListener('change', apply);
  // A choice made in another tab arrives here too.
  addEventListener('storage', e => {
    if (e.key !== KEY) return;
    try {
      saved = JSON.parse(e.newValue) || {};
    } catch {}
    apply();
  });
  new MutationObserver(sync).observe(root, { attributeFilter: ['lang'] });
  const start = () => {
    document.querySelectorAll('[data-theme-switch]:not(.th-switch)').forEach(mount);
    sync();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.Themes = { get, set, mount };
})();
