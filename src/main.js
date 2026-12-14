import { PRODUCTS, SIZES } from './products.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gbp = (n) => '£' + (Number.isInteger(n) ? n : n.toFixed(2));
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const colourOf = (p, name) => p.colours.find((c) => c.name === name) || p.colours[0];
// colour.s = a pre-rendered accent recolour (only the accents change); otherwise colour.f tints with a CSS filter
const cut = (p, sm, view = p.views?.[0] || p.id, colour) => { const s = colour && colourOf(p, colour).s; return `/img/${view}${s ? '-' + s : ''}-cut${sm ? '-sm' : ''}.webp`; };
const grad = (p) => `linear-gradient(135deg, ${p.tile[0]}, ${p.tile[1]})`;

// ------------------------------------------------------------------ loader: waits for the hero cut-outs + font, shows at least 2.4 s
const critical = PRODUCTS.flatMap((p) => (p.views || [p.id]).map((v) => cut(p, false, v)));
const bar = $('.loader__bar span');
let loaded = 0;
const loads = critical.map((src) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = () => { bar.style.transform = `scaleX(${++loaded / critical.length})`; res(); }; i.src = src; }));
Promise.all([...loads, document.fonts.ready, new Promise((r) => setTimeout(r, reduce ? 300 : 2400))]).then(() => {
  document.body.classList.replace('is-loading', 'is-ready');
  setTimeout(() => $('.loader').remove(), 1100);
});

// ------------------------------------------------------------------ radio groups (keyboard native)
function sizeGroup(el, name, sizes) {
  el.innerHTML = SIZES.map((s) => `<label class="size"><input type="radio" name="${name}" value="${s}"${sizes.includes(s) ? '' : ' disabled'}><span>${s}${sizes.includes(s) ? '' : '<i class="sr"> sold out</i>'}</span></label>`).join('');
}
const picked = (name) => $(`input[name="${name}"]:checked`)?.value;

// ------------------------------------------------------------------ hero: dial picker, flying shoe, colourway tiles
const heroEl = $('.hero'), shoeBox = $('.hero__shoe'), tiles = $('.tiles'), dialItems = $('.dial__items');
let heroIdx = 0, heroColour = PRODUCTS[0].colours[0].name, heroView = 0;
const N = PRODUCTS.length, HALF = Math.min(2, N >> 1), STEP = N > 3 ? 26 : 34;
const wrapOff = (i) => ((i - heroIdx + N + HALF) % N) - HALF; // offsets around the active slot (0)

dialItems.innerHTML = PRODUCTS.map((p, i) => `<button class="dial__btn" type="button" data-i="${i}" aria-pressed="false"><img src="${cut(p, true)}" alt="" width="360" height="200"><span class="sr">${p.name}</span></button>`).join('');
const lastOff = PRODUCTS.map((_, i) => wrapOff(i));
function placeDial() {
  $$('.dial__btn').forEach((b, i) => {
    const off = wrapOff(i);
    const jump = Math.abs(off - lastOff[i]) > 2; // wrapped round the back: teleport, then fade in
    b.classList.toggle('is-jump', jump);
    b.classList.toggle('is-far', Math.abs(off) > 2);
    b.style.setProperty('--a', `${off * STEP}deg`);
    b.setAttribute('aria-pressed', String(off === 0));
    lastOff[i] = off;
  });
}

