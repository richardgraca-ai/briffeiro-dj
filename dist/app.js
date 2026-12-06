'use strict';
const menu = document.querySelector('.menu'), links = document.querySelector('#navlinks');
function toggleMenu(open) { links.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); }
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { toggleMenu(false); menu.focus(); } });
matchMedia('(max-width: 700px)').addEventListener('change', () => toggleMenu(false));
const dialog = document.querySelector('#lightbox'), expanded = document.querySelector('#light-photo'), cards = [...document.querySelectorAll('.gallery button')];
let current = 0, returnFocus;
function showPhoto(index) {
  current = (index + cards.length) % cards.length;
  const photo = cards[current].querySelector('img');
  expanded.src = photo.currentSrc || photo.src;
  expanded.alt = photo.alt;
  document.querySelector('#photo-count').textContent = (current + 1) + ' de ' + cards.length;
}
cards.forEach((card, index) => card.addEventListener('click', () => { returnFocus = card; showPhoto(index); dialog.showModal(); }));
document.querySelector('#close-light').addEventListener('click', () => dialog.close());
document.querySelector('#prev-photo').addEventListener('click', () => showPhoto(current - 1));
document.querySelector('#next-photo').addEventListener('click', () => showPhoto(current + 1));
dialog.addEventListener('click', e => { if (e.target !== dialog) return; const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); });
dialog.addEventListener('close', () => returnFocus?.focus());
dialog.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); showPhoto(current + (e.key === 'ArrowRight' ? 1 : -1)); } });
const form = document.querySelector('#request'), preview = document.querySelector('#preview'), result = document.querySelector('#result'), copy = document.querySelector('#copy'), statusLine = document.querySelector('#status');
const bookingWhatsApp = document.querySelector('#booking-whatsapp');
const bookingWhatsAppURL = bookingWhatsApp.href;
const dateInput = form.elements.namedItem('data'), contactInput = form.elements.namedItem('contacto');
const localToday = () => {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
};
const syncMinDate = () => { dateInput.min = localToday(); };
function validateBookingField(field) {
  const value = field.value.trim();
  let issue = '';
  if (field === contactInput && value) {
    const phone = value.replace(/[ ()-]/g, '');
    const valid = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(value) ||
      /^\d{9}$/.test(phone) || /^\+[1-9]\d{7,14}$/.test(phone);
    if (!valid) issue = 'Indica um e-mail válido, um telefone de 9 dígitos ou um número com indicativo (+258, por exemplo).';
  }
  if (field === dateInput && value && value < localToday()) issue = 'A data do evento não pode ser anterior a hoje.';
  if ((field.name === 'nome' || field.name === 'local' || field === contactInput) && !value) issue = 'Preenche este campo.';
  if (typeof field.setCustomValidity === 'function') field.setCustomValidity(issue);
}
syncMinDate();
dateInput.addEventListener('focus', syncMinDate);
form.addEventListener('change', e => validateBookingField(e.target));
form.addEventListener('submit', e => {
  e.preventDefault();
  syncMinDate();
  [contactInput, dateInput, form.elements.namedItem('nome'), form.elements.namedItem('local')].forEach(validateBookingField);
  if (!form.reportValidity()) return;
  const data = new FormData(form), val = k => String(data.get(k) || '').trim();
  const [year, month, day] = val('data').split('-');
  result.value = [
    'Pedido de contratação | Briffeiro', '', 'Nome: ' + val('nome'), 'Contacto: ' + val('contacto'),
    'Data: ' + [day, month, year].join('/'), 'Tipo de evento: ' + val('tipo'), 'Local: ' + val('local'),
    ...(val('detalhes') ? ['Detalhes: ' + val('detalhes')] : [])
  ].join('\n');
  const chat = new URL(bookingWhatsAppURL);
  chat.searchParams.set('text', result.value);
  bookingWhatsApp.href = chat.href;
  document.querySelector('#request-actions').hidden = false;
  preview.hidden = false; copy.hidden = false; statusLine.textContent = 'Pedido preparado. Abre o WhatsApp para rever e enviar, ou copia o texto.'; result.focus();
});
form.addEventListener('input', e => {
  if (e.target === result) return;
  validateBookingField(e.target);
  if (!preview.hidden) {
    preview.hidden = true; copy.hidden = true; result.value = '';
    document.querySelector('#request-actions').hidden = true;
    bookingWhatsApp.href = bookingWhatsAppURL;
    statusLine.textContent = 'Dados alterados. Prepara o pedido novamente.';
  }
});
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(result.value); statusLine.textContent = 'Pedido copiado.'; }
  catch { result.focus(); result.select(); statusLine.textContent = 'Texto seleccionado. Usa a opção de copiar do teu dispositivo.'; }
});

const loopVideo = document.querySelector('#session-loop');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let loopVisible = false;
function syncLoop() {
  if (loopVisible && !document.hidden && !reducedMotion.matches && !navigator.connection?.saveData) {
    loopVideo.play().catch(() => {});
  } else {
    loopVideo.pause();
  }
}
if ('IntersectionObserver' in window) {
  const loopObserver = new IntersectionObserver(([entry]) => {
    loopVisible = entry.isIntersecting;
    syncLoop();
  }, {threshold: 0.22});
  loopObserver.observe(loopVideo);
}
reducedMotion.addEventListener('change', syncLoop);
navigator.connection?.addEventListener('change', syncLoop);
document.addEventListener('visibilitychange', syncLoop);

