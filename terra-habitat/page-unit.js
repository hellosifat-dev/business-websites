// Residence detail page: unit.html?id=5.02
import { getUnit, money, bedsLabel, statusLabel, viewsFor, similarTo, LEVELS } from './data/units.js';
import { planSVG, roomsFor, elevationSVG } from './plan.js';
import { initMenu, initShortlistUI, heartButton, initCalculator } from './shared.js';

initMenu();

const id = new URLSearchParams(location.search).get('id');
const u = getUnit(id);
const hero = document.getElementById('unit-hero');
const body = document.getElementById('unit-body');

if (!u) {
  document.title = 'Residence not found | Terra Habitat';
  document.getElementById('crumb-unit').textContent = 'Not found';
  hero.innerHTML = `<div><h1 id="unit-title">We could not find that residence</h1>
    <p class="unit-sub">The link may be incomplete. Every home is listed on the main page, where you can also explore the building floor by floor.</p>
    <div class="unit-actions"><a class="btn btn-solid" href="./#residences">See all residences</a></div></div>`;
} else {
  const status = `<span class="status status-${u.status}">${statusLabel(u.status)}</span>`;
  const title = `Residence ${u.id}, ${u.type.toLowerCase()}`;
  document.title = `${u.id} ${u.type} | Terra Habitat`;
  document.querySelector('meta[name="description"]').setAttribute('content', `${u.type} at Terra Habitat, Level ${u.level}: ${u.area} m² with ${u.terrace} m² outside, facing ${u.orientation.toLowerCase()}. ${money(u.price)}.`);
  document.getElementById('crumb-unit').textContent = u.id;
  const lv = LEVELS[u.level - 1];
  hero.innerHTML = `
    <div>
      <h1 id="unit-title">Residence ${u.id} <span>${u.type}</span></h1>
      <p class="unit-sub">${bedsLabel(u.beds)} on Level ${u.level}, ${u.area} m² inside with a ${u.terrace} m² ${u.type === 'Garden apartment' ? 'private garden' : u.type === 'Penthouse' ? 'roof terrace' : 'terrace'}, facing ${u.orientation.toLowerCase()}.</p>
      <div class="unit-actions">
        ${u.status === 'sold' ? '' : `<a class="btn btn-solid" href="./?enquire=${u.id}#book">Book a viewing</a>`}
        <a class="btn btn-line" href="./?unit=${u.id}#residences">See it on the 3D model</a>
        ${heartButton(u.id)}
      </div>
    </div>
    <div class="unit-price"><strong>${money(u.price)}</strong>${status}</div>`;

  const rooms = roomsFor(u);
  const total = rooms.reduce((s, r) => s + r.area, 0);
  const views = viewsFor(u);
  const sim = similarTo(u);
  const outdoorName = u.type === 'Garden apartment' ? 'Private garden' : u.type === 'Penthouse' ? 'Roof terrace' : 'Terrace';
  body.innerHTML = `
    <div class="wrap unit-layout">
      <figure class="plan-card">
        ${planSVG(u)}
        <figcaption>Floor plan of ${u.id}. Room sizes are approximate and the plan is not to scale. The glazed facade is at the bottom, facing ${u.row === 'N' ? 'north' : 'south'}.</figcaption>
      </figure>
      <div>
        <section class="side-card" aria-labelledby="facts-h">
          <h2 id="facts-h">Key facts</h2>
          <dl class="spec-list">
            <div><dt>Level</dt><dd>${u.level} of 9</dd></div>
            <div><dt>Bedrooms</dt><dd>${u.beds === 0 ? 'Studio' : u.beds}</dd></div>
            <div><dt>Interior</dt><dd>${u.area} m² (${Math.round(u.area * 10.764)} sq ft)</dd></div>
            <div><dt>${outdoorName}</dt><dd>${u.terrace} m²</dd></div>
            <div><dt>Orientation</dt><dd>${u.orientation}</dd></div>
            <div><dt>Ceiling height</dt><dd>${u.type === 'Penthouse' ? '3.1 m' : '2.75 m'}</dd></div>
            <div><dt>Service charge</dt><dd>${money(u.area * 4.1)} a year</dd></div>
            <div><dt>Status</dt><dd>${statusLabel(u.status)}</dd></div>
          </dl>
        </section>
        <section class="side-card" aria-labelledby="rooms-h">
          <h2 id="rooms-h">Room sizes</h2>
          <table class="room-table">
            <thead><tr><th scope="col">Room</th><th scope="col">Area</th></tr></thead>
            <tbody>${rooms.map((r) => `<tr><td>${r.name}</td><td>${r.area} m²</td></tr>`).join('')}</tbody>
            <tfoot><tr><th scope="row">Total interior</th><td>${Math.round(total)} m²</td></tr><tr><td>${outdoorName}</td><td>${u.terrace} m²</td></tr></tfoot>
          </table>
        </section>
        <section class="side-card" aria-labelledby="views-h">
          <h2 id="views-h">Views and light</h2>
          <ul class="views-list">${views.map((v) => `<li>${v}</li>`).join('')}</ul>
        </section>
        <section class="side-card locator" aria-labelledby="loc-h">
          <h2 id="loc-h">Where it is in the building</h2>
          ${elevationSVG({ level: u.level, unit: u.id, label: `South elevation with residence ${u.id} highlighted on level ${u.level}` })}
          <p class="panel-hint">${u.row === 'N' ? 'This home faces north, so it is shown dashed behind the south facade.' : 'Highlighted on the south facade.'} ${lv.note}.</p>
        </section>
      </div>
    </div>

    <section class="unit-band buying" aria-labelledby="pay-h">
      <div class="wrap unit-calc-grid">
        <div>
          <h2 id="pay-h">What ${u.id} costs month to month</h2>
          <p>The price is fixed when you reserve. You pay 20% before completion in two stages and the rest when you move in, summer 2028. Adjust the deposit, term and rate to see the repayment.</p>
        </div>
        <div class="calc"><div id="calc-root"></div></div>
      </div>
    </section>

    <section class="unit-band" aria-labelledby="sim-h">
      <div class="wrap">
        <h2 id="sim-h">Similar homes</h2>
        ${sim.length ? `<ul class="similar">${sim.map((s) => `
          <li><a class="sim-card" href="unit.html?id=${s.id}">
            <span class="sim-plan" aria-hidden="true">${planSVG(s)}</span>
            <span class="sim-id">${s.id}</span>
            <span class="sim-meta">${s.type}, Level ${s.level}, ${s.area} m², ${s.orientation.toLowerCase()}</span>
            <span class="sim-foot"><span>${money(s.price)}</span><span class="status status-${s.status}">${statusLabel(s.status)}</span></span>
          </a></li>`).join('')}</ul>` : '<p>No other homes of this size are still for sale.</p>'}
      </div>
    </section>`;

  initCalculator(document.getElementById('calc-root'), { price: u.price, fixedPrice: true, idPrefix: 'unit', headingLevel: 3 });
}
initShortlistUI();
