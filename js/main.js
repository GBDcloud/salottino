import { LightingModule } from './lighting.js';
import { RoomRenderer } from './room-renderer.js';
import { PlantsRenderer } from './plants-renderer.js';
import { CatsEngine } from './cats-engine.js';
import { WeatherClock } from './weather-clock.js';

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

/* Window birds (daytime): alternating between distant gliding pair and a little sill sparrow */
let birdVisitCount = 0;
function spawnWindowBird() {
  if (LightingModule.getPhase() !== 'day') return;
  const ambientLayer = document.getElementById('window-ambient-fx');
  birdVisitCount += 1;
  CatsEngine.reactToBird();

  if (birdVisitCount % 2 === 1 && butterflyLayer) {
    const bird = document.createElementNS(SVG_NS, 'g');
    bird.classList.add('sill-bird-anim');
    bird.innerHTML = `
      <ellipse cx="0" cy="-6" rx="7.2" ry="5.6" fill="#7d6759" />
      <ellipse cx="1.5" cy="-5" rx="4.6" ry="3.8" fill="#d9cbbd" />
      <path d="M-6 -6 L-12 -10 L-10 -4 Z" fill="#5e4c41" />
      <g class="sill-bird-head">
        <circle cx="5.2" cy="-11.5" r="4.2" fill="#8c7464" />
        <path d="M8.8 -11.5 L12.5 -10.5 L8.8 -9.3 Z" fill="#e6b05c" />
        <circle cx="6.2" cy="-12.1" r="0.85" fill="#1e1a18" />
      </g>
      <path d="M-1.5 -1 L-1.5 2 M2.2 -1 L2.2 2" stroke="#5e4c41" stroke-width="1.1" stroke-linecap="round" />
      <text class="sill-bird-note" x="0" y="0" font-size="9.5" fill="#fff7e2">♪</text>
    `;
    butterflyLayer.appendChild(bird);
    setTimeout(() => bird.remove(), 5800);
  } else if (ambientLayer) {
    for (let i = 0; i < 2; i++) {
      const b = document.createElementNS(SVG_NS, 'g');
      b.classList.add('sky-bird-anim');
      b.style.setProperty('--by', `${174 + i * 20}px`);
      b.style.setProperty('--bs', i === 0 ? '1' : '0.78');
      b.style.setProperty('--bdur', `${5.0 + i * 0.7}s`);
      b.style.animationDelay = `${i * 0.45}s`;
      b.innerHTML = `<path class="sky-bird-wing" d="M-7 0 Q-3 -4.5 0 -1 Q3 -4.5 7 0" fill="none" stroke="#4f6473" stroke-width="1.45" stroke-linecap="round" />`;
      ambientLayer.appendChild(b);
      setTimeout(() => b.remove(), 6600);
    }
  }
}

/* Delicate night moth orbiting the warm floor lamp shade when ON */
function spawnLampMoth() {
  if (LightingModule.getPhase() !== 'night' || !LightingModule.isWarmLightOn() || !butterflyLayer) return;
  CatsEngine.reactToMoth();
  const moth = document.createElementNS(SVG_NS, 'g');
  moth.classList.add('moth-anim');
  moth.innerHTML = `
    <ellipse cx="0" cy="0" rx="6" ry="5" fill="#ffe6a8" opacity="0.24" />
    <ellipse class="moth-wing" cx="-2.8" cy="-0.6" rx="3.2" ry="2.2" fill="#f5e6c8" />
    <ellipse class="moth-wing" cx="2.8" cy="-0.6" rx="3.2" ry="2.2" fill="#e8d2ab" />
    <line x1="0" y1="-2.2" x2="0" y2="2.2" stroke="#6b5642" stroke-width="1" stroke-linecap="round" />
  `;
  butterflyLayer.appendChild(moth);
  setTimeout(() => moth.remove(), 6000);
}

/* Outside drifting leaves and petals triggered by gentle breeze gusts */
function spawnWindLeaves() {
  const ambientLayer = document.getElementById('window-ambient-fx');
  if (!ambientLayer) return;
  const phase = LightingModule.getPhase();
  const palette = phase === 'night'
    ? ['#7a8f7b', '#a8968f', '#899ca6']
    : ['#97b584', '#e8c49c', '#f2c4c0', '#d4a36a'];
  const count = 5;
  for (let i = 0; i < count; i++) {
    const isPetal = i % 2 === 1;
    const leaf = document.createElementNS(SVG_NS, 'g');
    leaf.classList.add('wind-leaf-anim');
    leaf.style.setProperty('--ly', `${144 + Math.random() * 112}px`);
    leaf.style.setProperty('--lr', `${110 + Math.round(Math.random() * 110)}deg`);
    leaf.style.setProperty('--ldur', `${4.0 + Math.random() * 1.8}s`);
    leaf.style.setProperty('--ldelay', `${(i * 0.42).toFixed(2)}s`);
    const fill = palette[i % palette.length];
    leaf.innerHTML = isPetal
      ? `<ellipse cx="0" cy="0" rx="3.6" ry="2.1" fill="${fill}" opacity="0.92" />`
      : `<path d="M-4.5 0 Q0 -3.2 4.5 0 Q0 3.2 -4.5 0 Z" fill="${fill}" opacity="0.9" />`;
    ambientLayer.appendChild(leaf);
    setTimeout(() => leaf.remove(), 8200);
  }
}

/* Periodic gentle breeze gust for curtains, plants, and outside leaves/petals */
function scheduleGentleBreeze(delayMs = 14000) {
  setTimeout(() => {
    const winGroup = document.getElementById('window-group');
    if (winGroup) winGroup.classList.add('gentle-breeze');
    if (plantsLayer) plantsLayer.classList.add('gentle-breeze');
    spawnWindLeaves();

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

if (document.getElementById('clock-time')) {
  WeatherClock.init({
    onWeather: (sceneWeather, force) => {
      LightingModule.setWeather(sceneWeather, force);
      syncLampCursor();
    }
  });
}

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
    }
  }
});

setInterval(spawnDayButterfly, 60000);
setTimeout(spawnDayButterfly, 9000);
setInterval(spawnWindowBird, 75000);
setTimeout(spawnWindowBird, 18000);
setInterval(spawnLampMoth, 48000);
setTimeout(spawnLampMoth, 12000);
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