const cover = document.querySelector('.hero');
const coverButton = cover.querySelector('.hero-toggle');
const coverLabel = coverButton.querySelector('span');
let coverChoice = null;
function updateCoverMotion() {
  const animate = coverChoice ?? !reducedMotion.matches;
  cover.classList.toggle('hero-motion', animate);
  if (!animate) cover.classList.remove('hero-intro');
  coverLabel.textContent = animate ? 'Pausar animação da capa' : 'Activar animação da capa';
}
if (!reducedMotion.matches) cover.classList.add('hero-intro');
coverButton.hidden = false;
updateCoverMotion();
coverButton.addEventListener('click', () => { coverChoice = !cover.classList.contains('hero-motion'); updateCoverMotion(); });
reducedMotion.addEventListener('change', () => { coverChoice = null; updateCoverMotion(); });
new IntersectionObserver(([entry]) => {
  cover.classList.toggle('hero-offscreen', !entry.isIntersecting);
}, {threshold: 0.04}).observe(cover);

const artistSection = document.querySelector('#artista');
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  function revealArtist(animate) {
    if (animate) artistSection.classList.add('artist-seen');
    artistSection.querySelector('#artist-title').classList.add('beat-playing');
    artistSection.classList.remove('artist-armed');
    artistObserver.disconnect();
    artistSection.removeEventListener('focusin', revealOnFocus);
  }
  function revealOnFocus() { revealArtist(false); }
  const artistObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) revealArtist(!reducedMotion.matches);
  }, {threshold: .18});
  artistSection.classList.add('artist-armed');
  artistSection.addEventListener('focusin', revealOnFocus);
  artistObserver.observe(artistSection.querySelector('.artist-photo'));
}

const galleryGrid = document.querySelector('.gallery');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
function resetTilt(card) {
  card.removeAttribute('data-tilt');
  ['--tilt-x','--tilt-y','--light-x','--light-y','--drift-x','--drift-y'].forEach(prop => card.style.removeProperty(prop));
}
cards.forEach(card => {
  card.addEventListener('pointermove', e => {
    if (!finePointer.matches || reducedMotion.matches || e.pointerType === 'touch') return;
    const box = card.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX-box.left)/box.width));
    const y = Math.min(1, Math.max(0, (e.clientY-box.top)/box.height));
    const vars = {'--tilt-x':(5-y*10)+'deg', '--tilt-y':(x*12-6)+'deg', '--light-x':x*100+'%', '--light-y':y*100+'%', '--drift-x':(2-x*4)+'%', '--drift-y':(2-y*4)+'%'};
    Object.entries(vars).forEach(([key,val]) => card.style.setProperty(key,val));
    card.dataset.tilt = 'true';
  });
  ['pointerleave','pointercancel','blur','click'].forEach(eventName => card.addEventListener(eventName, () => resetTilt(card)));
});
reducedMotion.addEventListener('change', () => cards.forEach(resetTilt));
finePointer.addEventListener('change', () => cards.forEach(resetTilt));
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const galleryObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('gallery-seen');
      galleryObserver.unobserve(entry.target);
    }
  }, {threshold:.14});
  galleryGrid.classList.add('gallery-armed');
  cards.forEach(card => galleryObserver.observe(card));
}

const releaseCover = document.querySelector('.release-cover');
if (releaseCover) {
  function revealReleaseCover() { if (releaseCover.naturalWidth > 0) releaseCover.hidden = false; }
  releaseCover.addEventListener('load', revealReleaseCover, {once:true});
  if (releaseCover.complete) revealReleaseCover();
}

const liveBackdrop = document.querySelector('.live-backdrop-video');
if (liveBackdrop) {
  liveBackdrop.muted = true;
  let stageVisible = false;
  function syncLiveBackdrop() {
    if (stageVisible && !document.hidden && !reducedMotion.matches && !navigator.connection?.saveData) {
      liveBackdrop.play().catch(() => {});
    } else liveBackdrop.pause();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { stageVisible = entry.isIntersecting; syncLiveBackdrop(); }).observe(liveBackdrop);
  } else { stageVisible = true; syncLiveBackdrop(); }
  reducedMotion.addEventListener('change', syncLiveBackdrop);
  document.addEventListener('visibilitychange', syncLiveBackdrop);
}

const openKingDame = document.querySelector('#open-king-dame');
const kingDamePlayer = document.querySelector('#king-dame-player');
const kingDameEmbed = document.querySelector('#king-dame-embed');
function closeKingDame() {
  if (kingDamePlayer.hidden) return;
  kingDameEmbed.replaceChildren();
  kingDamePlayer.hidden = true;
  openKingDame.setAttribute('aria-expanded','false');
  openKingDame.focus({preventScroll:true});
}
openKingDame.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (kingDamePlayer.hidden) {
    const playerFrame = document.createElement('iframe');
    playerFrame.src = 'https://open.spotify.com/embed/album/4Yilgwluwy6r1Of9Lcj8Ur?utm_source=oembed';
    playerFrame.title = 'Leitor Spotify: King Dame';
    playerFrame.width = '100%';
    playerFrame.height = '152';
    playerFrame.allow = 'encrypted-media; fullscreen; picture-in-picture';
    playerFrame.allowFullscreen = true;
    kingDameEmbed.append(playerFrame);
    kingDamePlayer.hidden = false;
    openKingDame.setAttribute('aria-expanded','true');
  }
  document.querySelector('#king-dame-player-title').focus({preventScroll:true});
});
document.querySelector('#close-king-dame').addEventListener('click', closeKingDame);
kingDamePlayer.addEventListener('keydown', event => { if (event.key === 'Escape') closeKingDame(); });
