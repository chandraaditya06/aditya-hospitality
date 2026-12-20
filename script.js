(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

  /* ---------- Data ---------- */
  const ROOMS = [
    { id: 'std-a', name: 'Studio Room',     type: 'standard', price: 3200,  size: 24, guests: 2 },
    { id: 'std-b', name: 'Twin Room',       type: 'standard', price: 3600,  size: 26, guests: 2 },
    { id: 'dlx-a', name: 'Deluxe King',     type: 'deluxe',   price: 5400,  size: 34, guests: 3 },
    { id: 'dlx-b', name: 'Deluxe Terrace',  type: 'deluxe',   price: 6200,  size: 38, guests: 3 },
    { id: 'ste-a', name: 'Junior Suite',    type: 'suite',    price: 9800,  size: 52, guests: 4 },
    { id: 'ste-b', name: 'Aditya Suite',    type: 'suite',    price: 15500, size: 80, guests: 6 },
  ];

  /* ---------- Mobile nav ---------- */
  const nav = $('#nav'), menuBtn = $('#menuBtn');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'Close' : 'Menu';
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Rooms ---------- */
  const roomList = $('#roomList'), roomSelect = $('select[name=room]');
  function renderRooms(filter = 'all') {
    const list = ROOMS.filter(r => filter === 'all' || r.type === filter);
    roomList.innerHTML = list.map((r, i) => `
      <article class="room" style="animation-delay:${i * 60}ms">
        <div class="room-photo"><img loading="lazy" src="images/rooms-${String(ROOMS.indexOf(r) + 1).padStart(2, '0')}.svg" alt="${r.name}"></div>
        <span class="room-tag tag-${r.type}">${r.type}</span>
        <h3>${r.name}</h3>
        <p class="meta">${r.type[0].toUpperCase() + r.type.slice(1)} · ${r.size} m² · up to ${r.guests} guests</p>
        <div class="row">
          <span class="price">${inr(r.price)} <small>/ night</small></span>
          <button class="link-btn" data-book="${r.id}">Book →</button>
        </div>
      </article>`).join('');
  }
  roomSelect.innerHTML = ROOMS.map(r => `<option value="${r.id}">${r.name} — ${inr(r.price)}</option>`).join('');
  renderRooms();

  $$('.chip').forEach(c => c.addEventListener('click', () => {
    $$('.chip').forEach(x => x.classList.remove('active'));
    c.classList.add('active');
    renderRooms(c.dataset.filter);
  }));
  roomList.addEventListener('click', e => {
    const b = e.target.closest('[data-book]');
    if (!b) return;
    roomSelect.value = b.dataset.book;
    updateTotal();
    $('#book').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => $('input[name=name]').focus({ preventScroll: true }), 600);
  });


  /* ---------- Gallery (100 images) + lightbox ---------- */
  const CATS = { rooms: 'Rooms', pool: 'Pool', dining: 'Dining', spa: 'Spa', beach: 'Beach', mountains: 'Mountains', city: 'City', lobby: 'Lobby', garden: 'Garden', events: 'Events' };
  const IMAGES = Object.keys(CATS).flatMap(k => Array.from({ length: 10 }, (_, i) => ({
    src: `images/${k}-${String(i + 1).padStart(2, '0')}.svg`, cat: k, cap: `${CATS[k]} ${i + 1}`
  })));
  // Interleave categories so "All" looks varied
  IMAGES.sort((a, b) => (a.src.slice(-6) > b.src.slice(-6)) - (a.src.slice(-6) < b.src.slice(-6)));
  const grid = $('#gallery-grid'), galFilters = $('#galFilters');
  let shown = IMAGES;
  galFilters.innerHTML = '<button class="chip active" data-cat="all">All</button>' +
    Object.entries(CATS).map(([k, v]) => `<button class="chip" data-cat="${k}">${v}</button>`).join('');
  function renderGallery(cat = 'all') {
    shown = IMAGES.filter(i => cat === 'all' || i.cat === cat);
    grid.innerHTML = shown.map((im, i) => `<figure tabindex="0" data-i="${i}"><img loading="lazy" src="${im.src}" alt="${im.cap}"><figcaption>${im.cap}</figcaption></figure>`).join('');
    $('#galCount').textContent = `Showing ${shown.length} image${shown.length > 1 ? 's' : ''}`;
  }
  galFilters.addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    $$('.chip', galFilters).forEach(x => x.classList.remove('active')); b.classList.add('active');
    renderGallery(b.dataset.cat);
  });
  renderGallery();

  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let cur = 0, lastFocus = null;
  const showLb = i => { cur = (i + shown.length) % shown.length; lbImg.src = shown[cur].src; lbImg.alt = shown[cur].cap; lbCap.textContent = `${shown[cur].cap}  ·  ${cur + 1} / ${shown.length}`; };
  const openLb = i => { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; showLb(i); $('#lbClose').focus(); };
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
  grid.addEventListener('click', e => { const f = e.target.closest('figure'); if (f) openLb(+f.dataset.i); });
  grid.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('figure')) { e.preventDefault(); openLb(+e.target.dataset.i); } });
  $('#lbClose').onclick = closeLb; $('#lbPrev').onclick = () => showLb(cur - 1); $('#lbNext').onclick = () => showLb(cur + 1);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowLeft') showLb(cur - 1); else if (e.key === 'ArrowRight') showLb(cur + 1);
  });

  /* ---------- Booking form ---------- */
  const form = $('#bookForm'), msg = $('#formMsg');
  const today = new Date().toISOString().slice(0, 10);
  form.in.min = today; form.out.min = today;

  const nightsBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
  function updateTotal() {
    const room = ROOMS.find(r => r.id === form.room.value);
    const n = form.in.value && form.out.value ? nightsBetween(form.in.value, form.out.value) : 0;
    const total = n > 0 ? n * room.price * 1.12 : 0; // incl. 12% tax
    $('#total').textContent = inr(total);
    $('#nights').textContent = n > 0 ? `${n} night${n > 1 ? 's' : ''} · incl. 12% tax` : 'Select dates';
    return { room, n, total };
  }
  ['in', 'out', 'room', 'guests'].forEach(n => form[n].addEventListener('input', () => {
    if (n === 'in' && form.in.value) form.out.min = form.in.value;
    updateTotal();
  }));
  updateTotal();

  const setErr = (el, text) => { el.parentElement.querySelector('.err').textContent = text; };
  function validate() {
    let ok = true;
    const room = ROOMS.find(r => r.id === form.room.value);
    $$('.err', form).forEach(e => e.textContent = '');
    if (form.name.value.trim().length < 2) { setErr(form.name, 'Please enter your name.'); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value)) { setErr(form.email, 'Enter a valid email.'); ok = false; }
    if (!form.in.value) { setErr(form.in, 'Choose a date.'); ok = false; }
    else if (form.in.value < today) { setErr(form.in, 'Date is in the past.'); ok = false; }
    if (!form.out.value) { setErr(form.out, 'Choose a date.'); ok = false; }
    else if (form.in.value && nightsBetween(form.in.value, form.out.value) < 1) { setErr(form.out, 'Must be after check-in.'); ok = false; }
    const g = +form.guests.value;
    if (!(g >= 1) || g > room.guests) { setErr(form.guests, `Max ${room.guests} guests for this room.`); ok = false; }
    return ok;
  }

  /* ---------- Bookings (localStorage) ---------- */
  /* Paste your Google Apps Script Web App URL here (see README). */
  const SHEET_URL = '';
  /* URL of the MySQL API, e.g. 'http://localhost:3000' (see server/README). */
  const API_URL = '';

  async function sendToApi(b, guests) {
    if (!API_URL) return { ok: false, reason: 'not-configured' };
    try {
      const r = await fetch(API_URL.replace(/\/$/, '') + '/api/bookings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...b, guests, website: form.website ? form.website.value : '' })
      });
      return { ok: r.ok };
    } catch { return { ok: false, reason: 'network' }; }
  }

  async function sendToSheet(b, guests) {
    if (!SHEET_URL) return { ok: false, reason: 'not-configured' };
    try {
      // text/plain avoids a CORS preflight; Apps Script reads the raw body.
      await fetch(SHEET_URL, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...b, guests, website: form.website ? form.website.value : '' })
      });
      return { ok: true };
    } catch { return { ok: false, reason: 'network' }; }
  }

  const KEY = 'aditya.bookings';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function renderBookings() {
    const list = load(), ul = $('#bookings');
    ul.innerHTML = list.length ? list.map(b => `
      <li><b>${esc(b.room)}</b>
        <span>${esc(b.name)} · ${b.in} → ${b.out}</span>
        <span>${inr(b.total)} · Ref ${b.ref}</span>
        <button data-cancel="${b.ref}">Cancel</button>
      </li>`).join('') : '<li class="empty">No bookings yet.</li>';
  }
  $('#bookings').addEventListener('click', e => {
    const ref = e.target.dataset.cancel;
    if (!ref) return;
    save(load().filter(b => b.ref !== ref));
    renderBookings();
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    msg.className = 'form-msg';
    if (!validate()) { msg.textContent = 'Please fix the highlighted fields.'; return; }
    const { room, total } = updateTotal();
    const booking = {
      ref: 'AD' + Math.random().toString(36).slice(2, 7).toUpperCase(),
      name: form.name.value.trim(), email: form.email.value.trim(),
      in: form.in.value, out: form.out.value, room: room.name, total
    };
    const guests = +form.guests.value;
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true; msg.textContent = 'Sending…';
    const [a, c] = await Promise.all([sendToApi(booking, guests), sendToSheet(booking, guests)]);
    const res = { ok: a.ok || c.ok };
    btn.disabled = false;
    save([booking, ...load()]);
    renderBookings();
    msg.className = 'form-msg ok';
    msg.textContent = res.ok
      ? `Confirmed! Reference ${booking.ref}. We will contact you at ${booking.email}.`
      : `Saved on this device (ref ${booking.ref}), but could not reach the hotel. Please try again or call us.`;
    if (!res.ok) msg.className = 'form-msg';
    form.reset(); form.guests.value = 2; updateTotal();
  });
  renderBookings();

  /* ---------- Dashboard (demo data) ---------- */
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  function refreshDash() {
    const occ = rnd(55, 95);
    $('#occVal').textContent = occ + '%';
    $('#occBar').style.width = occ + '%';
    $('#kArr').textContent = rnd(8, 30);
    $('#kDep').textContent = rnd(6, 28);
    $('#kClean').textContent = rnd(80, 140);
    $('#kRev').textContent = rnd(250000, 620000).toLocaleString('en-IN');
  }
  $('#refreshBtn').addEventListener('click', refreshDash);

  /* ---------- Count-up stats + reveal on scroll ---------- */
  const countUp = el => {
    const end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1200;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  $$('.section, .stat, .hero-mosaic').forEach(el => el.classList.add('reveal'));
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-count]', en.target).forEach(countUp);
      if (en.target.dataset.count) countUp(en.target);
      io.unobserve(en.target);
    });
  }, { threshold: .15 }) : null;
  $$('.reveal').forEach(el => io ? io.observe(el) : (el.classList.add('in'), $$('[data-count]', el).forEach(countUp)));

  $('#year').textContent = new Date().getFullYear() + ' Aditya Hospitality';
})();
