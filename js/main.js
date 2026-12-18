import { LightingModule } from './lighting.js';
import { RoomRenderer } from './room-renderer.js';
import { PlantsRenderer } from './plants-renderer.js';
import { CatsEngine } from './cats-engine.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const CANDLE_ORIGINS = [
  { x: 324, y: 302 },
  { x: 56,  y: 112 },
  { x: 52,  y: 628 }
];

RoomRenderer.render();
PlantsRenderer.render();
CatsEngine.render();
CatsEngine.bindEvents();

LightingModule.apply();
setInterval(() => LightingModule.apply(), 60000);

const lampLayer = document.getElementById('layer-lamp');
const firefliesLayer = document.getElementById('layer-fireflies');
const butterflyLayer = document.getElementById('layer-butterfly');
const plantsLayer = document.getElementById('layer-plants');

function syncLampCursor() {
  const canSpawn = LightingModule.getPhase() === 'night' && LightingModule.isWarmLightOn();
  lampLayer.classList.toggle('is-night-interactive', canSpawn);
}

function spawnCandleFireflies() {
  if (LightingModule.getPhase() !== 'night' || !LightingModule.isWarmLightOn()) return;
  CatsEngine.reactToFireflies();

  CANDLE_ORIGINS.forEach((origin, cIdx) => {
    for (let i = 0; i < 5; i++) {
      const delay = (cIdx * 0.14 + i * 0.28).toFixed(2);
      const dur = (5.8 + ((i + cIdx) % 3) * 1.15).toFixed(2);
      const dx1 = ((i % 2 === 0 ? 1 : -1) * (6 + i * 3)).toFixed(1);
      const dx2 = ((i % 2 === 0 ? -1 : 1) * (8 + ((i + 1) % 3) * 4)).toFixed(1);
      const dx3 = ((cIdx === 0 ? -1 : 1) * (7 + i * 3)).toFixed(1);
      const radius = (1.6 + (i % 2) * 0.85).toFixed(2);

      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('transform', `translate(${origin.x + (i - 2) * 3.5}, ${origin.y})`);

      const halo = document.createElementNS(SVG_NS, 'circle');
      halo.setAttribute('r', (parseFloat(radius) * 3.2).toFixed(2));
      halo.setAttribute('fill', '#ffd875');
      halo.setAttribute('opacity', '0.32');

      const core = document.createElementNS(SVG_NS, 'circle');
      core.setAttribute('r', radius);
      core.setAttribute('fill', '#fff5b8');

      [halo, core].forEach((dot) => {
        dot.classList.add('firefly-dot');
        dot.style.setProperty('--delay', `${delay}s`);
        dot.style.setProperty('--dur', `${dur}s`);
        dot.style.setProperty('--drift-x-1', `${dx1}px`);
        dot.style.setProperty('--drift-x-2', `${dx2}px`);
        dot.style.setProperty('--drift-x-3', `${dx3}px`);
      });

      g.appendChild(halo);
      g.appendChild(core);
      firefliesLayer.appendChild(g);

      const ttlMs = (parseFloat(delay) + parseFloat(dur)) * 1000 + 150;
      setTimeout(() => g.remove(), ttlMs);
    }
  });
}

function spawnPollenBurst(clientX, clientY) {
  const svg = document.getElementById('scene');
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svg.getScreenCTM();
  const svgPt = ctm ? pt.matrixTransform(ctm.inverse()) : { x: 230, y: 310 };
  for (let i = 0; i < 7; i++) {
    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('cx', (svgPt.x + (i - 3) * 4).toFixed(1));
    dot.setAttribute('cy', (svgPt.y - 6).toFixed(1));
    dot.setAttribute('r', (1.4 + (i % 2) * 0.9).toFixed(1));
    dot.setAttribute('fill', i % 2 === 0 ? '#fff3b0' : '#ffd2b8');
    dot.classList.add('pollen-dot');
    dot.style.setProperty('--px', `${(i - 3) * 7}px`);
    firefliesLayer.appendChild(dot);
    setTimeout(() => dot.remove(), 1400);
  }
}

function spawnDayButterfly() {
  if (LightingModule.getPhase() !== 'day') return;
  const g = document.createElementNS(SVG_NS, 'g');
  g.classList.add('butterfly-anim');
  g.innerHTML = `
    <ellipse class="butterfly-wing" cx="-4" cy="0" rx="5.5" ry="3.6" fill="#fff8e8" />
    <ellipse class="butterfly-wing" cx="4" cy="0" rx="5.5" ry="3.6" fill="#ffe6b8" />
    <line x1="0" y1="-3" x2="0" y2="3" stroke="#594335" stroke-width="1.3" stroke-linecap="round" />
  `;
  butterflyLayer.appendChild(g);
  CatsEngine.reactToButterfly();
  setTimeout(() => g.remove(), 4300);
}

/* Periodic gentle breeze gust for curtains and plants */
function scheduleGentleBreeze(delayMs = 14000) {
  setTimeout(() => {
    const winGroup = document.getElementById('window-group');
    if (winGroup) winGroup.classList.add('gentle-breeze');
    if (plantsLayer) plantsLayer.classList.add('gentle-breeze');

    const gustDuration = 5200 + Math.random() * 2600;
    setTimeout(() => {
      if (winGroup) winGroup.classList.remove('gentle-breeze');
      if (plantsLayer) plantsLayer.classList.remove('gentle-breeze');
    }, gustDuration);

    scheduleGentleBreeze(18000 + Math.random() * 14000);
  }, delayMs);
}

let lastActivity = Date.now();
let refugeActive = false;

function markActivity() {
  lastActivity = Date.now();
  if (refugeActive) {
    refugeActive = false;
    LightingModule.setNightRefugeDim(false);
    const zRef = document.getElementById('zzz-refuge');
    if (zRef) zRef.setAttribute('opacity', '0');
  }
}

syncLampCursor();
scheduleGentleBreeze(8500);

document.getElementById('weather-toggle').addEventListener('click', (e) => {
  e.stopPropagation();
  LightingModule.cycleWeather();
  syncLampCursor();
});

document.getElementById('light-toggle').addEventListener('click', (e) => {
  e.stopPropagation();
  LightingModule.cyclePhase();
  syncLampCursor();
});

document.addEventListener('click', (e) => {
  markActivity();
  if (e.target.closest('#window-group')) {
    LightingModule.cyclePhase();
    syncLampCursor();
    return;
  }
  if (e.target.closest('#layer-lamp')) {
    e.stopPropagation();
    spawnCandleFireflies();
    return;
  }
  const mug = e.target.closest('#layer-bookshelf g[transform*="translate(106, 0)"]');
  if (mug) {
    e.stopPropagation();
    mug.classList.remove('steam-boost');
    void mug.offsetWidth;
    mug.classList.add('steam-boost');
    setTimeout(() => mug.classList.remove('steam-boost'), 3200);
    return;
  }
  if (e.target.closest('#layer-plants')) {
    e.stopPropagation();
    spawnPollenBurst(e.clientX, e.clientY);
  }
});

setInterval(spawnDayButterfly, 120000);
setTimeout(spawnDayButterfly, 9000);
setInterval(() => CatsEngine.rareBlinkTick(), 34000);
setInterval(() => {
  const isNightIdle = LightingModule.getPhase() === 'night' && (Date.now() - lastActivity) > 45000;
  if (isNightIdle && !refugeActive) {
    refugeActive = true;
    LightingModule.setNightRefugeDim(true);
    const zRef = document.getElementById('zzz-refuge');
    if (zRef) zRef.setAttribute('opacity', '0.82');
  }
}, 5000);
