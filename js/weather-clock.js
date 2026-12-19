export const WeatherClock = (() => {
  const CITY_STORE_KEY = 'salottino_city_v1';
  const WEATHER_CACHE_KEY = 'salottino_weather_cache_v1';
  const REFRESH_INTERVAL_MS = 30 * 60 * 1000;

  const DEFAULT_CITY = {
    name: 'Torino',
    admin1: 'Piemonte',
    country: 'Italia',
    latitude: 45.0705,
    longitude: 7.6868
  };

  let onWeatherUpdate = null;
  let city = loadCity();
  let lastWeather = loadCache();
  let clockInterval = null;
  let refreshInterval = null;
  let searchTimer = null;
  let searchAbort = null;
  let isFetching = false;

  function cityKey(c) {
    return `${c.latitude.toFixed(3)},${c.longitude.toFixed(3)}`;
  }

  function loadCity() {
    try {
      const raw = localStorage.getItem(CITY_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          typeof parsed.name === 'string' &&
          Number.isFinite(parsed.latitude) &&
          Number.isFinite(parsed.longitude)
        ) {
          return parsed;
        }
      }
    } catch { /* ignore storage errors */ }
    return { ...DEFAULT_CITY };
  }

  function saveCity(nextCity) {
    city = nextCity;
    try {
      localStorage.setItem(CITY_STORE_KEY, JSON.stringify(city));
    } catch { /* ignore storage errors */ }
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(WEATHER_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.cityKey === cityKey(city)) {
          return parsed;
        }
      }
    } catch { /* ignore storage errors */ }
    return null;
  }

  function saveCache(entry) {
    lastWeather = entry;
    try {
      localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(entry));
    } catch { /* ignore storage errors */ }
  }

  function mapWmoWeather(code) {
    const c = Number(code);
    if (c === 0) return { scene: 'clear', label: 'Sereno', icon: 'sun' };
    if (c === 1) return { scene: 'clear', label: 'Prevalentemente sereno', icon: 'sun-cloud' };
    if (c === 2) return { scene: 'clear', label: 'Parzialmente nuvoloso', icon: 'sun-cloud' };
    if (c === 3) return { scene: 'clear', label: 'Nuvoloso', icon: 'cloud' };
    if (c === 45 || c === 48) return { scene: 'clear', label: 'Nebbia', icon: 'fog' };
    if (c >= 51 && c <= 57) return { scene: 'rain', label: 'Pioggerella', icon: 'rain' };
    if (c >= 61 && c <= 67) return { scene: 'rain', label: 'Pioggia', icon: 'rain' };
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { scene: 'snow', label: 'Neve', icon: 'snow' };
    if (c >= 80 && c <= 82) return { scene: 'rain', label: 'Rovesci', icon: 'rain' };
    if (c >= 95 && c <= 99) return { scene: 'rain', label: 'Temporale', icon: 'storm' };
    return { scene: 'clear', label: 'Sereno', icon: 'sun-cloud' };
  }

  function uvCategory(uv) {
    if (!Number.isFinite(uv)) return { label: '—', level: 'low' };
    if (uv < 3) return { label: 'Basso', level: 'low' };
    if (uv < 6) return { label: 'Moderato', level: 'mod' };
    if (uv < 8) return { label: 'Alto', level: 'high' };
    if (uv < 11) return { label: 'Molto alto', level: 'vhigh' };
    return { label: 'Estremo', level: 'vhigh' };
  }

  function weatherIconSvg(kind, isDay) {
    if (kind === 'sun') {
      if (!isDay) {
        return `<svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M25.5 7.5A12.5 12.5 0 1 0 32.5 27.5 10.5 10.5 0 0 1 25.5 7.5Z" fill="currentColor" opacity="0.9"/>
        </svg>`;
      }
      return `<svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="8.2" fill="currentColor" opacity="0.92"/>
        <g stroke="currentColor" stroke-width="2.1" stroke-linecap="round" opacity="0.72">
          <line x1="20" y1="4.5" x2="20" y2="8"/>
          <line x1="20" y1="32" x2="20" y2="35.5"/>
          <line x1="4.5" y1="20" x2="8" y2="20"/>
          <line x1="32" y1="20" x2="35.5" y2="20"/>
          <line x1="9" y1="9" x2="11.6" y2="11.6"/>
          <line x1="28.4" y1="28.4" x2="31" y2="31"/>
          <line x1="31" y1="9" x2="28.4" y2="11.6"/>
          <line x1="11.6" y1="28.4" x2="9" y2="31"/>
        </g>
      </svg>`;
    }
    if (kind === 'sun-cloud') {
      const body = isDay
        ? `<circle cx="15.5" cy="14.5" r="5.6" fill="currentColor" opacity="0.62"/>`
        : `<path d="M18.2 8.2A6.5 6.5 0 1 0 21.8 18.8 5.4 5.4 0 0 1 18.2 8.2Z" fill="currentColor" opacity="0.6"/>`;
      return `<svg viewBox="0 0 40 40" aria-hidden="true">
        ${body}
        <path d="M13 29.5h15.2a5.8 5.8 0 0 0 .8-11.5 7.4 7.4 0 0 0-14.2-1.8A5.6 5.6 0 0 0 13 29.5Z" fill="currentColor" opacity="0.9"/>
      </svg>`;
    }
    if (kind === 'cloud') {
      return `<svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M11.5 29h17.8a6.2 6.2 0 0 0 .8-12.3 8 8 0 0 0-15.4-1.8A6 6 0 0 0 11.5 29Z" fill="currentColor" opacity="0.88"/>
      </svg>`;
    }
    if (kind === 'fog') {
      return `<svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M12 22h16.5a5.1 5.1 0 0 0 .7-10.1 6.7 6.7 0 0 0-12.8-1.5A4.9 4.9 0 0 0 12 22Z" fill="currentColor" opacity="0.8"/>
        <g stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.6">
          <line x1="9" y1="26.5" x2="31" y2="26.5"/>
          <line x1="12" y1="31" x2="28" y2="31"/>
        </g>
      </svg>`;
    }
    if (kind === 'rain') {
      return `<svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M11.5 24h17.2a5.5 5.5 0 0 0 .7-10.9 7.2 7.2 0 0 0-13.8-1.7A5.4 5.4 0 0 0 11.5 24Z" fill="currentColor" opacity="0.88"/>
        <g stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.78">
          <line x1="14" y1="27.5" x2="12" y2="32.5"/>
          <line x1="21" y1="27.5" x2="19" y2="32.5"/>
          <line x1="28" y1="27.5" x2="26" y2="32.5"/>
        </g>
      </svg>`;
    }
    if (kind === 'storm') {
      return `<svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M11.5 23h17.2a5.5 5.5 0 0 0 .7-10.9 7.2 7.2 0 0 0-13.8-1.7A5.4 5.4 0 0 0 11.5 23Z" fill="currentColor" opacity="0.9"/>
        <path d="M21.5 23.5l-4.2 6.8h4l-1.8 5.2 6.2-8h-4l2-4Z" fill="currentColor" opacity="0.88"/>
      </svg>`;
    }
    // snow
    return `<svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M11.5 23.5h17.2a5.5 5.5 0 0 0 .7-10.9 7.2 7.2 0 0 0-13.8-1.7A5.4 5.4 0 0 0 11.5 23.5Z" fill="currentColor" opacity="0.88"/>
      <g fill="currentColor" opacity="0.85">
        <circle cx="14" cy="29" r="1.9"/>
        <circle cx="20.5" cy="32" r="1.9"/>
        <circle cx="27" cy="29" r="1.9"/>
      </g>
    </svg>`;
  }

  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const timeEl = document.getElementById('clock-time');
    const dateEl = document.getElementById('clock-date');
    const mobileTimeEl = document.getElementById('mobile-clock-time');

    if (timeEl) timeEl.textContent = `${hh}:${mm}`;
    if (mobileTimeEl) mobileTimeEl.textContent = `${hh}:${mm}`;

    if (dateEl) {
      const formatted = new Intl.DateTimeFormat('it-IT', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      }).format(now);
      dateEl.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
    }
  }

  function renderWeather(entry, statusNote = null) {
    const tempEl = document.getElementById('wx-temp');
    const descEl = document.getElementById('wx-desc');
    const uvEl = document.getElementById('wx-uv');
    const iconEl = document.getElementById('wx-icon');
    const cityLabelEl = document.getElementById('city-label');
    const updatedEl = document.getElementById('wx-updated');

    const mTempEl = document.getElementById('mobile-wx-temp');
    const mUvEl = document.getElementById('mobile-wx-uv');
    const mIconEl = document.getElementById('mobile-wx-icon');
    const mCityEl = document.getElementById('mobile-city-label');

    if (cityLabelEl) cityLabelEl.textContent = city.name;
    if (mCityEl) mCityEl.textContent = city.name;

    if (!entry) {
      if (tempEl) tempEl.textContent = '--°';
      if (mTempEl) mTempEl.textContent = '--°';
      if (descEl) descEl.textContent = statusNote || 'Meteo in aggiornamento';
      if (uvEl) uvEl.textContent = 'UV —';
      if (mUvEl) mUvEl.textContent = 'UV —';
      if (iconEl) iconEl.innerHTML = weatherIconSvg('sun-cloud', true);
      if (mIconEl) mIconEl.innerHTML = weatherIconSvg('sun-cloud', true);
      if (updatedEl) updatedEl.textContent = '';
      return;
    }

    const tempStr = `${Math.round(entry.tempC)}°`;
    const uvRounded = Number.isFinite(entry.uvIndex) ? Math.round(entry.uvIndex) : null;
    const uvInfo = uvCategory(uvRounded);
    const uvStr = uvRounded === null ? 'UV —' : `UV ${uvRounded} · ${uvInfo.label}`;
    const mUvStr = uvRounded === null ? 'UV —' : `UV ${uvRounded}`;
    const iconMarkup = weatherIconSvg(entry.icon, entry.isDay !== 0);

    if (tempEl) tempEl.textContent = tempStr;
    if (mTempEl) mTempEl.textContent = tempStr;
    if (descEl) descEl.textContent = entry.label;
    if (uvEl) {
      uvEl.textContent = uvStr;
      uvEl.dataset.level = uvInfo.level;
    }
    if (mUvEl) mUvEl.textContent = mUvStr;
    if (iconEl) iconEl.innerHTML = iconMarkup;
    if (mIconEl) mIconEl.innerHTML = iconMarkup;

    if (updatedEl) {
      if (statusNote) {
        updatedEl.textContent = statusNote;
      } else if (entry.fetchedAt) {
        const d = new Date(entry.fetchedAt);
        const h = String(d.getHours()).padStart(2, '0');
        const m = String(d.getMinutes()).padStart(2, '0');
        updatedEl.textContent = `Aggiornato alle ${h}:${m}`;
      }
    }
  }

  async function fetchWeather(force = false) {
    if (isFetching) return;
    const key = cityKey(city);
    if (!force && lastWeather && lastWeather.cityKey === key) {
      const age = Date.now() - (lastWeather.fetchedAt || 0);
      if (age < REFRESH_INTERVAL_MS) {
        renderWeather(lastWeather);
        if (onWeatherUpdate) onWeatherUpdate(lastWeather.sceneWeather, false);
        return;
      }
    }

    isFetching = true;
    const refreshBtn = document.getElementById('wx-refresh-btn');
    if (refreshBtn) refreshBtn.classList.add('is-loading');

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(city.latitude)}&longitude=${encodeURIComponent(city.longitude)}&current=temperature_2m,weather_code,is_day&hourly=uv_index&forecast_days=1&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const current = data && data.current;
      if (!current) throw new Error('Dati meteo mancanti');

      // Match current local hour in hourly.uv_index
      let uvValue = null;
      if (data.hourly && Array.isArray(data.hourly.time) && Array.isArray(data.hourly.uv_index)) {
        const currentHourPrefix = typeof current.time === 'string' ? current.time.slice(0, 13) : '';
        let idx = data.hourly.time.findIndex((t) => typeof t === 'string' && t.slice(0, 13) === currentHourPrefix);
        if (idx === -1) idx = 0;
        const candidate = data.hourly.uv_index[idx];
        if (Number.isFinite(candidate)) uvValue = candidate;
      }

      const mapped = mapWmoWeather(current.weather_code);
      const entry = {
        cityKey: key,
        tempC: current.temperature_2m,
        wmoCode: current.weather_code,
        isDay: current.is_day,
        uvIndex: uvValue,
        sceneWeather: mapped.scene,
        label: mapped.label,
        icon: mapped.icon,
        fetchedAt: Date.now()
      };

      saveCache(entry);
      renderWeather(entry);
      if (onWeatherUpdate) onWeatherUpdate(entry.sceneWeather, true);
    } catch {
      renderWeather(lastWeather, lastWeather ? 'Dati salvati offline' : 'Meteo non disponibile');
    } finally {
      isFetching = false;
      if (refreshBtn) refreshBtn.classList.remove('is-loading');
    }
  }

  function escapeText(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function bindCityPicker() {
    const popover = document.getElementById('city-popover');
    const input = document.getElementById('city-search-input');
    const resultsEl = document.getElementById('city-search-results');
    const openBtns = [
      document.getElementById('city-trigger'),
      document.getElementById('mobile-city-trigger')
    ].filter(Boolean);
    const closeBtn = document.getElementById('city-close-btn');
    const refreshBtn = document.getElementById('wx-refresh-btn');

    if (!popover || !input || !resultsEl) return;

    const closePicker = () => {
      popover.hidden = true;
      resultsEl.innerHTML = '';
      if (searchAbort) searchAbort.abort();
    };

    const openPicker = () => {
      popover.hidden = false;
      input.value = '';
      resultsEl.innerHTML = `<div class="city-hint">Scrivi almeno 2 lettere per cercare una città</div>`;
      setTimeout(() => input.focus(), 20);
    };

    openBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (popover.hidden) openPicker();
        else closePicker();
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closePicker();
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fetchWeather(true);
      });
    }

    popover.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', () => {
      if (!popover.hidden) closePicker();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !popover.hidden) closePicker();
    });

    input.addEventListener('input', () => {
      clearTimeout(searchTimer);
      if (searchAbort) searchAbort.abort();
      const q = input.value.trim();
      if (q.length < 2) {
        resultsEl.innerHTML = `<div class="city-hint">Scrivi almeno 2 lettere per cercare una città</div>`;
        return;
      }

      resultsEl.innerHTML = `<div class="city-hint">Ricerca in corso…</div>`;
      searchTimer = setTimeout(async () => {
        const controller = new AbortController();
        searchAbort = controller;
        try {
          const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=it&format=json`;
          const res = await fetch(url, { signal: controller.signal });
          if (!res.ok) throw new Error('search failed');
          const data = await res.json();
          const list = Array.isArray(data.results) ? data.results : [];
          if (list.length === 0) {
            resultsEl.innerHTML = `<div class="city-hint">Nessuna città trovata</div>`;
            return;
          }
          resultsEl.innerHTML = list.map((item, idx) => {
            const sub = [item.admin1, item.country].filter(Boolean).join(', ');
            return `<button type="button" class="city-option" data-idx="${idx}">
              <span class="city-option-name">${escapeText(item.name)}</span>
              ${sub ? `<span class="city-option-sub">${escapeText(sub)}</span>` : ''}
            </button>`;
          }).join('');

          resultsEl.querySelectorAll('.city-option').forEach((btn) => {
            btn.addEventListener('click', () => {
              const item = list[Number(btn.dataset.idx)];
              if (!item) return;
              saveCity({
                name: item.name,
                admin1: item.admin1 || '',
                country: item.country || '',
                latitude: item.latitude,
                longitude: item.longitude
              });
              lastWeather = null;
              closePicker();
              renderWeather(null, 'Aggiornamento…');
              fetchWeather(true);
            });
          });
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          resultsEl.innerHTML = `<div class="city-hint">Impossibile cercare ora</div>`;
        }
      }, 280);
    });
  }

  function init({ onWeather } = {}) {
    onWeatherUpdate = onWeather || null;
    updateClock();
    renderWeather(lastWeather);
    bindCityPicker();
    fetchWeather(false);

    clearInterval(clockInterval);
    clockInterval = setInterval(updateClock, 1000);

    clearInterval(refreshInterval);
    refreshInterval = setInterval(() => fetchWeather(false), 10 * 60 * 1000);
  }

  return { init, refresh: () => fetchWeather(true), getCity: () => ({ ...city }) };
})();
