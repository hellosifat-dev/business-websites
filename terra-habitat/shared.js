// Behaviour shared by every page: mobile menu, shortlist (localStorage) and the payment calculator.
import { money, SCHEDULE } from './data/units.js';

export const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initMenu() {
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('site-nav');
  if (!btn || !nav) return;
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
  });
  matchMedia('(min-width: 1081px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}

// ---- shortlist ----
const KEY = 'terra-habitat-shortlist';
const listeners = new Set();
function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}
let saved = read();
export const shortlist = {
  all: () => saved.slice(),
  has: (id) => saved.includes(id),
  toggle(id) {
    saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private mode: keep in memory */ }
    listeners.forEach((fn) => fn(saved));
  },
  clear() {
    saved = [];
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    listeners.forEach((fn) => fn(saved));
  },
  onChange: (fn) => listeners.add(fn),
};
addEventListener('storage', (e) => { if (e.key === KEY) { saved = read(); listeners.forEach((fn) => fn(saved)); } });

export const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/></svg>';

export function heartButton(id, extra = '') {
  const on = shortlist.has(id);
  return `<button type="button" class="heart${extra ? ' ' + extra : ''}" data-heart="${id}" aria-pressed="${on}" aria-label="Save ${id} to shortlist">${HEART}</button>`;
}

/** Keeps every heart and shortlist counter on the page in step. */
export function initShortlistUI() {
  const sync = () => {
    document.querySelectorAll('[data-heart]').forEach((b) => b.setAttribute('aria-pressed', String(shortlist.has(b.dataset.heart))));
    document.querySelectorAll('[data-shortlist-count]').forEach((el) => {
      const n = shortlist.all().length;
      el.textContent = n;
      el.hidden = n === 0;
    });
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-heart]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    shortlist.toggle(b.dataset.heart);
    announce(shortlist.has(b.dataset.heart) ? `${b.dataset.heart} saved to your shortlist` : `${b.dataset.heart} removed from your shortlist`);
  }, true);
  shortlist.onChange(sync);
  sync();
  return sync;
}

let liveEl;
export function announce(msg) {
  if (!liveEl) {
    liveEl = document.createElement('p');
    liveEl.className = 'sr-only';
    liveEl.setAttribute('aria-live', 'polite');
    document.body.append(liveEl);
  }
  liveEl.textContent = '';
  setTimeout(() => { liveEl.textContent = msg; }, 30);
}

// ---- payment calculator ----
export function monthlyPayment(loan, ratePct, years) {
  const n = years * 12, r = ratePct / 100 / 12;
  if (loan <= 0) return 0;
  if (r === 0) return loan / n;
  return (loan * r) / (1 - Math.pow(1 + r, -n));
}

/**
 * Renders a calculator into `root`. Inputs: price (editable or fixed), deposit %, term, rate.
 * Output: loan, monthly repayment, total interest and the off-plan payment schedule.
 */
export function initCalculator(root, { price = 525000, fixedPrice = false, idPrefix = 'calc', headingLevel = 4 } = {}) {
  const p = idPrefix;
  root.innerHTML = `
    <form class="calc-form" data-form="calculator-${p}" aria-label="Payment calculator">
      <div class="calc-field">
        <label for="${p}-price">Purchase price</label>
        <div class="money-input"><span aria-hidden="true">£</span><input id="${p}-price" name="price" inputmode="numeric" value="${price.toLocaleString('en-GB')}" ${fixedPrice ? 'readonly' : ''}></div>
      </div>
      <div class="calc-field">
        <label for="${p}-dep">Deposit <output id="${p}-dep-out" for="${p}-dep"></output></label>
        <input type="range" id="${p}-dep" name="deposit" min="10" max="50" step="1" value="20">
      </div>
      <div class="calc-field">
        <label for="${p}-yrs">Mortgage term <output id="${p}-yrs-out" for="${p}-yrs"></output></label>
        <input type="range" id="${p}-yrs" name="years" min="5" max="35" step="1" value="30">
      </div>
      <div class="calc-field">
        <label for="${p}-rate">Interest rate</label>
        <div class="money-input money-input-end"><input id="${p}-rate" name="rate" inputmode="decimal" value="4.5"><span aria-hidden="true">%</span></div>
      </div>
    </form>
    <div class="calc-out" aria-live="polite">
      <p class="calc-monthly"><span class="calc-k">Estimated monthly repayment</span><strong id="${p}-monthly"></strong></p>
      <dl class="calc-dl">
        <div><dt>Mortgage</dt><dd id="${p}-loan"></dd></div>
        <div><dt>Deposit</dt><dd id="${p}-deposit"></dd></div>
        <div><dt>Total interest</dt><dd id="${p}-interest"></dd></div>
      </dl>
      <h${headingLevel} class="calc-sub">Off-plan payment plan</h${headingLevel}>
      <ol class="schedule" id="${p}-schedule"></ol>
      <p class="calc-note">An illustration, not mortgage advice. Repayment mortgage, fixed rate for the whole term.</p>
    </div>`;
  const $ = (id) => root.querySelector('#' + p + '-' + id);
  const num = (v) => parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0;
  function update() {
    const pr = num($('price').value);
    const dep = +$('dep').value, yrs = +$('yrs').value;
    const rate = Math.min(20, num($('rate').value));
    $('dep-out').textContent = `${dep}%, ${money(pr * dep / 100)}`;
    $('yrs-out').textContent = `${yrs} years`;
    const loan = pr * (1 - dep / 100);
    const m = monthlyPayment(loan, rate, yrs);
    $('monthly').textContent = pr ? money(m) : '£0';
    $('loan').textContent = money(loan);
    $('deposit').textContent = money(pr - loan);
    $('interest').textContent = money(Math.max(0, m * yrs * 12 - loan));
    $('schedule').innerHTML = SCHEDULE.map((s) => `<li><span class="sch-pct">${s.pct}%</span><span class="sch-label">${s.label}<small>${s.when}</small></span><span class="sch-amt">${money(pr * s.pct / 100)}</span></li>`).join('');
  }
  root.querySelector('form').addEventListener('input', update);
  root.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
  $('price').addEventListener('blur', () => { const v = num($('price').value); $('price').value = v ? Math.round(v).toLocaleString('en-GB') : ''; update(); });
  update();
  return {
    setPrice(v) { $('price').value = Math.round(v).toLocaleString('en-GB'); update(); },
  };
}
