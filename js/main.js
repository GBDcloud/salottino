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
const svgEl = document.getElementById('scene');
const lampLayer = document.getElementById('layer-lamp');
const firefliesLayer = document.getElementById('layer-fireflies');
const butterflyLayer = document.getElementById('layer-butterfly');
const plantsLayer = document.getElementById('layer-plants');

const PLANT_STORE_KEY = 'salottino_plant_blooms_v1';

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadPlantState() {
  const today = todayKey();
  try {
    const raw = localStorage.getItem(PLANT_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.date === today && parsed.counts && typeof parsed.counts === 'object') {
        return parsed;
      }
    }
  } catch { /* ignore storage errors */ }
  return { date: today, counts: {} };
}

function savePlantState(state) {
  try {
    localStorage.setItem(PLANT_STORE_KEY, JSON.stringify(state));
  } catch { /* ignore storage errors */ }
}

let plantState = loadPlantState();

function syncPlantBlooms(justBloomedId = null) {
  const today = todayKey();
  if (plantState.date !== today) {
    plantState = { date: today, counts: {} };
    savePlantState(plantState);
  }
  document.querySelectorAll('.plant-bloom-slot').forEach((el) => {
    const id = el.getAttribute('data-bloom-for');
    const count = (id && plantState.counts[id]) || 0;
    const shouldBloom = count >= 3;
    el.classList.toggle('is-bloomed', shouldBloom);
    el.setAttribute('opacity', shouldBloom ? '1' : '0');
    if (shouldBloom && id === justBloomedId) {
      el.classList.remove('bloom-pop');
      void el.offsetWidth;
      el.classList.add('bloom-pop');
    } else if (!shouldBloom) {
      el.classList.remove('bloom-pop');
    }
  });
}

function toSvgPoint(clientX, clientY) {
  const pt = svgEl.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svgEl.getScreenCTM();
  return ctm ? pt.matrixTransform(ctm.inverse()) : { x: 225, y: 650 };
}

function syncLampCursor() {
  const canSpawn = LightingModule.getPhase() === 'night' && LightingModule.isWarmLightOn();
  lampLayer.classList.toggle('is-night-interactive', canSpawn);
}

syncPlantBlooms();
setInterval(() => {
  LightingModule.apply();
  syncPlantBlooms();
}, 60000);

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
  const svgPt = toSvgPoint(clientX, clientY);
  const total = 10;
  for (let i = 0; i < total; i++) {
    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('cx', (svgPt.x + (i - total / 2) * 3.8).toFixed(1));
    dot.setAttribute('cy', (svgPt.y - 6).toFixed(1));
    dot.setAttribute('r', (1.4 + (i % 2) * 0.95).toFixed(1));
    dot.setAttribute('fill', i % 2 === 0 ? '#ffe89c' : '#ffc5ba');
    dot.classList.add('pollen-dot');
    dot.style.setProperty('--px', `${(i - total / 2) * 6.5}px`);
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

let lampSingleTapTimer = null;
let lastLampOnTapAt = 0;

document.addEventListener('click', (e) => {
  markActivity();
  const candle = e.target.closest('.interactive-candle');
  if (candle) {
    e.stopPropagation();
    const key = candle.getAttribute('data-candle');
    if (key) LightingModule.toggleCandle(key);
    return;
  }
  if (e.target.closest('#window-group')) {
    LightingModule.cyclePhase();
    syncLampCursor();
    return;
  }
  if (e.target.closest('#layer-lamp')) {
    e.stopPropagation();
    const wasOn = LightingModule.isWarmLightOn();
    if (!wasOn) {
      clearTimeout(lampSingleTapTimer);
      lastLampOnTapAt = 0;
      const isNowOn = LightingModule.toggleLamp();
      syncLampCursor();
      if (isNowOn && LightingModule.getPhase() === 'night') {
        spawnCandleFireflies();
      }
      return;
    }

    const now = performance.now();
    if (now - lastLampOnTapAt < 340) {
      clearTimeout(lampSingleTapTimer);
      lastLampOnTapAt = 0;
      LightingModule.toggleLamp();
      syncLampCursor();
    } else {
      lastLampOnTapAt = now;
      clearTimeout(lampSingleTapTimer);
      lampSingleTapTimer = setTimeout(() => {
        lastLampOnTapAt = 0;
        spawnCandleFireflies();
      }, 340);
    }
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
  const plantEl = e.target.closest('.interactive-plant');
  if (plantEl) {
    e.stopPropagation();
    const plantId = plantEl.getAttribute('data-plant-id');
    const today = todayKey();
    if (plantState.date !== today) {
      plantState = { date: today, counts: {} };
    }
    const prevCount = (plantId && plantState.counts[plantId]) || 0;
    const nextCount = Math.min(3, prevCount + 1);
    if (plantId) {
      plantState.counts[plantId] = nextCount;
      savePlantState(plantState);
    }

    plantEl.classList.remove('plant-tap-bounce');
    void plantEl.offsetWidth;
    plantEl.classList.add('plant-tap-bounce');

    if (prevCount < 3 && nextCount === 3) {
      syncPlantBlooms(plantId);
      spawnPollenBurst(e.clientX, e.clientY);
    }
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
