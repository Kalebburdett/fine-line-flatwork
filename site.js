'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const menu = $('#menu'), nav = $('#nav');
function navigation(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.onclick = () => navigation(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) navigation(false);
});
window.addEventListener('resize', () => {
  if (!menu.offsetWidth) navigation(false);
});

const projects = [
  ['shop','Shop apron','Concrete Pad','A wide concrete approach to the shop doors.'],
  ['driveway','Driveway & walkway','Driveway','A curved sidewalk connects the driveway to the house.'],
  ['patio','Patio extension','Patio / Patio Extension','New concrete wraps around the existing seating area.'],
  ['entry','Entry walkway','Sidewalk / Walkway','A front walk during the pour.']
].map(([key,title,service,caption]) => {
  const link = $('[data-project="'+key+'"]');
  return {key,title,service,caption,link,src:link.getAttribute('href'),alt:link.querySelector('img').alt};
});
const wrap = i => (i + projects.length) % projects.length;
const number = i => String(i+1).padStart(2,'0');
const stops = all('.stops button');
let hero = 0, photo = 0;
async function slide(index) {
  hero = wrap(index);
  const p = projects[hero];
  let img = $('.backdrop[data-photo="'+p.key+'"]');
  if (!img) {
    img = new Image();
    img.className = 'backdrop';
    img.dataset.photo = p.key;
    img.alt = '';
    img.src = p.src;
    $('.hero-media').append(img);
  }
  try { await img.decode(); } catch { return; }
  if (projects[hero] !== p) return;
  all('.backdrop').forEach(el => el.classList.toggle('is-current', el === img));
  stops.forEach((el,i) => el.setAttribute('aria-pressed',i === hero));
  $('#current').textContent = number(hero);
  $('#hero-project').textContent = p.title;
}
stops.forEach((el,i) => el.onclick = () => slide(i));
const viewer = $('#viewer');
function show(index) {
  photo = wrap(index);
  const p = projects[photo];
  $('#large').src = p.src;
  $('#large').alt = p.alt;
  $('#view-title').textContent = p.title;
  $('#view-caption').textContent = p.caption;
  $('#view-index').textContent = number(photo)+' / '+projects.length.toString().padStart(2,'0');
  $('#view-quote').dataset.service = p.service;
  if (!viewer.open) viewer.showModal();
}
projects.forEach((p,i) => p.link.onclick = e => {
  e.preventDefault();
  show(i);
});
$('#open-gallery').onclick = () => show(1);
$('#hero-project').onclick = () => show(hero);
$('#close-viewer').onclick = () => viewer.close();
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
function move(delta) {
  if (viewer.open) show(photo+delta);
  else slide(hero+delta);
}
all('[data-step]').forEach(b => b.onclick = () => move(Number(b.dataset.step)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    navigation(false);
    menu.focus();
  }
  if (viewer.open || $('#home').contains(e.target)) {
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
  }
});
for (const region of [$('#home'),$('.full-photo')]) {
  let start;
  region.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  },{passive:true});
  region.addEventListener('touchend', e => {
    if (!start) return;
    const end = e.changedTouches[0], dx = end.clientX-start.clientX;
    if (Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(end.clientY-start.clientY)) move(dx<0 ? 1 : -1);
    start = null;
  },{passive:true});
}

const form = $('#estimate'), fields = form.elements, summary = $('.form-summary');
all('[data-service],[data-city],#view-quote').forEach(link => link.onclick = () => {
  if (viewer.open) viewer.close();
  if (link.dataset.service) fields.project.value = link.dataset.service;
  if (link.dataset.city) fields.city.value = link.dataset.city;
  summary.hidden = true;
});
form.oninput = () => { summary.hidden = true; };
fields.photos.onchange = () => {
  const n = fields.photos.files.length;
  $('#upload-label').textContent = n ? n+' photo'+(n===1?'':'s')+' selected' : 'Add project photos (optional)';
};
// Draft mode. Keep form data in the page only.
form.onsubmit = e => {
  e.preventDefault();
  const values = ['name','phone','email','city','project','project_size','message'].map(k => fields.namedItem(k).value.trim());
  if (fields.photos.files.length) values.push($('#upload-label').textContent);
  summary.querySelector('p').textContent = values.filter(Boolean).join('\n');
  summary.hidden = false;
  summary.scrollIntoView({block:'nearest'});
};
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      observer.unobserve(entry.target);
    }
  }));
  all('.reveal').forEach(el => observer.observe(el));
}
