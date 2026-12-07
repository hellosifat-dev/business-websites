import { HUBS, LANES, MODE_LABEL, hubById, lanesFor, fmt } from './data/network.js';
import { initChrome, esc, mountGlobe, localTime, localDay } from './site.js';

initChrome();
const $ = s => document.querySelector(s);
const f = name => document.querySelector(`[data-f="${name}"]`);

const SERVICE_TEXT = {
  Sea: c => `FCL and LCL sailings from ${c}, booked on our contracted carriers with weekly consolidation boxes.`,
  Air: c => `Consolidated and charter air out of ${c}, with screening and build-up done by our own team.`,
  Road: c => `Trucking and cross-border road freight from ${c}, with GPS on every trailer we dispatch.`,
  Warehousing: c => `Bonded and ambient storage in ${c}, with pick and pack, kitting and labelling on one system.`,
  Customs: c => `Licensed brokers in ${c} file entries, classify tariffs and prepare certificates of origin.`,
};
const hubLink = h => `hub.html?id=${h.id}`;

const id = (new URLSearchParams(location.search).get('id') || '').toUpperCase();
const hub = hubById[id];

if (!hub) {
  document.title = 'Hub not found | Meridian';
  f('title').textContent = 'Hub not found';
  f('city').textContent = 'Not found';
  f('role').textContent = 'That hub code is not in our network.';
  f('facts').remove();
  document.querySelector('.hub-hero .hero-actions').remove();
  $('[data-hub-body]').hidden = true;
  $('[data-hub-missing]').hidden = false;
  f('all').innerHTML = HUBS.map(h => `<li><a href="${hubLink(h)}"><span class="hub-code">${h.id}</span>${esc(h.city)}</a></li>`).join('');
  mountGlobe($('[data-globe]'), { hubs: HUBS, lanes: LANES });
} else {
  document.title = `${hub.city} hub: services, cut-offs and lanes | Meridian`;
  document.querySelector('meta[name="description"]').content = `${hub.role} in ${hub.city}, ${hub.country}. Services, cut-off times, lanes and contacts for the Meridian ${hub.city} hub.`;
  const canonical = document.querySelector('link[rel="canonical"]');
  canonical.href = `${canonical.href.split('?')[0]}?id=${hub.id}`;
  const ld = document.querySelector('[data-ld]');
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'LocalBusiness', name: `Meridian ${hub.city}`,
    parentOrganization: { '@type': 'Organization', name: 'Meridian Logistics' },
    description: hub.role, telephone: hub.phone, email: hub.email,
    address: { '@type': 'PostalAddress', streetAddress: hub.address[0], addressLocality: hub.city, addressCountry: hub.country },
    geo: { '@type': 'GeoCoordinates', latitude: hub.lat, longitude: hub.lon },
  });

  f('city').textContent = hub.city;
  f('title').innerHTML = `<span class="vt-title">${esc(hub.city)}</span><span class="hub-country">${esc(hub.country)}</span>`;
  f('role').textContent = hub.role;
  f('facility').textContent = hub.facility;
  f('globe-alt').textContent = `A globe centred on ${hub.city}, showing the ${lanesFor(hub.id).length} lanes this hub runs. The same lanes are listed in the table below.`;
  const renderFacts = () => {
    f('facts').innerHTML = `
      <div><dt>Local time</dt><dd>${localTime(hub.tz)} <span>${localDay(hub.tz)}</span></dd></div>
      <div><dt>Floor space</dt><dd>${fmt(hub.area)} m²</dd></div>
      <div><dt>Team</dt><dd>${fmt(hub.people)} people</dd></div>
      <div><dt>Open since</dt><dd>${hub.since}</dd></div>`;
  };
  renderFacts();
  setInterval(renderFacts, 30000);
  f('mail-link').href = `mailto:${hub.email}`;
  f('mail-link').textContent = `Email ${hub.city}`;
  const firstLane = lanesFor(hub.id)[0];
  if (firstLane) f('quote-link').href = `./?from=${hub.id}&to=${firstLane.to.id}&mode=${firstLane.mode === 'land' ? 'road' : firstLane.mode}#quote`;

  f('services').innerHTML = ['Sea', 'Air', 'Road', 'Warehousing', 'Customs'].map(s => {
    const on = hub.services.includes(s);
    return `<li class="${on ? '' : 'is-off'}"><h3>${s === 'Road' ? 'Road and rail' : s === 'Customs' ? 'Customs brokerage' : s === 'Sea' ? 'Sea freight' : s === 'Air' ? 'Air freight' : s}</h3><p>${on ? SERVICE_TEXT[s](esc(hub.city)) : `Not offered in ${esc(hub.city)}. We route it through the nearest hub that does.`}</p></li>`;
  }).join('');

  f('tz-note').textContent = `All times are ${hub.city} local time (${hub.tz.replace('_', ' ')}). Late cargo rolls to the next departure.`;
  f('cutoffs').innerHTML = hub.cutoffs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');

  f('lanes').innerHTML = lanesFor(hub.id).map(l => {
    const mode = l.mode === 'land' ? 'road' : l.mode;
    return `<tr><td><a href="${hubLink(l.to)}">${esc(l.to.city)}</a> <span class="cell-sub">${esc(l.to.country)}</span></td><td><span class="mode mode-${l.mode}">${MODE_LABEL[l.mode]}</span></td><td class="mono">${l.transit}</td><td>${l.departures}</td><td class="cell-act"><a class="text-link" href="./?from=${hub.id}&to=${l.to.id}&mode=${mode}#quote">Price this lane</a></td></tr>`;
  }).join('');

  f('contact').innerHTML = `
    <p class="cc-name">Meridian ${esc(hub.city)}</p>
    <address>${hub.address.map(esc).join('<br>')}<br>${esc(hub.country)}</address>
    <p class="cc-links"><a href="tel:${hub.tel}">${hub.phone}</a><a href="mailto:${hub.email}">${hub.email}</a></p>
    <dl class="cc-dl"><div><dt>Hub manager</dt><dd>${esc(hub.manager)}</dd></div><div><dt>Opening hours</dt><dd>${esc(hub.hours)}</dd></div><div><dt>Certifications</dt><dd>${hub.certs.map(esc).join(', ')}</dd></div></dl>`;

  f('others').innerHTML = HUBS.filter(h => h.id !== hub.id).map(h => `<li><a href="${hubLink(h)}"><span class="hub-code">${h.id}</span>${esc(h.city)}</a></li>`).join('');

  mountGlobe($('[data-globe]'), { hubs: HUBS, lanes: LANES, selected: hub.id, onSelect: next => { if (next !== hub.id) location.href = hubLink(hubById[next]); } })
    .then(g => g?.select(hub.id, false));
}
