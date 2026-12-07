// Shortlist page: saved residences as cards plus a side-by-side comparison.
import { getUnit, money, bedsLabel, statusLabel, SCHEDULE } from './data/units.js';
import { initMenu, initShortlistUI, shortlist, announce } from './shared.js';

initMenu();
const root = document.getElementById('shortlist-root');

function render() {
  const units = shortlist.all().map(getUnit).filter(Boolean);
  if (!units.length) {
    root.innerHTML = `<div class="sl-empty">
      <h2>Nothing saved yet</h2>
      <p>Tap the heart next to any residence, in the 3D explorer, the table or on a home's own page, and it will appear here.</p>
      <div class="unit-actions"><a class="btn btn-solid" href="./#residences">Browse the residences</a></div>
    </div>`;
    return;
  }
  const ids = units.map((u) => u.id).join(',');
  const total = units.reduce((s, u) => s + u.price, 0);
  root.innerHTML = `
    <ul class="sl-list">${units.map((u) => `
      <li class="sl-card">
        <div class="sl-top">
          <div><h2>${u.id}</h2><p>${u.type}, Level ${u.level}</p></div>
          <span class="status status-${u.status}">${statusLabel(u.status)}</span>
        </div>
        <dl class="spec-list">
          <div><dt>Price</dt><dd>${money(u.price)}</dd></div>
          <div><dt>Bedrooms</dt><dd>${bedsLabel(u.beds)}</dd></div>
          <div><dt>Interior</dt><dd>${u.area} m²</dd></div>
          <div><dt>Outdoor</dt><dd>${u.terrace} m²</dd></div>
        </dl>
        <div class="sl-actions">
          <a class="btn btn-solid btn-small" href="unit.html?id=${u.id}">Plan and details</a>
          <button type="button" class="remove-btn" data-remove="${u.id}">Remove</button>
        </div>
      </li>`).join('')}</ul>

    <div class="compare-wrap">
      <table class="compare">
        <caption class="sr-only">Saved residences compared</caption>
        <thead><tr><td></td>${units.map((u) => `<th scope="col">${u.id}</th>`).join('')}</tr></thead>
        <tbody>
          <tr><th scope="row">Type</th>${units.map((u) => `<td>${u.type}</td>`).join('')}</tr>
          <tr><th scope="row">Level</th>${units.map((u) => `<td>${u.level}</td>`).join('')}</tr>
          <tr><th scope="row">Orientation</th>${units.map((u) => `<td>${u.orientation}</td>`).join('')}</tr>
          <tr><th scope="row">Price per m²</th>${units.map((u) => `<td>${money(u.price / u.area)}</td>`).join('')}</tr>
          ${SCHEDULE.map((s) => `<tr><th scope="row">${s.pct}% ${s.label.toLowerCase()}</th>${units.map((u) => `<td>${money(u.price * s.pct / 100)}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="sl-summary">
      <p><strong>${units.length} ${units.length === 1 ? 'home' : 'homes'} saved</strong>, from ${money(Math.min(...units.map((u) => u.price)))} to ${money(Math.max(...units.map((u) => u.price)))}${units.length > 1 ? `, ${money(total / units.length)} on average` : ''}.</p>
      <div class="unit-actions" style="margin:0">
        <a class="btn btn-solid" href="./?enquire=${ids}#book">Book one viewing for all of them</a>
        <button type="button" class="remove-btn" id="clear-all">Clear shortlist</button>
      </div>
    </div>`;
}

root.addEventListener('click', (e) => {
  const r = e.target.closest('[data-remove]');
  if (r) { shortlist.toggle(r.dataset.remove); announce(`${r.dataset.remove} removed from your shortlist`); }
  if (e.target.closest('#clear-all')) { shortlist.clear(); announce('Shortlist cleared'); }
});
shortlist.onChange(render);
render();
initShortlistUI();
