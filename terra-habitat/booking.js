// Viewing request form: a two-week day picker, hourly slots and field-by-field validation.
// Nothing is sent anywhere; a confirmation is shown in place.

const DAY_FMT = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const LONG_FMT = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function slotsFor(date) {
  const dow = date.getDay(); // 0 Sun ... 6 Sat
  if (dow === 2) return []; // closed on Tuesdays
  if (dow === 3) return ['18:00', '19:00']; // Wednesday evenings by appointment
  return ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
}
// deterministic "already booked" slots so the picker looks lived-in
function isBooked(date, time) {
  const k = date.getDate() * 31 + date.getMonth() * 7 + parseInt(time, 10) * 13;
  return k % 5 === 0 || k % 7 === 0;
}

export function initBooking(form) {
  if (!form) return;
  const F = (n) => form.elements.namedItem(n);
  const daysEl = form.querySelector('#days');
  const slotsEl = form.querySelector('#slots');
  const dayLabel = form.querySelector('#slot-day-label');
  const errorBox = form.querySelector('#form-error');
  const done = form.querySelector('#form-done');
  const days = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  for (let i = 1; days.length < 12 && i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    if (slotsFor(d).length) days.push(d);
  }
  daysEl.innerHTML = days.map((d, i) => {
    const [wd, ...rest] = DAY_FMT.format(d).replace(',', '').split(' ');
    return `<label class="day"><input type="radio" name="day" value="${i}"><span><small>${wd}</small><strong>${d.getDate()}</strong><small>${rest[1] || ''}</small></span></label>`;
  }).join('');

  let chosen = null;
  function renderSlots() {
    if (!chosen) return;
    dayLabel.textContent = `(${LONG_FMT.format(chosen)})`;
    slotsEl.innerHTML = slotsFor(chosen).map((t) => {
      const booked = isBooked(chosen, t);
      return `<label class="slot${booked ? ' is-booked' : ''}"><input type="radio" name="slot" value="${t}"${booked ? ' disabled' : ''}><span>${t}${booked ? '<small>Booked</small>' : ''}</span></label>`;
    }).join('');
  }
  daysEl.addEventListener('change', (e) => {
    chosen = days[+e.target.value];
    renderSlots();
    validate('day');
  });
  slotsEl.addEventListener('change', () => validate('slot'));

  const rules = {
    name: () => {
      const v = F('name').value.trim();
      return v.length < 2 ? 'Please tell us your name.' : '';
    },
    email: () => {
      const v = F('email').value.trim();
      if (!v) return 'We need an email address to confirm the viewing.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'That email address does not look complete, for example name@example.com.';
    },
    phone: () => {
      const v = F('phone').value.trim();
      if (!v) return '';
      return v.replace(/\D/g, '').length >= 7 ? '' : 'Please enter a full phone number or leave it empty.';
    },
    day: () => (form.querySelector('input[name="day"]:checked') ? '' : 'Choose a day for your viewing.'),
    slot: () => (form.querySelector('input[name="slot"]:checked') ? '' : 'Choose a time on that day.'),
  };
  const errEl = { name: '#b-name-err', email: '#b-email-err', phone: '#b-phone-err', day: '#b-day-err', slot: '#b-slot-err' };
  const fieldEl = { name: () => F('name'), email: () => F('email'), phone: () => F('phone'), day: () => daysEl.querySelector('input'), slot: () => slotsEl.querySelector('input:not(:disabled)') || daysEl.querySelector('input') };

  function validate(key) {
    const msg = rules[key]();
    const el = form.querySelector(errEl[key]);
    el.textContent = msg;
    el.hidden = !msg;
    if (['name', 'email', 'phone'].includes(key)) fieldEl[key]().setAttribute('aria-invalid', String(!!msg));
    return !msg;
  }
  ['name', 'email', 'phone'].forEach((k) => {
    F(k).addEventListener('blur', () => { if (F(k).value || F(k).getAttribute('aria-invalid') === 'true') validate(k); });
    F(k).addEventListener('input', () => { if (F(k).getAttribute('aria-invalid') === 'true') validate(k); });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const keys = Object.keys(rules);
    const bad = keys.filter((k) => !validate(k));
    if (bad.length) {
      errorBox.textContent = bad.length === 1 ? 'One thing needs fixing before we can book your viewing.' : `${bad.length} things need fixing before we can book your viewing.`;
      errorBox.hidden = false;
      fieldEl[bad[0]]()?.focus();
      return;
    }
    errorBox.hidden = true;
    const kind = F('kind').value === 'video' ? 'a video call' : 'the marketing suite on Wharf Lane';
    const slot = form.querySelector('input[name="slot"]:checked').value;
    const interest = F('interest').value.trim();
    done.replaceChildren();
    const h = document.createElement('p');
    h.className = 'done-title';
    h.textContent = `Thank you, ${F('name').value.trim().split(' ')[0]}. Your viewing is pencilled in.`;
    const p = document.createElement('p');
    p.textContent = `${LONG_FMT.format(chosen)} at ${slot}, at ${kind}${interest ? `, to see ${interest}` : ''}. We will confirm by email to ${F('email').value.trim()} within one working day.`;
    const again = document.createElement('button');
    again.type = 'button';
    again.className = 'btn btn-line btn-small';
    again.textContent = 'Request another time';
    again.addEventListener('click', () => {
      form.classList.remove('is-done');
      done.hidden = true;
      F('name').focus();
    });
    done.append(h, p, again);
    form.classList.add('is-done');
    done.hidden = false;
    done.focus();
  });
}
