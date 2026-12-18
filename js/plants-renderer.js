export const PlantsRenderer = (() => {
  function flowerBlossom(x, y, r, petalColor, centerColor, rot = 0) {
    const p1 = (r * 1.18).toFixed(2);
    const p2 = (r * 0.96).toFixed(2);
    return `
      <g transform="translate(${x}, ${y}) rotate(${rot})">
        <ellipse cx="0" cy="${-p1}" rx="${(r * 0.78).toFixed(2)}" ry="${p2}" fill="${petalColor}" />
        <ellipse cx="${p1}" cy="0" rx="${p2}" ry="${(r * 0.78).toFixed(2)}" fill="${petalColor}" />
        <ellipse cx="0" cy="${p1}" rx="${(r * 0.78).toFixed(2)}" ry="${p2}" fill="${petalColor}" />
        <ellipse cx="${-p1}" cy="0" rx="${p2}" ry="${(r * 0.78).toFixed(2)}" fill="${petalColor}" />
        <ellipse cx="${(r * 0.82).toFixed(2)}" cy="${(-r * 0.82).toFixed(2)}" rx="${(r * 0.68).toFixed(2)}" ry="${(r * 0.88).toFixed(2)}" fill="${petalColor}" transform="rotate(45 ${(r * 0.82).toFixed(2)} ${(-r * 0.82).toFixed(2)})" />
        <ellipse cx="${(r * 0.82).toFixed(2)}" cy="${(r * 0.82).toFixed(2)}" rx="${(r * 0.68).toFixed(2)}" ry="${(r * 0.88).toFixed(2)}" fill="${petalColor}" transform="rotate(-45 ${(r * 0.82).toFixed(2)} ${(r * 0.82).toFixed(2)})" />
        <circle cx="0" cy="0" r="${(r * 0.74).toFixed(2)}" fill="${centerColor}" />
      </g>
    `;
  }

  function miniBloom(id, x, y, r, petalColor, centerColor, rot = 0) {
    return `<g class="plant-bloom-slot" data-bloom-for="${id}" opacity="0">${flowerBlossom(x, y, r, petalColor, centerColor, rot)}</g>`;
  }

  function pottedFlower(x, y, scale, potColor, petalColor, centerColor, swayClass = 'bush-sway-a', plantId = '') {
    const attr = plantId ? `class="interactive-plant" data-plant-id="${plantId}"` : '';
    return `
      <g ${attr} transform="translate(${x}, ${y}) scale(${scale})" filter="url(#shadow-sm)">
        <ellipse cx="0" cy="1" rx="14" ry="3.2" fill="#2b190f" opacity="0.22" />
        <g class="${swayClass}" style="transform-origin:0px -18px;">
          <g stroke="#5b8455" stroke-width="2" stroke-linecap="round" fill="none">
            <path d="M-3 -18 Q-10 -32 -12 -43" />
            <path d="M0 -18 Q-1 -35 0 -48" />
            <path d="M3 -18 Q10 -32 12 -42" />
          </g>
          <ellipse cx="-8" cy="-29" rx="4.2" ry="2.1" fill="#6f9e67" transform="rotate(-26 -8 -29)" />
          <ellipse cx="8" cy="-28" rx="4.2" ry="2.1" fill="#5b8954" transform="rotate(24 8 -28)" />
          ${flowerBlossom(-12, -44, 3.2, petalColor, centerColor, 12)}
          ${flowerBlossom(0, -49, 3.6, '#fff8ee', centerColor, 0)}
          ${flowerBlossom(12, -43, 3.1, petalColor, centerColor, -18)}
          ${plantId ? miniBloom(plantId, -5, -56, 3.8, '#ffcbc0', '#ffe382', 14) : ''}
        </g>
        <path d="M-11 0 L-9 -19 L9 -19 L11 0 Z" fill="${potColor}" />
        <rect x="-12.5" y="-22" width="25" height="4.8" rx="2.4" fill="#e59b78" opacity="0.88" />
      </g>
    `;
  }

  function heartLeaf(x, y, rot, scale = 1, tone = 'mid') {
    const fills = {
      dark:  { base: '#627c60', light: '#738e6f', vein: '#91a886' },
      mid:   { base: '#75906a', light: '#8aa37c', vein: '#adc09a' },
      light: { base: '#96ae83', light: '#aec196', vein: '#ccd9b6' }
    };
    const f = fills[tone] || fills.mid;
    return `
      <g transform="translate(${x}, ${y}) rotate(${rot}) scale(${scale})">
        <path d="M0 0 C-7.5 -2 -10.5 7 0 16 C10.5 7 7.5 -2 0 0 Z" fill="${f.base}" />
        <path d="M0 0 C-7.5 -2 -10.5 7 0 16 Z" fill="${f.light}" opacity="0.65" />
        <path d="M0 1.4 Q-0.6 7.5 0 14.5" fill="none" stroke="${f.vein}" stroke-width="0.95" stroke-linecap="round" opacity="0.72" />
      </g>
    `;
  }

  function softTerracottaPot(botW, topW, h, rimW, rimH) {
    return `
      <path d="M${-botW} 0 L${-topW} ${-h} L${topW} ${-h} L${botW} 0 C${botW * 0.55} 2.8 ${-botW * 0.55} 2.8 ${-botW} 0 Z" fill="url(#pot-terra-soft)" />
      <path d="M${topW * 0.28} ${-h} L${topW} ${-h} L${botW} 0 C${botW * 0.72} 1.4 ${botW * 0.45} 2 ${botW * 0.22} 2.2 Z" fill="#8e4a28" opacity="0.22" />
      <ellipse cx="0" cy="${-h - rimH + 2.5}" rx="${rimW - 2.5}" ry="${(rimH * 0.52).toFixed(1)}" fill="url(#pot-soil-soft)" />
      <path d="M${-rimW} ${-h - rimH + 2.5} C${-rimW} ${-h - rimH - 2.6} ${rimW} ${-h - rimH - 2.6} ${rimW} ${-h - rimH + 2.5} L${rimW - 1.2} ${-h + 1.5} C${rimW - 1.5} ${-h + 4.4} ${-rimW + 1.5} ${-h + 4.4} ${-rimW + 1.2} ${-h + 1.5} Z" fill="url(#pot-rim-soft)" />
      <ellipse cx="0" cy="${-h - rimH + 2.2}" rx="${rimW - 3.6}" ry="${(rimH * 0.36).toFixed(1)}" fill="url(#pot-soil-soft)" />
      <path d="M${-topW + 4} ${-h + 4} L${-botW + 3.5} -4" stroke="#f2bfa0" stroke-width="2" stroke-linecap="round" opacity="0.28" />
      <path d="M${-rimW + 3} ${-h + 1.5} Q0 ${-h + 4.2} ${rimW - 3} ${-h + 1.5}" fill="none" stroke="#854323" stroke-width="1.4" opacity="0.24" />
    `;
  }

  function snakeLeaf(id, d, edgeColor, innerColor, bands) {
    const bandPaths = bands.map(([y, w, dy]) =>
      `<path d="M${(-w).toFixed(1)} ${y} Q${(-w * 0.35).toFixed(1)} ${(y - dy).toFixed(1)} 0 ${(y + dy * 0.5).toFixed(1)} Q${(w * 0.4).toFixed(1)} ${(y + dy * 1.1).toFixed(1)} ${w.toFixed(1)} ${y}" fill="none" stroke="#4f694b" stroke-width="3.4" stroke-linecap="round" opacity="0.46" />`
    ).join('');
    return `
      <g>
        <clipPath id="${id}"><path d="${d}" /></clipPath>
        <g clip-path="url(#${id})">
          <path d="${d}" fill="${innerColor}" />
          ${bandPaths}
          <path d="${d}" fill="none" stroke="${edgeColor}" stroke-width="4.4" stroke-linejoin="round" opacity="0.92" />
        </g>
        <path d="${d}" fill="none" stroke="#b9c89f" stroke-width="0.9" stroke-linejoin="round" opacity="0.55" />
      </g>
    `;
  }

  function renderPothos(x, y) {
    return `
      <g class="interactive-plant" data-plant-id="pothos" transform="translate(${x}, ${y})" filter="url(#shadow-sm)">
        <ellipse cx="0" cy="1.5" rx="22" ry="4" fill="#2b190f" opacity="0.24" />

        <!-- Back crown stems & leaves (SVG +rot leans left, -rot leans right) -->
        <g stroke="#5c7752" stroke-width="1.6" stroke-linecap="round" fill="none">
          <path d="M-4 -29 Q-10 -44 -16 -52" />
          <path d="M-1 -30 Q0 -48 -3 -58" />
          <path d="M4 -30 Q10 -46 16 -54" />
          <path d="M8 -28 Q18 -38 24 -42" />
        </g>
        ${heartLeaf(-12, -49, 148, 0.98, 'mid')}
        ${heartLeaf(0, -51, 174, 1.06, 'light')}
        ${heartLeaf(13, -48, -148, 1.0, 'mid')}
        ${heartLeaf(19, -39, -112, 0.92, 'dark')}
        ${heartLeaf(-19, -40, 114, 0.94, 'dark')}

        <!-- Terracotta pot matching reference -->
        ${softTerracottaPot(14, 18.5, 25, 21.5, 7)}

        <!-- Left trailing cascade -->
        <g class="pothos-sway-1">
          <path d="M-13 -28 C-26 -24 -34 -8 -31 18 C-28 42 -35 66 -28 96 C-24 110 -26 122 -22 132" fill="none" stroke="#5d7853" stroke-width="1.9" stroke-linecap="round" />
          <path d="M-9 -28 C-17 -18 -20 4 -15 28 C-11 50 -14 72 -9 92" fill="none" stroke="#66825b" stroke-width="1.6" stroke-linecap="round" />
          <path d="M-21 -26 C-34 -18 -39 -2 -37 18" fill="none" stroke="#627d58" stroke-width="1.5" stroke-linecap="round" />
          ${heartLeaf(-25, -20, 66, 0.88, 'dark')}
          ${heartLeaf(-35, 1, 52, 0.82, 'mid')}
          ${heartLeaf(-33, 24, 58, 0.80, 'dark')}
          ${heartLeaf(-25, 11, -34, 0.78, 'light')}
          ${heartLeaf(-15, 36, 36, 0.78, 'light')}
          ${heartLeaf(-30, 49, 44, 0.76, 'mid')}
          ${heartLeaf(-18, 65, -30, 0.72, 'dark')}
          ${heartLeaf(-31, 78, 52, 0.70, 'light')}
          ${heartLeaf(-13, 88, -22, 0.64, 'dark')}
          ${heartLeaf(-26, 105, 38, 0.66, 'mid')}
          ${heartLeaf(-27, 120, 56, 0.56, 'light')}
          ${heartLeaf(-22, 131, -24, 0.54, 'dark')}
        </g>

        <!-- Right trailing cascade (longer, lush) -->
        <g class="pothos-sway-2">
          <path d="M12 -28 C25 -22 33 -4 31 24 C29 56 37 86 30 120 C26 142 29 158 24 174" fill="none" stroke="#5d7853" stroke-width="1.95" stroke-linecap="round" />
          <path d="M15 -27 C28 -14 23 12 20 38 C18 62 20 84 16 106" fill="none" stroke="#66825b" stroke-width="1.65" stroke-linecap="round" />
          ${heartLeaf(22, -20, -64, 0.90, 'mid')}
          ${heartLeaf(31, -3, -52, 0.84, 'dark')}
          ${heartLeaf(22, 14, 28, 0.80, 'mid')}
          ${heartLeaf(31, 32, -56, 0.82, 'dark')}
          ${heartLeaf(20, 47, 34, 0.78, 'light')}
          ${heartLeaf(33, 66, -46, 0.76, 'dark')}
          ${heartLeaf(18, 79, 26, 0.74, 'mid')}
          ${heartLeaf(31, 98, -52, 0.72, 'dark')}
          ${heartLeaf(17, 104, 38, 0.66, 'light')}
          ${heartLeaf(29, 126, -42, 0.68, 'mid')}
          ${heartLeaf(22, 142, 34, 0.62, 'dark')}
          ${heartLeaf(28, 157, -48, 0.56, 'mid')}
          ${heartLeaf(23, 173, 20, 0.50, 'light')}
        </g>

        <!-- Front crown & spilling leaves -->
        <g class="pothos-sway-front">
          ${heartLeaf(-8, -34, 140, 0.90, 'light')}
          ${heartLeaf(7, -33, -142, 0.88, 'light')}
          ${heartLeaf(-3, -30, 26, 0.88, 'mid')}
          ${heartLeaf(10, -24, -28, 0.86, 'mid')}
          ${heartLeaf(-13, -16, 16, 0.82, 'light')}
          ${heartLeaf(6, -12, -16, 0.84, 'light')}
        </g>
        ${miniBloom('pothos', 4, -56, 3.9, '#ffd0bf', '#ffe58c', 8)}
      </g>
    `;
  }

  function renderSansevieria(x, y, scale = 1) {
    return `
      <g class="interactive-plant" data-plant-id="sansevieria" transform="translate(${x}, ${y}) scale(${scale})" filter="url(#shadow-soft)">
        <ellipse cx="0" cy="4" rx="28" ry="6.5" fill="#2b1a0e" opacity="0.28" />
        <g class="sansevieria-sway">
          <!-- Back leaves -->
          ${snakeLeaf('sl-1', 'M-16 -43 C-22 -72 -24 -102 -12 -136 C-2 -106 0 -74 -2 -43 Z', '#a4b98f', '#647f5a', [[-62, 16, 2], [-80, 18, -2], [-98, 16, 2], [-116, 12, -1.8]])}
          ${snakeLeaf('sl-2', 'M2 -43 C2 -76 8 -108 21 -128 C23 -96 18 -68 12 -43 Z', '#a7bc92', '#68845d', [[-60, 22, -2], [-78, 22, 2], [-96, 20, -2], [-112, 16, 1.8]])}
          ${snakeLeaf('sl-3', 'M-22 -43 C-32 -66 -35 -88 -31 -108 C-21 -92 -14 -68 -11 -43 Z', '#adc197', '#718b66', [[-56, 28, 1.8], [-72, 32, -1.8], [-88, 32, 1.8]])}
          <!-- Front focal leaves -->
          ${snakeLeaf('sl-4', 'M-6 -43 C-9 -74 -7 -104 4 -120 C12 -96 11 -66 7 -43 Z', '#b2c59c', '#769069', [[-56, 12, 2], [-72, 13, -2], [-88, 12, 2], [-104, 10, -1.6]])}
          ${snakeLeaf('sl-5', 'M-25 -43 C-36 -56 -39 -70 -35 -84 C-24 -72 -14 -56 -8 -43 Z', '#9fb48a', '#627c58', [[-54, 34, -1.5], [-68, 36, 1.5]])}
          ${snakeLeaf('sl-6', 'M11 -43 C20 -64 31 -76 34 -94 C26 -82 14 -64 4 -43 Z', '#9db288', '#5e7854', [[-55, 32, 1.6], [-70, 34, -1.6]])}
          ${snakeLeaf('sl-7', 'M5 -43 C9 -58 14 -68 20 -78 C16 -64 10 -52 1 -43 Z', '#b4c69e', '#7b956f', [[-54, 19, -1.4], [-66, 20, 1.4]])}
          <g class="plant-bloom-slot" data-bloom-for="sansevieria" opacity="0">
            <path d="M-2 -118 Q-6 -140 -1 -156" fill="none" stroke="#8aa379" stroke-width="1.8" stroke-linecap="round" />
            ${flowerBlossom(-1, -157, 3.3, '#fff6e0', '#f0b85a', 10)}
            ${flowerBlossom(-6, -146, 2.3, '#ffdfcf', '#f0b85a', -15)}
          </g>
        </g>
        <!-- Terracotta pot matching reference -->
        ${softTerracottaPot(19, 24.5, 42, 28, 9.5)}
      </g>
    `;
  }

  function renderCactus(x, y, scale = 1, variant = 'shelf') {
    const isRug = variant === 'rug';
    const plantId = isRug ? 'cactus-rug' : 'cactus-shelf';
    return `
      <g class="interactive-plant" data-plant-id="${plantId}" transform="translate(${x}, ${y}) scale(${scale})" filter="url(#shadow-sm)">
        <ellipse cx="0" cy="1.6" rx="${isRug ? 16 : 14}" ry="3.6" fill="#2b190f" opacity="${isRug ? 0.26 : 0.22}" />
        <!-- Cactus body & soft arms in matching sage style -->
        <g>
          <!-- Left arm -->
          <path d="${isRug
            ? 'M-4.5 -35 C-13.5 -35 -17 -39.5 -17 -47 C-17 -51.5 -11 -52 -9.5 -46.5 C-9 -43 -7.5 -41.5 -4.5 -41.5 Z'
            : 'M-4 -36 C-12 -36 -15 -40 -15 -46 C-15 -50 -10 -51 -8.5 -46 C-8.2 -43 -7 -42 -4 -42 Z'}" fill="url(#cactus-body-grad)" />
          <!-- Right arm -->
          <path d="${isRug
            ? 'M4.5 -39 C13 -39 16.5 -43 16.5 -50 C16.5 -54.5 11 -55 9.8 -49.5 C9.2 -46.2 7.8 -45.2 4.5 -45.2 Z'
            : 'M4 -41 C12 -41 15.5 -45 15.5 -51.5 C15.5 -55.5 10.5 -56 9.5 -51 C9 -47.5 7.5 -47 4 -47 Z'}" fill="url(#cactus-body-grad)" />
          <!-- Main column -->
          <path d="${isRug
            ? 'M-8.8 -20 L-8.8 -51 C-8.8 -59.5 8.8 -59.5 8.8 -51 L8.8 -20 Z'
            : 'M-7.8 -20 L-7.8 -49 C-7.8 -56.8 7.8 -56.8 7.8 -49 L7.8 -20 Z'}" fill="url(#cactus-body-grad)" />
          <!-- Soft vertical ribs -->
          <path d="M-3.4 ${isRug ? -56 : -54} C-4.4 -44 -4.4 -32 -3.6 -22" fill="none" stroke="#b9c9a2" stroke-width="1.2" stroke-linecap="round" opacity="0.52" />
          <path d="M1.2 ${isRug ? -57 : -55} C0.8 -44 0.8 -32 1.2 -22" fill="none" stroke="#536d4b" stroke-width="1.15" stroke-linecap="round" opacity="0.32" />
          <path d="M5 ${isRug ? -54 : -52} C5.6 -42 5.6 -32 5 -22" fill="none" stroke="#486041" stroke-width="1.05" stroke-linecap="round" opacity="0.28" />
          <!-- Soft tiny cream spines -->
          <g stroke="#e0e8cf" stroke-width="0.9" stroke-linecap="round" opacity="0.72">
            <line x1="-5.2" y1="-48" x2="-6.8" y2="-49.2" />
            <line x1="4.8" y1="-46" x2="6.4" y2="-47.2" />
            <line x1="-5.4" y1="-39" x2="-7" y2="-39.8" />
            <line x1="5" y1="-36" x2="6.6" y2="-36.8" />
            <line x1="-4.8" y1="-30" x2="-6.4" y2="-30.6" />
            <line x1="4.6" y1="-28" x2="6.2" y2="-28.6" />
            <line x1="-12.5" y1="-45.5" x2="-14.1" y2="-46.8" />
            <line x1="12.5" y1="-49" x2="14.1" y2="-50.2" />
            <line x1="-0.8" y1="-43" x2="-1.2" y2="-45" />
            <line x1="0.8" y1="-33" x2="1.2" y2="-35" />
          </g>
          <!-- Soft tiny flower bud(s) on crown -->
          <g transform="translate(-0.5, ${isRug ? -57.5 : -55.5})">
            <ellipse cx="-2.4" cy="-1" rx="2.4" ry="1.8" fill="#f2b8a6" transform="rotate(-24 -2.4 -1)" />
            <ellipse cx="2.4" cy="-1" rx="2.4" ry="1.8" fill="#e9a998" transform="rotate(24 2.4 -1)" />
            <ellipse cx="0" cy="-2.2" rx="2.2" ry="2" fill="#fae2cc" />
          </g>
          ${isRug ? `
          <g transform="translate(-13.2, -50.8) scale(0.75)">
            <ellipse cx="-2" cy="-0.8" rx="2.2" ry="1.6" fill="#f2b8a6" transform="rotate(-20 -2 -0.8)" />
            <ellipse cx="2" cy="-0.8" rx="2.2" ry="1.6" fill="#e9a998" transform="rotate(20 2 -0.8)" />
            <ellipse cx="0" cy="-2" rx="2" ry="1.8" fill="#fae2cc" />
          </g>` : ''}
        </g>
        ${miniBloom(plantId, isRug ? 12.5 : -11.5, isRug ? -54.5 : -50.8, 3.6, isRug ? '#ffe0b8' : '#ffbdc6', '#ffd26b', 18)}
        <!-- Matching soft terracotta pot -->
        ${isRug ? softTerracottaPot(10.5, 13.2, 19.5, 15.2, 5.2) : softTerracottaPot(9.5, 11.8, 18.5, 13.8, 4.8)}
      </g>
    `;
  }

  function monsteraLeaf(id, cx, cy, rot, scale, baseFill, shadeFill, veinColor) {
    const blade = 'M0 -5 C-7 -20 -25 -22 -31 -4 C-37 16 -29 40 -14 55 C-5 63 0 69 0 69 C0 69 5 63 14 55 C29 40 37 16 31 -4 C25 -22 7 -20 0 -5 Z';
    return `
      <g transform="translate(${cx}, ${cy}) rotate(${rot}) scale(${scale})">
        <defs>
          <mask id="${id}">
            <rect x="-46" y="-28" width="92" height="106" fill="#ffffff" />
            <!-- Left side fenestration splits -->
            <path d="M-38 2 C-24 2 -14 5 -11 8 C-14 11 -24 10 -38 11 Z" fill="#000000" />
            <path d="M-38 20 C-23 19 -13 22 -10 25 C-14 28 -24 28 -38 29 Z" fill="#000000" />
            <path d="M-31 38 C-20 36 -12 38 -9 41 C-13 44 -21 44 -30 46 Z" fill="#000000" />
            <!-- Right side fenestration splits -->
            <path d="M38 1 C24 1 14 4 11 7 C14 10 24 9 38 10 Z" fill="#000000" />
            <path d="M38 19 C23 18 13 21 10 24 C14 27 24 27 38 28 Z" fill="#000000" />
            <path d="M32 37 C20 35 12 37 9 40 C13 43 21 43 30 45 Z" fill="#000000" />
            <!-- Upper side notches -->
            <path d="M-29 -13 C-21 -9 -15 -5 -12 -3 C-16 -1 -22 -4 -33 -7 Z" fill="#000000" />
            <path d="M30 -12 C21 -8 15 -4 12 -2 C16 0 22 -3 33 -6 Z" fill="#000000" />
            <!-- Interior oval fenestrations -->
            <ellipse cx="-6.8" cy="15.5" rx="2.7" ry="4.4" transform="rotate(-18 -6.8 15.5)" fill="#000000" />
            <ellipse cx="7.4" cy="11.8" rx="2.3" ry="3.7" transform="rotate(18 7.4 11.8)" fill="#000000" />
            <ellipse cx="-5.8" cy="31.5" rx="2.1" ry="3.3" transform="rotate(-16 -5.8 31.5)" fill="#000000" />
          </mask>
        </defs>
        <g mask="url(#${id})">
          <path d="${blade}" fill="${baseFill}" />
          <path d="M0 -5 C7 -20 25 -22 31 -4 C37 16 29 40 14 55 C5 63 0 69 0 69 Z" fill="${shadeFill}" opacity="0.34" />
          <!-- Soft central midrib & delicate lateral veins -->
          <path d="M0 -4 Q-0.8 28 0 64" fill="none" stroke="${veinColor}" stroke-width="1.8" stroke-linecap="round" opacity="0.72" />
          <g fill="none" stroke="${veinColor}" stroke-width="1.05" stroke-linecap="round" opacity="0.52">
            <path d="M-0.4 4 Q-12 0 -22 -6" />
            <path d="M-0.6 15 Q-14 14 -27 16" />
            <path d="M-0.4 30 Q-12 31 -23 34" />
            <path d="M-0.2 44 Q-9 47 -16 51" />
            <path d="M0.4 3 Q12 -1 22 -7" />
            <path d="M0.6 14 Q14 13 27 15" />
            <path d="M0.4 29 Q12 30 23 33" />
            <path d="M0.2 43 Q9 46 16 50" />
          </g>
        </g>
      </g>
    `;
  }

  function renderMonstera(x, y) {
    return `
      <g class="interactive-plant" data-plant-id="monstera" transform="translate(${x}, ${y})" filter="url(#shadow-soft)">
        <g class="monstera-sway">
          <!-- Graceful clustered stems emerging from soil -->
          <g fill="none" stroke-linecap="round">
            <path d="M-3 -48 C-10 -80 -18 -110 -22 -140" stroke="#537347" stroke-width="4.4" />
            <path d="M1 -48 C8 -84 14 -120 12 -156" stroke="#47663e" stroke-width="4.5" />
            <path d="M-6 -48 C-15 -68 -22 -84 -27 -96" stroke="#5f7f51" stroke-width="3.6" />
            <path d="M5 -48 C13 -68 20 -86 24 -102" stroke="#3f5d38" stroke-width="3.8" />
          </g>

          <!-- 4 fenestrated monstera deliciosa leaves matching reference -->
          ${monsteraLeaf('mleaf-ul', -22, -140, 48, 0.90, '#628855', '#44683f', '#a6c090')}
          ${monsteraLeaf('mleaf-ur', 12, -156, -42, 0.96, '#587f4f', '#3d6139', '#a8c292')}
          ${monsteraLeaf('mleaf-ll', -27, -96, 56, 0.66, '#507549', '#355633', '#96b482')}
          ${monsteraLeaf('mleaf-lr', 24, -102, -48, 0.76, '#486d44', '#2f4e2e', '#92b07e')}
          <g class="plant-bloom-slot" data-bloom-for="monstera" opacity="0">
            <path d="M0 -50 Q-4 -84 -2 -124" fill="none" stroke="#789668" stroke-width="2.2" stroke-linecap="round" />
            ${flowerBlossom(-2, -126, 4.4, '#fff2e6', '#f2bd62', 12)}
          </g>
        </g>

        <!-- Floor shadow + matching soft terracotta pot -->
        <ellipse cx="0" cy="4" rx="33" ry="7.8" fill="#2b1a0e" opacity="0.28" />
        ${softTerracottaPot(22, 28, 45, 32, 10.5)}
      </g>
    `;
  }

  function render() {
    document.getElementById('layer-plants').innerHTML = `
      ${pottedFlower(202, 328, 0.86, '#d4825d', '#f2b5a4', '#f7d67e', 'bush-sway-a', 'flower-win-l')}
      <g class="interactive-plant" data-plant-id="flower-vase" transform="translate(230, 328)" filter="url(#shadow-sm)">
        <ellipse cx="0" cy="1" rx="14" ry="3.2" fill="#2b190f" opacity="0.22" />
        <g class="bush-sway-b" style="transform-origin:0px -18px;">
          <g stroke="#5b8455" stroke-width="1.8" stroke-linecap="round" fill="none">
            <path d="M-4 -18 Q-14 -34 -16 -46" />
            <path d="M-2 -18 Q-8 -38 -9 -52" />
            <path d="M0 -18 Q-1 -40 0 -56" />
            <path d="M2 -18 Q7 -38 9 -51" />
            <path d="M4 -18 Q13 -34 16 -45" />
          </g>
          ${flowerBlossom(-16, -47, 2.9, '#f7cabd', '#f7d67e')}
          ${flowerBlossom(-9, -53, 3.1, '#fff8ee', '#f0b64d')}
          ${flowerBlossom(0, -57, 3.3, '#f0d598', '#9c6429')}
          ${flowerBlossom(9, -52, 3.0, '#f2b5a4', '#f7d67e')}
          ${flowerBlossom(16, -46, 2.8, '#fff8ee', '#f0b64d')}
          ${miniBloom('flower-vase', 5, -65, 3.8, '#ffc5cc', '#ffe382', 6)}
        </g>
        <path d="M-8 0 L-10.5 -19 C-10.5 -24.5 10.5 -24.5 10.5 -19 L8 0 Z" fill="#dff2fa" fill-opacity="0.58" />
        <path d="M-8.8 -2 L-9.8 -12 Q0 -10 9.8 -12 L8.8 -2 Z" fill="#9fd0e3" fill-opacity="0.34" />
        <path d="M-6.8 -17 L-5.4 -3" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.65" />
        <ellipse cx="0" cy="-21.5" rx="9.2" ry="2.5" fill="#f4fbff" fill-opacity="0.78" />
      </g>
      ${pottedFlower(262, 328, 0.84, '#c77758', '#f0d598', '#9c6429', 'bush-sway-a', 'flower-win-r')}
      ${pottedFlower(142, 232, 0.78, '#d4825d', '#f7cabd', '#f7d67e', 'bush-sway-b', 'flower-shelf-t')}
      ${renderCactus(111, 432, 1.0, 'shelf')}
      ${pottedFlower(144, 432, 0.82, '#c77758', '#eb9f8b', '#ffe082', 'bush-sway-a', 'flower-shelf-b')}

      ${renderPothos(142, 136)}

      ${renderMonstera(378, 586)}

      ${renderCactus(88, 716, 1.15, 'rug')}
      ${renderSansevieria(398, 770, 0.96)}
    `;
  }

  return { render };
})();