const GRADS = ['linear-gradient(135deg,#ff4f8b,#7b3cff)', 'linear-gradient(135deg,#3c8dff,#9b3cff)', 'linear-gradient(135deg,#ff9a5a,#ff3b6b)'];
function renderTiles(p, animate) {
  if (p.views) { // real multi-angle photos: tiles show the other views
    tiles.setAttribute('aria-label', 'Other views');
    tiles.innerHTML = p.views.map((v, i) => [v, i]).filter(([, i]) => i !== heroView).map(([v, i], k) => `<button class="tile${animate ? ' is-in' : ''}" type="button" data-view="${i}" style="--g:${GRADS[k]};--d:${k * 90}ms"><span class="tile__in"><img src="${cut(p, true, v, heroColour)}" alt="" style="filter:${colourOf(p, heroColour).f}" width="360" height="200"></span><span class="sr">Show the ${p.viewNames[i].toLowerCase()} view</span></button>`).join('');
    return;
  }
  tiles.setAttribute('aria-label', 'Other colourways');
  const others = p.colours.filter((c) => c.name !== heroColour).slice(0, 3);
  if (!others.length) { // one photo, one colour: decorative tiles at other angles
    tiles.innerHTML = GRADS.map((g, i) => `<span class="tile${animate ? ' is-in' : ''}" aria-hidden="true" style="--g:${g};--d:${i * 90}ms"><span class="tile__in"><img src="${cut(p, true)}" alt="" width="360" height="200"></span></span>`).join('');
    return;
  }
  tiles.innerHTML = others.map((c, i) => `<button class="tile${animate ? ' is-in' : ''}" type="button" data-colour="${c.name}" style="--g:${GRADS[i]};--d:${i * 90}ms"><span class="tile__in"><img src="${cut(p, true, undefined, c.name)}" alt="" style="filter:${c.f}" width="360" height="200"></span><span class="sr">Show ${p.name} in ${c.name}</span></button>`).join('');
}
function renderHeroCopy(p) {
  $('.hero__name').textContent = p.name;
  $('.hero__price').textContent = gbp(p.price);
  $('[data-hero-colours]').innerHTML = p.colours.map((c) => `<label class="dot"><input type="radio" name="hero-colour" value="${c.name}"${c.name === heroColour ? ' checked' : ''}><i style="background:${c.hex}"></i><span class="sr">${c.name}</span></label>`).join('');
  sizeGroup($('[data-sizes="hero"]'), 'hero-size', p.sizes);
  $('.hero__err').hidden = true;
}
function setHeroColour(name) {
  const p = PRODUCTS[heroIdx];
  heroColour = name;
  const img = $('.hero__img:last-child');
  img.style.filter = colourOf(p, name).f; img.src = cut(p, false, p.views?.[heroView], name);
  const r = $(`input[name="hero-colour"][value="${name}"]`); if (r) r.checked = true;
  renderTiles(p, !reduce);
}
function setHeroView(v) {
  const p = PRODUCTS[heroIdx], img = $('.hero__img:last-child');
  heroView = v;
  img.src = cut(p, false, p.views[v], heroColour); img.alt = `${p.alt}, ${p.viewNames[v].toLowerCase()} view`;
  if (!reduce) img.animate([{ opacity: 0, transform: 'translate(8%,6%) rotate(-8deg) scale(.9)' }, { opacity: 1, transform: 'rotate(-15deg)' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' });
  renderTiles(p, !reduce);
}
function setHero(i, animate = !reduce) {
  heroIdx = (i + N) % N;
  const p = PRODUCTS[heroIdx];
  heroColour = p.colours[0].name; heroView = 0;
  p.colours.forEach((c) => { if (c.s) new Image().src = cut(p, false, undefined, c.name); }); // warm the recolours so a swap doesn't flash
  placeDial();
  renderTiles(p, animate);
  const old = $$('.hero__img', shoeBox);
  const img = new Image(1400, 900);
  img.className = 'hero__img'; img.src = cut(p); img.alt = p.alt; img.decoding = 'async';
  shoeBox.append(img);
  if (!animate) { old.forEach((o) => o.remove()); renderHeroCopy(p); return; }
  const ease = 'cubic-bezier(.2,.8,.2,1)';
  old.forEach((o) => o.animate([{ transform: 'rotate(-15deg)', opacity: 1 }, { transform: 'translate(-38%,-32%) rotate(-42deg) scale(.7)', opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }) && setTimeout(() => o.remove(), 650)); // timer, not .finished: throttled background tabs may never finish
  img.animate([
    { transform: 'translate(42%,36%) rotate(8deg) scale(.6)', opacity: 0 },
    { offset: .7, transform: 'translate(-3%,-2%) rotate(-19deg) scale(1.04)', opacity: 1 },
    { transform: 'rotate(-15deg)', opacity: 1 }], { duration: 800, delay: 120, easing: ease, fill: 'backwards' });
  heroEl.classList.add('is-swapping');
  setTimeout(() => { renderHeroCopy(p); heroEl.classList.remove('is-swapping'); }, 260);
}
dialItems.addEventListener('click', (e) => { const b = e.target.closest('.dial__btn'); if (b && +b.dataset.i !== heroIdx) setHero(+b.dataset.i); });
tiles.addEventListener('click', (e) => { const t = e.target.closest('.tile'); if (t) t.dataset.view ? setHeroView(+t.dataset.view) : setHeroColour(t.dataset.colour); });
$('[data-hero-colours]').addEventListener('change', (e) => setHeroColour(e.target.value));
$('[data-hero-add]').addEventListener('click', () => {
  const size = picked('hero-size');
  if (!size) { $('.hero__err').hidden = false; $('[data-sizes="hero"] input:not(:disabled)').focus(); return; }
  addLine(PRODUCTS[heroIdx], heroColour, size);
});
$('[data-hero-view]').addEventListener('click', () => openPV(PRODUCTS[heroIdx], heroColour));
setHero(0, false);

// autoplay every 4 s; paused by the button, hover, focus, reduced motion, a hidden tab, open dialogs or scrolling away
const playBtn = $('.hero__play');
let userPaused = reduce, hovering = false, onScreen = true;
function syncPlayBtn() {
  playBtn.setAttribute('aria-pressed', String(userPaused));
  $('.sr', playBtn).textContent = userPaused ? 'Play the rotating pairs' : 'Pause the rotating pairs';
  $('use', playBtn).setAttribute('href', userPaused ? '#play' : '#pause');
}
playBtn.addEventListener('click', () => { userPaused = !userPaused; syncPlayBtn(); });
heroEl.addEventListener('pointerenter', () => { hovering = true; });
heroEl.addEventListener('pointerleave', () => { hovering = false; });
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: .5 }).observe(heroEl);
setInterval(() => {
  const busy = userPaused || hovering || heroEl.contains(document.activeElement) && document.activeElement !== document.body || !onScreen || document.hidden
    || document.body.classList.contains('cart-open') || $('dialog[open]');
  if (!busy) setHero(heroIdx + 1);
}, 4000);
syncPlayBtn();

// ------------------------------------------------------------------ shop grid: filters, sort, search
const TYPES = ['All', ...new Set(PRODUCTS.map((p) => p.type))];
let filter = 'All', query = '';
$('.chips').innerHTML = TYPES.map((t) => `<button class="chip" type="button" aria-pressed="${t === filter}" data-type="${t}">${t}</button>`).join('');
function renderGrid() {
  const sort = $('#sort').value, q = query.toLowerCase();
  const list = PRODUCTS.filter((p) => (filter === 'All' || p.type === filter) && (!q || `${p.name} ${p.type} ${p.colours.map((c) => c.name).join(' ')}`.toLowerCase().includes(q)))
    .sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : 0));
  $('.grid').innerHTML = list.map((p) => `
    <li class="card" style="--g:${grad(p)}">
      <button class="card__btn" type="button" data-id="${p.id}" aria-label="${p.name}, ${gbp(p.price)}. View details">
        <span class="card__media"><img src="${cut(p)}" alt="" loading="lazy" width="1400" height="900"></span>
      </button>
      <div class="card__info">
        <p class="card__type">${p.type}${p.isNew ? ' · <b>New</b>' : ''}</p>
        <h3 class="card__name">${p.name}</h3>
        <p class="card__price">${gbp(p.price)}</p>
        <p class="card__dots"><span class="sr">${p.colours.length} colours: ${p.colours.map((c) => c.name).join(', ')}</span>${p.colours.map((c) => `<i style="background:${c.hex}" aria-hidden="true"></i>`).join('')}</p>
      </div>
    </li>`).join('');
  $('.shop__count').textContent = `${list.length} ${list.length === 1 ? 'pair' : 'pairs'}${filter === 'All' ? '' : ' in ' + filter}${q ? ` matching “${query}”` : ''}`;
}
function setFilter(t) {
  filter = t;
  $$('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.type === t)));
  renderGrid();
}
$('.chips').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) setFilter(c.dataset.type); });
$('#sort').addEventListener('change', renderGrid);
$('.grid').addEventListener('click', (e) => { const b = e.target.closest('.card__btn'); if (b) openPV(byId(b.dataset.id)); });
$$('[data-filter-link]').forEach((a) => a.addEventListener('click', () => setFilter(a.dataset.filterLink)));
$('#q').addEventListener('input', (e) => { query = e.target.value.trim(); renderGrid(); });
$('.search').addEventListener('submit', (e) => { e.preventDefault(); $('#shop').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
renderGrid();

// ------------------------------------------------------------------ product view dialog
const pv = $('#pv');
let pvItem;
function openPV(p, colour = p.colours[0].name) {
  pvItem = p;
  const img = $('.pv__img');
  img.src = cut(p, false, undefined, colour); img.alt = p.alt; img.style.filter = colourOf(p, colour).f;
  $('.pv__media').style.setProperty('--g', grad(p));
  $('.pv__type').textContent = p.type;
  $('.pv__name').textContent = p.name;
  $('.pv__price').textContent = gbp(p.price);
  $('.pv__desc').textContent = p.desc;
  $('[data-colours]').innerHTML = p.colours.map((c) => `<label class="swatch"><input type="radio" name="pv-colour" value="${c.name}"${c.name === colour ? ' checked' : ''}><i style="background:${c.hex}" aria-hidden="true"></i><span>${c.name}</span></label>`).join('');
  sizeGroup($('[data-sizes="pv"]'), 'pv-size', p.sizes);
  $('.pv__err').hidden = true;
  pv.showModal();
}
$('[data-colours]').addEventListener('change', (e) => { const i = $('.pv__img'); i.style.filter = colourOf(pvItem, e.target.value).f; i.src = cut(pvItem, false, undefined, e.target.value); });
$('.pv__add').addEventListener('click', () => {
  const size = picked('pv-size');
  if (!size) { $('.pv__err').hidden = false; $('[data-sizes="pv"] input:not(:disabled)').focus(); return; }
  addLine(pvItem, picked('pv-colour'), size);
  pv.close();
  openCart();
});
pv.addEventListener('click', (e) => { if (e.target === pv) pv.close(); });

// ------------------------------------------------------------------ bag
const FREE = 100, DELIVERY = 4.95;
const cart = { lines: JSON.parse(localStorage.getItem('kinetra-bag') || '[]').filter((l) => byId(l.id)) };
const bagBtn = $('.bag-btn'), cartEl = $('#cart'), scrim = $('.scrim');
const totals = () => {
  const sub = cart.lines.reduce((a, l) => a + l.qty * byId(l.id).price, 0);
  const del = sub >= FREE || !sub ? 0 : DELIVERY;
  return { n: cart.lines.reduce((a, l) => a + l.qty, 0), sub, del, total: sub + del };
};
function save() { localStorage.setItem('kinetra-bag', JSON.stringify(cart.lines)); renderCart(); }
function addLine(p, colour, size) {
  const key = `${p.id}|${colour}|${size}`;
  const same = cart.lines.find((l) => l.key === key);
  same ? same.qty++ : cart.lines.push({ key, id: p.id, colour, size, qty: 1 });
  save();
  bagBtn.classList.remove('is-bump'); void bagBtn.offsetWidth; bagBtn.classList.add('is-bump');
  toast(`${p.name}, ${colour}, UK ${size}, added to your bag`);
}
function renderCart() {
  const t = totals();
  $('.bag-btn__n').textContent = t.n;
  bagBtn.setAttribute('aria-label', `Open bag, ${t.n} ${t.n === 1 ? 'item' : 'items'}`);
  $('.cart__lines').innerHTML = cart.lines.map((l) => {
    const p = byId(l.id);
    return `<li class="line" data-key="${l.key}">
      <span class="line__img" style="--g:${grad(p)}"><img src="${cut(p, true, undefined, l.colour)}" alt="" style="filter:${colourOf(p, l.colour).f}" width="360" height="200"></span>
      <div><p class="line__name">${p.name}</p><p class="line__meta">${l.colour} · UK ${l.size}</p>
        <div class="qty"><button class="icon-btn" type="button" data-q="-1" aria-label="One less ${p.name}"><svg aria-hidden="true"><use href="#minus"/></svg></button><span aria-label="Quantity">${l.qty}</span><button class="icon-btn" type="button" data-q="1" aria-label="One more ${p.name}"><svg aria-hidden="true"><use href="#plus"/></svg></button></div>
      </div>
      <div class="line__end"><p>${gbp(l.qty * p.price)}</p><button class="text-btn" type="button" data-rm aria-label="Remove ${p.name} from bag">Remove</button></div>
    </li>`;
  }).join('');
  cartEl.classList.toggle('is-empty', !t.n);
  $('[data-sub]').textContent = gbp(t.sub);
  $('[data-del]').textContent = t.del ? gbp(t.del) : t.sub ? 'Free' : '£0';
  $('[data-total]').textContent = gbp(t.total);
  $('.cart__go').disabled = !t.n;
}
$('.cart__lines').addEventListener('click', (e) => {
  const li = e.target.closest('.line'); if (!li) return;
  const l = cart.lines.find((x) => x.key === li.dataset.key);
  const q = e.target.closest('[data-q]');
  if (q) l.qty += Number(q.dataset.q);
  if (e.target.closest('[data-rm]') || l.qty < 1) cart.lines = cart.lines.filter((x) => x !== l);
  save();
  if (!cart.lines.length) $('[data-close-cart]').focus();
});
let lastFocus;
function openCart() {
  lastFocus = document.activeElement;
  cartEl.removeAttribute('inert'); cartEl.setAttribute('aria-hidden', 'false');
  scrim.hidden = false; requestAnimationFrame(() => document.body.classList.add('cart-open'));
  bagBtn.setAttribute('aria-expanded', 'true');
  $('[data-close-cart]').focus();
}
function closeCart(restore = true) {
  document.body.classList.remove('cart-open');
  cartEl.setAttribute('inert', ''); cartEl.setAttribute('aria-hidden', 'true');
  bagBtn.setAttribute('aria-expanded', 'false');
  setTimeout(() => { scrim.hidden = true; }, 350);
  if (restore) (lastFocus || bagBtn).focus();
}
bagBtn.addEventListener('click', openCart);
$('[data-close-cart]').addEventListener('click', () => closeCart());
scrim.addEventListener('click', () => closeCart());
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('cart-open')) closeCart(); });
renderCart();

