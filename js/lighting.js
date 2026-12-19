export const LightingModule = (() => {
  const PALETTES = {
    dawn: {
      label: 'Alba', bodyClass: 'phase-dawn',
      wall1: '#f0cfc6', wall2: '#e2b9b2', wall3: '#cfa09c',
      sky1: '#d99aa8', sky2: '#f2c1b6', sky3: '#fce4d4',
      city: '#967c8c', cityLights: '0.25', trees: '#6f7368',
      beamColor: '#ffd4b8', beamOpacity: '0.28',
      sunOpacity: '0.72', sunX: 248, sunY: 256, sunScale: 0.88,
      sunCore: '#fff3e6', sunMid: '#f7b8a0', sunHalo: '#ffd3be',
      horizonColor: '#ffc8b3', horizonOpacity: '0.58',
      cloudsOpacity: '0.46', nightOpacity: '0',
      lampGlow: '0.2', lampShade: '#f5dec2', candlesOn: '0.35',
      eveningColor: '#5c3442', eveningTint: '0.09', dustOpacity: '0.58',
      shadowDx: '-3px', shadowDy: '7px', shadowOpacity: '0.24'
    },
    day: {
      label: 'Giorno', bodyClass: 'phase-day',
      wall1: '#f2e3d0', wall2: '#e5d0b7', wall3: '#d4b99b',
      sky1: '#7ec4eb', sky2: '#bfe2f5', sky3: '#e8f4fa',
      city: '#7c96a6', cityLights: '0', trees: '#5e8068',
      beamColor: '#fff4cc', beamOpacity: '0.34',
      sunOpacity: '0.88', sunX: 314, sunY: 176, sunScale: 0.96,
      sunCore: '#fffdf2', sunMid: '#ffe9a3', sunHalo: '#fff2c2',
      horizonColor: '#f5fbff', horizonOpacity: '0.35',
      cloudsOpacity: '0.54', nightOpacity: '0',
      lampGlow: '0', lampShade: '#f0e1c6', candlesOn: '0',
      eveningColor: '#181b2e', eveningTint: '0', dustOpacity: '0.68',
      shadowDx: '0px', shadowDy: '8px', shadowOpacity: '0.22'
    },
    sunset: {
      label: 'Tramonto', bodyClass: 'phase-sunset',
      wall1: '#e8bfa0', wall2: '#d4a182', wall3: '#b88268',
      sky1: '#7d5673', sky2: '#d97c62', sky3: '#f7c58c',
      city: '#6e4c54', cityLights: '0.7', trees: '#4a4740',
      beamColor: '#ffb570', beamOpacity: '0.36',
      sunOpacity: '0.74', sunX: 278, sunY: 266, sunScale: 0.9,
      sunCore: '#ffedd4', sunMid: '#f59c6b', sunHalo: '#ffae78',
      horizonColor: '#ffa86e', horizonOpacity: '0.62',
      cloudsOpacity: '0.4', nightOpacity: '0.2',
      lampGlow: '0.86', lampShade: '#ffe2a6', candlesOn: '1',
      eveningColor: '#4f2020', eveningTint: '0.2', dustOpacity: '0.78',
      shadowDx: '4px', shadowDy: '9px', shadowOpacity: '0.28'
    },
    night: {
      label: 'Notte', bodyClass: 'phase-night',
      wall1: '#595869', wall2: '#484757', wall3: '#383745',
      sky1: '#12182b', sky2: '#202b47', sky3: '#313f63',
      city: '#1a2033', cityLights: '1', trees: '#1c2624',
      beamColor: '#9eb8f0', beamOpacity: '0.14',
      sunOpacity: '0', sunX: 278, sunY: 290, sunScale: 0.85,
      sunCore: '#fff3e0', sunMid: '#f59c6b', sunHalo: '#ffae78',
      horizonColor: '#253252', horizonOpacity: '0.2',
      cloudsOpacity: '0.12', nightOpacity: '1',
      lampGlow: '0.78', lampShade: '#ffebc2', candlesOn: '1',
      eveningColor: '#0e1121', eveningTint: '0.34', dustOpacity: '0.28',
      shadowDx: '2px', shadowDy: '6px', shadowOpacity: '0.34'
    }
  };

  const MODES = ['auto', 'dawn', 'day', 'sunset', 'night'];
  const SNOW_MODES = ['day', 'night'];
  const WEATHER_ORDER = ['clear', 'rain', 'snow'];
  const WEATHER_LABELS = { clear: 'Sereno', rain: 'Pioggia', snow: 'Neve' };

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function dailyWeatherForKey(dateKey, phase) {
    // Deterministic hash per calendar day so each day gets a different weather
    let h = 2166136261;
    for (let i = 0; i < dateKey.length; i++) {
      h ^= dateKey.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const r = ((h >>> 0) % 100) / 100;
    const pool = phase === 'day'
      ? (r < 0.45 ? 'clear' : r < 0.72 ? 'rain' : 'snow')
      : (r < 0.48 ? 'clear' : r < 0.76 ? 'rain' : 'snow');
    return pool;
  }

  let mode = 'auto';
  let lastWeatherDay = todayKey();
  let weather = dailyWeatherForKey(lastWeatherDay, phaseFromHour(new Date().getHours()));
  let weatherAuto = true;
  let lampManual = null;
  let candleStates = { window: null, shelf: null, table: null };

  const THEME_COLORS = {
    dawn: '#3b2a33',
    day: '#262220',
    sunset: '#2d1b22',
    night: '#0f111c'
  };

  function phaseFromHour(hour) {
    if (hour >= 5 && hour < 8) return 'dawn';
    if (hour >= 8 && hour < 17) return 'day';
    if (hour >= 17 && hour < 20) return 'sunset';
    return 'night';
  }

  function getPhase() {
    return mode === 'auto' ? phaseFromHour(new Date().getHours()) : mode;
  }

  function enforceWeatherConstraints() {
    let phase = getPhase();
    if ((weather === 'rain' || weather === 'snow') && phase !== 'day' && phase !== 'night') {
      mode = 'day';
      phase = 'day';
    }
    return phase;
  }

  function setAttr(id, attr, val) {
    const el = document.getElementById(id);
    if (el) el.setAttribute(attr, val);
  }

  function apply() {
    // Automatically pick a new random weather whenever the calendar day rolls over
    const key = todayKey();
    if (key !== lastWeatherDay) {
      lastWeatherDay = key;
      if (!weatherAuto) {
        weather = dailyWeatherForKey(key, getPhase());
      }
    }

    const phase = enforceWeatherConstraints();
    const p = PALETTES[phase];
    const root = document.documentElement;

    const isRain = weather === 'rain' && (phase === 'day' || phase === 'night');
    const isSnow = weather === 'snow' && (phase === 'day' || phase === 'night');

    let sunOpacity = p.sunOpacity;
    let beamOpacity = p.beamOpacity;
    let sky1 = p.sky1;
    let sky2 = p.sky2;
    let sky3 = p.sky3;
    let cloudsOpacity = p.cloudsOpacity;

    if (isRain) {
      sunOpacity = '0';
      if (phase === 'night') {
        beamOpacity = '0.09';
        sky1 = '#0b101d';
        sky2 = '#151f33';
        sky3 = '#23304a';
        cloudsOpacity = '0.45';
      } else {
        beamOpacity = '0.08';
        sky1 = '#6d8294';
        sky2 = '#96aab8';
        sky3 = '#c5d3de';
        cloudsOpacity = '0.95';
      }
    } else if (isSnow) {
      sunOpacity = '0';
      beamOpacity = phase === 'night' ? '0.16' : '0.12';
      if (phase === 'day') {
        sky1 = '#9ab7cc';
        sky2 = '#c9dceb';
        sky3 = '#eef5fa';
        cloudsOpacity = '0.92';
      }
    }

    document.body.classList.remove('phase-dawn', 'phase-day', 'phase-sunset', 'phase-night');
    document.body.classList.add(p.bodyClass);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta && THEME_COLORS[phase]) themeMeta.setAttribute('content', THEME_COLORS[phase]);
    root.style.setProperty('--shadow-dir-x', p.shadowDx);
    root.style.setProperty('--shadow-dir-y', p.shadowDy);
    root.style.setProperty('--shadow-opacity', p.shadowOpacity);
    root.style.setProperty('--rim-color', p.beamColor);
    root.style.setProperty('--rim-opacity', phase === 'night' ? '0.42' : '0.72');
    root.style.setProperty('--candle-strength', p.candlesOn);
    root.style.setProperty('--lamp-strength', p.lampGlow);
    root.style.setProperty('--evening-tint-color', p.eveningColor);
    root.style.setProperty('--evening-tint-opacity', p.eveningTint);

    const labelEl = document.getElementById('light-label');
    if (labelEl) labelEl.textContent = mode === 'auto' ? `Auto · ${p.label}` : p.label;

    const wLabelEl = document.getElementById('weather-label');
    if (wLabelEl) wLabelEl.textContent = WEATHER_LABELS[weather] || 'Sereno';

    const winGroup = document.getElementById('window-group');
    if (winGroup) {
      winGroup.classList.remove('weather-clear', 'weather-rain', 'weather-snow');
      winGroup.classList.add(`weather-${weather}`);
    }

    setAttr('wall-stop-1', 'stop-color', p.wall1);
    setAttr('wall-stop-2', 'stop-color', p.wall2);
    setAttr('wall-stop-3', 'stop-color', p.wall3);
    setAttr('sky-stop-1', 'stop-color', sky1);
    setAttr('sky-stop-2', 'stop-color', sky2);
    setAttr('sky-stop-3', 'stop-color', sky3);
    setAttr('window-city', 'fill', p.city);
    setAttr('city-lights', 'opacity', p.cityLights);
    setAttr('window-trees', 'fill', isSnow ? '#d8e4ec' : p.trees);
    setAttr('beam-stop-1', 'stop-color', p.beamColor);
    setAttr('beam-stop-1', 'stop-opacity', beamOpacity);
    setAttr('beam-stop-2', 'stop-color', p.beamColor);
    setAttr('window-sun', 'opacity', sunOpacity);
    setAttr('window-sun', 'transform', `translate(${p.sunX}, ${p.sunY}) scale(${p.sunScale})`);
    setAttr('sun-core-stop', 'stop-color', p.sunCore);
    setAttr('sun-mid-stop', 'stop-color', p.sunMid);
    setAttr('sun-edge-stop', 'stop-color', p.sunMid);
    setAttr('sun-halo-stop', 'stop-color', p.sunHalo);
    setAttr('sun-halo-mid', 'stop-color', p.sunHalo);
    setAttr('horizon-stop-1', 'stop-color', p.horizonColor);
    setAttr('horizon-stop-2', 'stop-color', p.horizonColor);
    setAttr('horizon-glow', 'opacity', (isRain || isSnow) ? '0.2' : p.horizonOpacity);
    setAttr('window-clouds', 'opacity', cloudsOpacity);
    setAttr('night-sky-details', 'opacity', (isRain && phase === 'night') ? '0.28' : p.nightOpacity);

    // Narrower, softer cozy lamp glow pool at night (respects manual toggle in any phase)
    const effectiveLamp = lampManual === false
      ? '0'
      : (lampManual === true ? (phase === 'night' ? '0.78' : '0.82') : p.lampGlow);
    const effectiveShade = lampManual === false
      ? '#d8cab8'
      : (lampManual === true ? '#ffebc2' : p.lampShade);
    root.style.setProperty('--lamp-strength', effectiveLamp);
    setAttr('lamp-glow', 'opacity', effectiveLamp);
    if (phase === 'night') {
      setAttr('lamp-glow', 'cy', '94');
      setAttr('lamp-glow', 'rx', '105');
      setAttr('lamp-glow', 'ry', '132');
    } else {
      setAttr('lamp-glow', 'cy', '102');
      setAttr('lamp-glow', 'rx', '116');
      setAttr('lamp-glow', 'ry', '148');
    }
    setAttr('lamp-shade', 'fill', effectiveShade);
    setAttr('evening-tint', 'fill', p.eveningColor);
    setAttr('evening-tint', 'opacity', p.eveningTint);
    setAttr('dust-group', 'opacity', isRain ? '0.15' : p.dustOpacity);
    setAttr('rim-stop-1', 'stop-color', p.beamColor);
    setAttr('rim-stop-1', 'stop-opacity', phase === 'night' ? '0.42' : '0.72');

    // Individual candle ON/OFF overrides
    document.querySelectorAll('.interactive-candle').forEach((candle) => {
      const key = candle.getAttribute('data-candle');
      const override = key ? candleStates[key] : null;
      const strength = override === false ? '0' : (override === true ? '1' : p.candlesOn);
      candle.querySelectorAll('.candle-flame, .candle-glow').forEach((el) => {
        el.setAttribute('opacity', strength);
      });
    });

    setAttr('window-frost', 'opacity', (isSnow && phase === 'night') ? '0.88' : '0');
    setAttr('night-street-reflection', 'opacity', phase === 'night' ? '1' : '0');
  }

  function setNightRefugeDim(isDimmed) {
    const styles = getComputedStyle(document.documentElement);
    const baseLamp = parseFloat(styles.getPropertyValue('--lamp-strength')) || 0;
    const baseCandle = parseFloat(styles.getPropertyValue('--candle-strength')) || 0;

    setAttr('lamp-glow', 'opacity', isDimmed ? (baseLamp * 0.45).toFixed(2) : String(baseLamp));
    document.querySelectorAll('.interactive-candle').forEach((candle) => {
      const key = candle.getAttribute('data-candle');
      const override = key ? candleStates[key] : null;
      const cBase = override === false ? 0 : (override === true ? 1 : baseCandle);
      candle.querySelectorAll('.candle-glow').forEach((el) => {
        el.setAttribute('opacity', isDimmed ? (cBase * 0.55).toFixed(2) : String(cBase));
      });
    });
  }

  function toggleLamp() {
    const phase = getPhase();
    const isCurrentlyOn = lampManual !== null
      ? lampManual
      : parseFloat(PALETTES[phase].lampGlow) > 0.25;
    lampManual = !isCurrentlyOn;
    apply();
    return lampManual;
  }

  function toggleCandle(key) {
    if (!Object.prototype.hasOwnProperty.call(candleStates, key)) return false;
    const phase = getPhase();
    const isCurrentlyOn = candleStates[key] !== null
      ? candleStates[key]
      : parseFloat(PALETTES[phase].candlesOn) > 0.1;
    candleStates[key] = !isCurrentlyOn;
    apply();
    return candleStates[key];
  }

  function cyclePhase() {
    lampManual = null;
    candleStates = { window: null, shelf: null, table: null };
    if (weather === 'snow' || weather === 'rain') {
      const idx = SNOW_MODES.indexOf(getPhase());
      mode = SNOW_MODES[(idx + 1) % SNOW_MODES.length];
    } else {
      mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    }
    apply();
  }

  function cycleWeather() {
    weatherAuto = false;
    weather = WEATHER_ORDER[(WEATHER_ORDER.indexOf(weather) + 1) % WEATHER_ORDER.length];
    if (weather === 'rain' || weather === 'snow') {
      const cur = getPhase();
      if (cur !== 'day' && cur !== 'night') mode = 'day';
    }
    apply();
  }

  function setWeather(nextWeather, force = false) {
    if (!WEATHER_ORDER.includes(nextWeather)) return;
    if (!weatherAuto && !force) return;
    weatherAuto = true;
    weather = nextWeather;
    apply();
  }

  function isWarmLightOn() {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lamp-strength')) > 0.25;
  }

  return { apply, cyclePhase, cycleWeather, setWeather, getPhase, isWarmLightOn, setNightRefugeDim, toggleLamp, toggleCandle };
})();