// ------------------------------------------------------------------ demo checkout: validates, never sends
const co = $('#co'), form = $('.co__form'), done = $('.co__done');
$('.cart__go').addEventListener('click', () => {
  closeCart(false);
  form.hidden = false; done.hidden = true;
  $('.co__total').textContent = `Order total: ${gbp(totals().total)}`;
  co.showModal();
});
$$('[data-close-co]').forEach((b) => b.addEventListener('click', () => co.close()));
co.addEventListener('close', () => bagBtn.focus());
function fieldError(input, msg) {
  const f = input.closest('.field');
  let err = $('.field__err', f);
  if (!msg) { input.removeAttribute('aria-invalid'); err?.remove(); return; }
  if (!err) { err = document.createElement('p'); err.className = 'field__err'; err.id = input.id + '-err'; f.append(err); }
  err.textContent = msg;
  input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', err.id);
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  let first;
  for (const input of $$('input, textarea', form)) {
    const v = input.value.trim();
    const msg = input.required && !v ? `${input.labels[0].firstChild.textContent.trim()} is required.`
      : input.type === 'email' && v && !input.checkValidity() ? 'Enter an email like name@example.com.'
      : input.name === 'postcode' && v && !/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v) ? 'Enter a UK postcode like CV1 2AB.' : '';
    fieldError(input, msg);
    if (msg && !first) first = input;
  }
  if (first) return first.focus();
  $('.co__ref').textContent = `Demo order KN-${Math.random().toString(36).slice(2, 8).toUpperCase()} · ${gbp(totals().total)}`;
  cart.lines = []; save(); form.reset();
  form.hidden = true; done.hidden = false; $('h2', done).focus();
});

// ------------------------------------------------------------------ toast
let tt;
function toast(msg) {
  const el = $('.toast'); el.textContent = msg; el.classList.add('is-on');
  clearTimeout(tt); tt = setTimeout(() => el.classList.remove('is-on'), 2600);
}
