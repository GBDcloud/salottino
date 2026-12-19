export const CatsEngine = (() => {
  const SPOTS = [
    { id: 'seat',     x: 152, y: 540, facing: 1 },
    { id: 'backrest', x: 152, y: 428, facing: -1 },
    { id: 'armL',     x: 68,  y: 500, facing: 1 },
    { id: 'armR',     x: 234, y: 500, facing: -1 },
    { id: 'pouf',     x: 324, y: 636, facing: -1 },
    { id: 'rug',      x: 215, y: 690, facing: 1 }
  ];

  const KITTEN_SPOTS = [
    { id: 'shelf',      x: 92,  y: 218, facing: 1 },
    { id: 'shelfRight', x: 118, y: 218, facing: -1 },
    { id: 'shelfEdge',  x: 68,  y: 218, facing: 1 },
    { id: 'backrest',   x: 152, y: 428, facing: -1 },
    { id: 'armL',       x: 72,  y: 500, facing: 1 },
    { id: 'armR',       x: 232, y: 500, facing: -1 },
    { id: 'pouf',       x: 324, y: 636, facing: -1 },
    { id: 'rug',        x: 212, y: 690, facing: 1 }
  ];

  let catState = 'sleep', spotIndex = 0, catPos = { x: 152, y: 540, facing: 1 };
  let isJumping = false, isStretching = false, isCatWalking = false, isCatHiding = false;
  let catSleepTimer = null, catAutoTimer = null;
  let catMood = 'sleep';

  let kittenState = 'sleep', kittenSpotIdx = 0, kittenPos = { x: 92, y: 218, facing: 1 };
  let isKittenJumping = false, isKittenStretching = false, isKittenWalking = false, isKittenHiding = false;
  let kittenSleepTimer = null;
  let kittenMood = 'sleep';
  let kittenAutoTimer = null;
  let interactCooldownUntil = 0;

  let isCatRolling = false, isKittenRolling = false;
  let catClickCycle = 0, kittenClickCycle = 0;

  // Tail animation states (smoothly lerped per frame for organic motion)
  const TAIL_PRESETS = {
    sleep:    { lift: 4,  reach: 24, swayAmp: 2.2, swayFreq: 0.7, tipAmp: 3.5, tipCurl: -9,  c1x: 14, c1y: 5,  c2x: 21, c2y: -4  },
    idle:     { lift: 31, reach: 14, swayAmp: 5.5, swayFreq: 1.9, tipAmp: 7.5, tipCurl: 8,   c1x: 14, c1y: -5, c2x: 19, c2y: -21 },
    happy:    { lift: 38, reach: 10, swayAmp: 4.5, swayFreq: 3.2, tipAmp: 8.5, tipCurl: 14,  c1x: 8,  c1y: -12, c2x: 13, c2y: -28 },
    curious:  { lift: 24, reach: 20, swayAmp: 8.0, swayFreq: 2.9, tipAmp: 12,  tipCurl: 11,  c1x: 15, c1y: -2, c2x: 22, c2y: -14 },
    playful:  { lift: 20, reach: 24, swayAmp: 12,  swayFreq: 5.2, tipAmp: 15,  tipCurl: -12, c1x: 14, c1y: 2,  c2x: 24, c2y: -10 },
    stretch:  { lift: 39, reach: 12, swayAmp: 2.0, swayFreq: 1.4, tipAmp: 4.5, tipCurl: -13, c1x: 8,  c1y: -14, c2x: 10, c2y: -30 },
    purr:     { lift: 32, reach: 15, swayAmp: 7.0, swayFreq: 1.35, tipAmp: 9.0, tipCurl: 10, c1x: 12, c1y: -6, c2x: 17, c2y: -22 },
    interact: { lift: 40, reach: 14, swayAmp: 6.2, swayFreq: 2.6, tipAmp: 11,  tipCurl: 16,  c1x: 9,  c1y: -13, c2x: 15, c2y: -29 },
    jump:     { lift: 10, reach: 28, swayAmp: 3.0, swayFreq: 4.5, tipAmp: 5.0, tipCurl: -5,  c1x: 11, c1y: 2,  c2x: 22, c2y: -3  }
  };

  const makeTailTracker = (phaseOffset) => ({
    lift: 4, reach: 24, swayAmp: 2.2, swayFreq: 0.7, tipAmp: 3.5, tipCurl: -9,
    c1x: 14, c1y: 5, c2x: 21, c2y: -4,
    phase: phaseOffset,
    twitch: 0,
    twitchVel: 0,
    nextTwitch: performance.now() + 2200 + Math.random() * 2500
  });

  const catTailState = makeTailTracker(0);
  const kittenTailState = makeTailTracker(1.2);
  let syncTailPhase = null; // When interacting, both cats sway in synchronized harmony

  function stepTail(tracker, mood, now, dt, syncPhaseVal) {
    const target = TAIL_PRESETS[mood] || TAIL_PRESETS.idle;
    const k = Math.min(1, dt * 5.2);
    tracker.lift     += (target.lift     - tracker.lift)     * k;
    tracker.reach    += (target.reach    - tracker.reach)    * k;
    tracker.swayAmp  += (target.swayAmp  - tracker.swayAmp)  * k;
    tracker.swayFreq += (target.swayFreq - tracker.swayFreq) * k;
    tracker.tipAmp   += (target.tipAmp   - tracker.tipAmp)   * k;
    tracker.tipCurl  += (target.tipCurl  - tracker.tipCurl)  * k;
    tracker.c1x      += (target.c1x      - tracker.c1x)      * k;
    tracker.c1y      += (target.c1y      - tracker.c1y)      * k;
    tracker.c2x      += (target.c2x      - tracker.c2x)      * k;
    tracker.c2y      += (target.c2y      - tracker.c2y)      * k;

    if (syncPhaseVal !== null) {
      tracker.phase = syncPhaseVal;
    } else {
      tracker.phase += dt * tracker.swayFreq;
    }

    // Occasional realistic feline tip twitch impulse
    if (now >= tracker.nextTwitch) {
      if (mood === 'sleep' || mood === 'curious' || mood === 'playful' || mood === 'idle') {
        tracker.twitchVel = (Math.random() > 0.5 ? 1 : -1) * (mood === 'sleep' ? 8 : mood === 'playful' ? 18 : 11);
      }
      tracker.nextTwitch = now + (mood === 'playful' ? 900 : mood === 'sleep' ? 4200 : 2600) + Math.random() * 2400;
    }
    // Spring damper for twitch
    tracker.twitchVel += (-tracker.twitch * 42 - tracker.twitchVel * 6.5) * dt;
    tracker.twitch += tracker.twitchVel * dt;

    const w1 = Math.sin(tracker.phase);
    const w2 = Math.sin(tracker.phase - 0.95);
    const tipW = Math.sin(tracker.phase - 1.65) * tracker.tipAmp + tracker.twitch;

    return {
      c1x: tracker.c1x + w1 * (tracker.swayAmp * 0.45),
      c1y: tracker.c1y - w1 * 1.2,
      c2x: tracker.c2x + w2 * tracker.swayAmp,
      c2y: tracker.c2y + Math.cos(tracker.phase * 0.8) * 1.8,
      ex: tracker.reach + tipW + (tracker.tipCurl * 0.25),
      ey: -tracker.lift + Math.sin(tracker.phase - 0.5) * 2.1
    };
  }

  function applyTailPath(pathId, tipId, ox, oy, dir, scale, curve) {
    const el = document.getElementById(pathId);
    if (!el) return;
    const c1x = ox + dir * curve.c1x * scale;
    const c1y = oy + curve.c1y * scale;
    const c2x = ox + dir * curve.c2x * scale;
    const c2y = oy + curve.c2y * scale;
    const ex  = ox + dir * curve.ex  * scale;
    const ey  = oy + curve.ey  * scale;
    el.setAttribute('d', `M${ox.toFixed(1)} ${oy.toFixed(1)} C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    if (tipId) {
      const tip = document.getElementById(tipId);
      if (tip) {
        tip.setAttribute('cx', ex.toFixed(1));
        tip.setAttribute('cy', ey.toFixed(1));
      }
    }
  }

  let tailLoopStarted = false;
  let lastTailFrame = 0;
  function startTailLoop() {
    if (tailLoopStarted) return;
    tailLoopStarted = true;
    lastTailFrame = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTailFrame) / 1000));
      lastTailFrame = now;

      const bothInteracting = catMood === 'interact' && kittenMood === 'interact';
      if (bothInteracting) {
        if (syncTailPhase === null) syncTailPhase = catTailState.phase;
        syncTailPhase += dt * 2.8;
      } else {
        syncTailPhase = null;
      }

      const cCurve = stepTail(catTailState, catMood, now, dt, syncTailPhase);
      const kCurve = stepTail(kittenTailState, kittenMood, now, dt, syncTailPhase !== null ? syncTailPhase + 0.35 : null);

      // Big cat tails (different attachment points per pose)
      if (catState === 'sleep') {
        applyTailPath('cat-tail-sleep', 'cat-tail-sleep-tip', 22, 10, 1, 0.95, {
          c1x: 16 + cCurve.c1x * 0.25, c1y: 2,
          c2x: 20 + cCurve.c2x * 0.25, c2y: -12 + cCurve.c2y * 0.15,
          ex: 8 + cCurve.ex * 0.28, ey: -18 + cCurve.ey * 0.22
        });
      } else if (isCatRolling) {
        applyTailPath('cat-tail-belly', 'cat-tail-belly-tip', -26, 9, -1, 0.85, {
          c1x: 12 + cCurve.c1x * 0.22, c1y: 2,
          c2x: 22 + cCurve.c2x * 0.26, c2y: -4 + cCurve.c2y * 0.2,
          ex: 24 + cCurve.ex * 0.22, ey: -10 + cCurve.ey * 0.2
        });
      } else if (isStretching) {
        applyTailPath('cat-tail-stretch', 'cat-tail-stretch-tip', 22, -10, 1, 1.0, cCurve);
      } else if (isJumping) {
        applyTailPath('cat-tail-jump', 'cat-tail-jump-tip', -24, -2, -1, 1.08, cCurve);
      } else {
        applyTailPath('cat-tail-awake', 'cat-tail-awake-tip', -24, 2, -1, 1.08, cCurve);
      }

      // Grey kitten tails (different attachment points per pose)
      if (kittenState === 'sleep') {
        applyTailPath('kitten-tail-sleep', null, 18, 8, 1, 0.85, {
          c1x: 14 + kCurve.c1x * 0.25, c1y: 2,
          c2x: 18 + kCurve.c2x * 0.28, c2y: -10 + kCurve.c2y * 0.16,
          ex: 7 + kCurve.ex * 0.28, ey: -14 + kCurve.ey * 0.2
        });
      } else if (isKittenRolling) {
        applyTailPath('kitten-tail-belly', null, 20, 8, 1, 0.8, {
          c1x: 11 + kCurve.c1x * 0.24, c1y: 2,
          c2x: 19 + kCurve.c2x * 0.28, c2y: -3 + kCurve.c2y * 0.22,
          ex: 21 + kCurve.ex * 0.22, ey: -8 + kCurve.ey * 0.2
        });
      } else if (isKittenStretching) {
        applyTailPath('kitten-tail-stretch', null, 17, -4, 1, 0.88, kCurve);
      } else if (isKittenJumping) {
        applyTailPath('kitten-tail-jump', null, 19, -2, 1, 0.88, kCurve);
      } else {
        applyTailPath('kitten-tail-awake', null, 15, 5, 1, 0.88, kCurve);
      }

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function populateFur(groupId, count, bounds, palette) {
    const group = document.getElementById(groupId);
    if (!group) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < count; i++) {
      const x = bounds.xMin + ((i * 19 + 7) % (bounds.xMax - bounds.xMin));
      const y = bounds.yMin + ((i * 13 + 3) % (bounds.yMax - bounds.yMin));
      const len = 3.2 + (i % 3) * 1.4;
      const drift = (i % 2 === 0 ? 1 : -1) * 1.6;
      const p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', `M${x} ${y} Q${x + drift * 0.5} ${y - len * 0.5} ${x + drift} ${y - len}`);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', palette[i % palette.length]);
      p.setAttribute('stroke-width', '1.15');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('opacity', '0.42');
      group.appendChild(p);
    }
  }

  function render() {
    document.getElementById('layer-cats').innerHTML = `
      <g id="kitten-root" transform="translate(92, 218)" filter="url(#shadow-sm)">
        <ellipse id="kitten-shadow" cx="0" cy="12" rx="25" ry="4.8" fill="#3a2618" opacity="0.2" />
        <g id="kitten-body-scale">
          <g id="kitten-pose-sleep" class="kitten-breathing">
            <path id="kitten-tail-sleep" d="M18 8 C34 10 36 -2 24 -7" fill="none" stroke="#686f78" stroke-width="6.5" stroke-linecap="round" />
            <path d="M-24 9 C-26 -7 9 -11 23 -1 C27 3 25 10 16 11 L-16 11 Z" fill="url(#cat-grey-3d)" />
            <g id="kitten-sleep-fur" clip-path="url(#kitten-sleep-clip)"></g>
            <g transform="translate(-14, 2)">
              <path class="ear-twitch-r" d="M-10 -6 L-12 -19 L-2 -11 Z" fill="url(#cat-grey-3d)" />
              <path d="M2 -10 L10 -19 L11 -6 Z" fill="#6d747d" />
              <path d="M-12 0 C-12 -9 12 -9 12 0 C12 7 6 10 0 10 C-6 10 -12 7 -12 0 Z" fill="url(#cat-grey-3d)" />
              <path d="M-6 2 Q-3 4 0 2 M3 2 Q6 4 9 2" fill="none" stroke="#3b3735" stroke-width="1.4" stroke-linecap="round" />
              <circle cx="1.5" cy="4.8" r="1.4" fill="#d9a6a6" />
            </g>
          </g>
          <g id="kitten-pose-stretch" style="display:none; --st-hx:-26px; --st-hy:9px; --st-dur:1.85s;">
            <path id="kitten-tail-stretch" d="M17 -4 C24 -20 30 -32 22 -38" fill="none" stroke="#686f78" stroke-width="5.6" stroke-linecap="round" />
            <g class="st-hind">
              <path d="M12 1 L15 11 M19 -1 L22 11" stroke="#686f78" stroke-width="4.4" stroke-linecap="round" />
              <ellipse cx="14" cy="-1" rx="8" ry="8" fill="#777f88" />
            </g>
            <g class="st-torso">
              <path d="M-17 10 C-14 -7 8 -13 21 -4 L16 10 Z" fill="url(#cat-grey-3d)" />
            </g>
            <g class="st-front-paws">
              <path d="M-14 8 L-31 10.5" stroke="#858c94" stroke-width="4.8" stroke-linecap="round" />
              <path d="M-10 10 L-27 12" stroke="#6d747d" stroke-width="4.1" stroke-linecap="round" />
              <g class="st-paw-tips">
                <circle cx="-32" cy="10.8" r="2.6" fill="#9ea5ad" />
                <circle cx="-28" cy="12" r="2.2" fill="#8b929b" />
              </g>
            </g>
            <g class="st-head" transform="translate(-26, 9)">
              <g class="st-ear-back">
                <path d="M-7 -3 L-10 -13 L-1 -7 Z" fill="url(#cat-grey-3d)" />
                <path d="M2 -7 L8 -13 L8 -3 Z" fill="#6d747d" />
              </g>
              <ellipse cx="0" cy="0" rx="9.2" ry="7.6" fill="url(#cat-grey-3d)" />
              <path d="M-5.5 0 Q-3.2 -2 -1 0 M1.5 0 Q3.8 -2 6 0" fill="none" stroke="#3b3735" stroke-width="1.2" stroke-linecap="round" />
              <ellipse class="st-yawn" cx="-0.5" cy="3.8" rx="2.4" ry="2.2" fill="#d98c93" opacity="0" />
              <circle cx="-0.5" cy="1.8" r="1.2" fill="#d9a6a6" />
            </g>
          </g>
          <g id="kitten-pose-awake" style="display:none;">
            <path id="kitten-tail-awake" d="M15 5 C28 -2 32 -18 22 -30" fill="none" stroke="#686f78" stroke-width="6.2" stroke-linecap="round" />
            <path d="M-12 9 L-10 -8 C-10 -14 12 -14 14 -4 L16 9 Z" fill="url(#cat-grey-3d)" />
            <g id="kitten-active-fur" clip-path="url(#kitten-active-clip)"></g>
            <g id="kitten-front-paw" transform="translate(-8, 3)">
              <rect x="-2.5" y="0" width="5.5" height="9" rx="2.7" fill="#9097a0" />
            </g>
            <g id="kitten-head-group" transform="translate(-4, -15)">
              <path class="ear-twitch" d="M-11 -2 L-13 -18 L-1 -7 Z" fill="url(#cat-grey-3d)" />
              <path class="ear-twitch-r" d="M2 -7 L11 -18 L12 -2 Z" fill="#6d747d" />
              <path d="M-12 0 C-12 -9 12 -9 12 0 C12 7 6 10 0 10 C-6 10 -12 7 -12 0 Z" fill="url(#cat-grey-3d)" />
              <g id="kitten-eyes-open">
                <circle cx="-4" cy="0" r="2.8" fill="url(#iris-sage-grad)" /><circle cx="5" cy="0" r="2.8" fill="url(#iris-sage-grad)" />
                <g id="kitten-pupils">
                  <ellipse cx="-4" cy="0" rx="1.25" ry="2.2" fill="#1e1c1b" /><circle cx="-4.7" cy="-0.8" r="0.75" fill="#fff" />
                  <ellipse cx="5" cy="0" rx="1.25" ry="2.2" fill="#1e1c1b" /><circle cx="4.3" cy="-0.8" r="0.75" fill="#fff" />
                </g>
              </g>
              <g id="kitten-eyes-closed" style="display:none;">
                <path d="M-6.6 0.2 Q-4 -2 -1.4 0.2 M2.4 0.2 Q5 -2 7.6 0.2" fill="none" stroke="#303236" stroke-width="1.5" stroke-linecap="round" />
              </g>
              <circle cx="0.5" cy="3.5" r="1.5" fill="#d9a6a6" />
            </g>
          </g>
          <g id="kitten-pose-belly" style="display:none;">
            <path id="kitten-tail-belly" d="M20 8 C31 10 38 6 41 -1" fill="none" stroke="#686f78" stroke-width="5.6" stroke-linecap="round" />
            <!-- Fluffy back resting flat on the surface -->
            <ellipse cx="2" cy="7.5" rx="20" ry="7.6" fill="url(#cat-grey-3d)" />
            <!-- Soft lighter belly facing up -->
            <ellipse cx="2" cy="4.2" rx="14.5" ry="5.2" fill="#d6dce2" />
            <ellipse cx="2" cy="3.8" rx="9" ry="3.2" fill="#e6ebef" opacity="0.85" />
            <!-- Cute curled paws waving gently up in the air -->
            <g id="kitten-belly-paws">
              <path d="M-8 1.5 Q-10 -6 -6 -8.5" fill="none" stroke="#858c94" stroke-width="4.4" stroke-linecap="round" />
              <circle cx="-6" cy="-8.8" r="2.2" fill="#a2a9b1" />
              <circle cx="-6" cy="-9.2" r="1.1" fill="#e4b2b2" />
              <path d="M-1.5 1 Q-2 -7.5 1.5 -9.5" fill="none" stroke="#969da6" stroke-width="4.2" stroke-linecap="round" />
              <circle cx="1.6" cy="-9.7" r="2.1" fill="#b4bac2" />
              <circle cx="1.6" cy="-10.1" r="1.05" fill="#e4b2b2" />
              <path d="M10.5 2 Q11.5 -4.8 8.5 -7" fill="none" stroke="#808790" stroke-width="4.5" stroke-linecap="round" />
              <circle cx="8.2" cy="-7.2" r="2.2" fill="#9ea5ad" />
              <circle cx="8.2" cy="-7.5" r="1.05" fill="#e4b2b2" />
              <path d="M15.5 3.5 Q18 -2.8 15.2 -5.4" fill="none" stroke="#9198a1" stroke-width="4.2" stroke-linecap="round" />
              <circle cx="15" cy="-5.6" r="2.1" fill="#adb4bc" />
              <circle cx="15" cy="-5.9" r="1.0" fill="#e4b2b2" />
            </g>
            <!-- Cozy tilted head resting on the floor -->
            <g transform="translate(-17, 5) rotate(-18)">
              <path d="M-8 -3 L-11 -13 L-1 -7 Z" fill="url(#cat-grey-3d)" />
              <path d="M2 -7 L9 -13 L10 -3 Z" fill="#6d747d" />
              <ellipse cx="0" cy="0" rx="10.2" ry="8.2" fill="url(#cat-grey-3d)" />
              <path d="M-5.8 -0.6 Q-3.4 -3.2 -1.2 -0.6 M1.6 -0.6 Q4 -3.2 6.2 -0.6" fill="none" stroke="#303236" stroke-width="1.45" stroke-linecap="round" />
              <circle cx="-5.5" cy="2.6" r="1.6" fill="#e6a8aa" opacity="0.45" />
              <circle cx="6.2" cy="2.6" r="1.6" fill="#e6a8aa" opacity="0.45" />
              <circle cx="0.2" cy="2.2" r="1.3" fill="#d9a6a6" />
            </g>
          </g>
          <g id="kitten-pose-jump" style="display:none;">
            <path id="kitten-tail-jump" d="M19 -2 C32 -1 38 -8 42 -13" fill="none" stroke="#686f78" stroke-width="5.6" stroke-linecap="round" />
            <path d="M16 2 L28 9 M14 -2 L25 3" stroke="#686f78" stroke-width="4.4" stroke-linecap="round" />
            <path d="M-15 0 L-27 8 M-12 3 L-23 11" stroke="#9097a0" stroke-width="4.2" stroke-linecap="round" />
            <ellipse cx="2" cy="-2" rx="19" ry="7.8" fill="url(#cat-grey-3d)" transform="rotate(-6 2 -2)" />
            <g transform="translate(-15, -7)">
              <path d="M-7 -4 L-9 -14 L-1 -8 Z" fill="url(#cat-grey-3d)" />
              <path d="M1 -8 L8 -14 L9 -4 Z" fill="#6d747d" />
              <ellipse cx="0" cy="0" rx="9.5" ry="7.8" fill="url(#cat-grey-3d)" />
              <circle cx="-3" cy="-0.5" r="2.2" fill="url(#iris-sage-grad)" />
              <circle cx="4" cy="-0.5" r="2.2" fill="url(#iris-sage-grad)" />
              <circle cx="-3.3" cy="-0.8" r="1.1" fill="#1e1c1b" />
              <circle cx="3.7" cy="-0.8" r="1.1" fill="#1e1c1b" />
              <circle cx="0.2" cy="2.6" r="1.2" fill="#d9a6a6" />
            </g>
          </g>
        </g>
        <g id="kitten-zzz" transform="translate(8, -14)">
          <text class="k-zzz-1" x="0" y="0" font-size="11" font-weight="700" fill="#d8dee6">z</text>
          <text class="k-zzz-2" x="7" y="-6" font-size="13" font-weight="700" fill="#eef2f7">Z</text>
        </g>
        <g id="kitten-bubble" opacity="0" transform="translate(6, -40)">
          <rect x="-21" y="-12" width="42" height="19" rx="9.5" fill="#fffdf8" />
          <text id="kitten-bubble-text" x="0" y="1" text-anchor="middle" font-size="10" font-weight="700" fill="#686f78">prrr</text>
        </g>
      </g>

      <g id="cat-root" transform="translate(152, 540)" filter="url(#shadow-sm)">
        <ellipse id="cat-shadow" cx="0" cy="14" rx="33" ry="7" fill="#3a2618" opacity="0.22" />
        <g id="cat-body-scale">
          <g id="pose-sleep" class="cat-breathing">
            <path id="cat-tail-sleep" d="M22 10 C42 12 45 -5 28 -10" fill="none" stroke="url(#cat-brown-3d)" stroke-width="8.2" stroke-linecap="round" />
            <circle id="cat-tail-sleep-tip" cx="28" cy="-10" r="4" fill="url(#cat-white-3d)" />
            <path d="M-30 11 C-32 -11 12 -17 28 -3 C33 2 31 12 20 13 L-20 13 Z" fill="url(#cat-white-3d)" />
            <g id="cat-sleep-fur" clip-path="url(#cat-sleep-clip)"></g>
            <path d="M-6 -12 C12 -15 25 -8 24 4 C14 7 2 5 -8 -2 Z" fill="url(#cat-brown-3d)" />
            <path d="M-22 -9 C-4 -14 15 -11 27 -2" fill="none" stroke="url(#rim-light-grad)" stroke-width="2.8" stroke-linecap="round" />
            <g transform="translate(-19, 3)">
              <path class="ear-twitch-r" d="M-13 -8 L-16 -24 L-2 -14 Z" fill="url(#cat-brown-3d)" /><path d="M3 -13 L13 -24 L14 -8 Z" fill="url(#cat-brown-3d)" />
              <path d="M-15 0 C-15 -11 15 -11 15 0 C15 9 8 12 0 12 C-8 12 -15 9 -15 0 Z" fill="url(#cat-white-3d)" />
              <path d="M-8 2 Q-4 5 -1 2 M4 2 Q8 5 11 2" fill="none" stroke="#4a382c" stroke-width="1.8" stroke-linecap="round" />
              <circle cx="1.5" cy="5.5" r="1.9" fill="#e6a69c" />
            </g>
          </g>
          <g id="pose-stretch" style="display:none; --st-hx:-36px; --st-hy:11px; --st-dur:2.1s;">
            <path id="cat-tail-stretch" d="M22 -10 C32 -28 38 -40 28 -47" fill="none" stroke="url(#cat-brown-3d)" stroke-width="7.6" stroke-linecap="round" />
            <circle id="cat-tail-stretch-tip" cx="28" cy="-47" r="4.1" fill="url(#cat-white-3d)" />
            <g class="st-hind">
              <path d="M16 1 L20 15 M23 0 L28 15" stroke="url(#cat-brown-3d)" stroke-width="5.8" stroke-linecap="round" />
              <ellipse cx="18" cy="-1" rx="10" ry="10.5" fill="url(#cat-brown-3d)" />
            </g>
            <g class="st-torso">
              <path d="M-23 12 C-17 -13 12 -20 27 -9 L22 12 Z" fill="url(#cat-white-3d)" />
              <path d="M-2 -15 C14 -19 25 -15 27 -8 C17 -5 7 -7 -2 -15 Z" fill="url(#cat-brown-3d)" />
            </g>
            <g class="st-front-paws">
              <path d="M-20 9.5 L-43 12.5" stroke="url(#cat-white-3d)" stroke-width="6.5" stroke-linecap="round" />
              <path d="M-15 12 L-38 14.8" stroke="#ebe2d5" stroke-width="5.5" stroke-linecap="round" />
              <g class="st-paw-tips">
                <circle cx="-44.5" cy="12.8" r="3.4" fill="#fffdf8" />
                <circle cx="-39.5" cy="15" r="3" fill="#efe6d8" />
              </g>
            </g>
            <g class="st-head" transform="translate(-36, 11)">
              <g class="st-ear-back">
                <path d="M-10 -4 L-13 -18 L-1 -9 Z" fill="url(#cat-brown-3d)" />
                <path d="M2 -9 L10 -18 L11 -4 Z" fill="url(#cat-brown-3d)" />
              </g>
              <ellipse cx="0" cy="0" rx="12.6" ry="10" fill="url(#cat-white-3d)" />
              <path d="M-7 0 Q-3.5 -2.5 -0.5 0 M2 0 Q5.5 -2.5 8.5 0" fill="none" stroke="#4a382c" stroke-width="1.6" stroke-linecap="round" />
              <ellipse class="st-yawn" cx="1" cy="5.8" rx="3.2" ry="3" fill="#d98c93" opacity="0" />
              <circle cx="1" cy="3.2" r="1.7" fill="#e6a69c" />
            </g>
          </g>
          <g id="pose-active" style="display:none;">
            <path id="cat-tail-awake" d="M-24 2 C-42 -4 -48 -24 -34 -38" fill="none" stroke="url(#cat-brown-3d)" stroke-width="8" stroke-linecap="round" />
            <circle id="cat-tail-awake-tip" cx="-34" cy="-38" r="4.5" fill="url(#cat-white-3d)" />
            <path d="M-24 10 C-28 -10 -12 -18 14 -14 C24 -12 28 -2 24 10 Z" fill="url(#cat-white-3d)" />
            <g id="cat-active-fur" clip-path="url(#cat-active-clip)"></g>
            <path d="M-14 -14 C-4 -18 10 -16 14 -6 C6 -1 -6 -3 -14 -14 Z" fill="url(#cat-brown-3d)" />
            <rect x="-21" y="2" width="8.5" height="16" rx="4.2" fill="#ebe2d5" /><rect x="-12" y="3" width="8.5" height="16" rx="4.2" fill="url(#cat-white-3d)" />
            <rect x="8" y="3" width="8.5" height="16" rx="4.2" fill="#ebe2d5" /><rect x="17" y="3" width="8.5" height="16" rx="4.2" fill="url(#cat-white-3d)" />
            <g id="cat-head-group" transform="translate(18, -18)">
              <path class="ear-twitch" d="M-13 -3 L-16 -22 L-1 -8 Z" fill="url(#cat-brown-3d)" />
              <path class="ear-twitch-r" d="M2 -8 L14 -22 L15 -3 Z" fill="url(#cat-brown-3d)" />
              <path d="M-14 0 C-14 -10 14 -10 14 0 C14 9 7 12 0 12 C-7 12 -14 9 -14 0 Z" fill="url(#cat-white-3d)" />
              <g id="cat-eyes-open">
                <circle cx="-4" cy="-0.5" r="3.1" fill="url(#iris-amber-grad)" /><circle cx="6.5" cy="-0.5" r="3.1" fill="url(#iris-amber-grad)" />
                <g id="cat-pupils">
                  <ellipse cx="-4" cy="-0.5" rx="1.35" ry="2.45" fill="#1c1510" /><circle cx="-4.8" cy="-1.4" r="0.85" fill="#fff" />
                  <ellipse cx="6.5" cy="-0.5" rx="1.35" ry="2.45" fill="#1c1510" /><circle cx="5.7" cy="-1.4" r="0.85" fill="#fff" />
                </g>
              </g>
              <g id="cat-eyes-closed" style="display:none;">
                <path d="M-6.8 -0.2 Q-4 -2.8 -1.2 -0.2 M3.7 -0.2 Q6.5 -2.8 9.3 -0.2" fill="none" stroke="#3a2d24" stroke-width="1.8" stroke-linecap="round" />
              </g>
              <circle cx="1.2" cy="3.5" r="1.8" fill="#e6a69c" />
            </g>
          </g>
          <g id="pose-belly" style="display:none;">
            <path id="cat-tail-belly" d="M-26 9 C-38 11 -46 6 -50 -1" fill="none" stroke="url(#cat-brown-3d)" stroke-width="7.2" stroke-linecap="round" />
            <circle id="cat-tail-belly-tip" cx="-50" cy="-1" r="3.8" fill="url(#cat-white-3d)" />
            <!-- Soft white/brown body resting flat on its back -->
            <ellipse cx="0" cy="7.2" rx="27" ry="10.2" fill="url(#cat-white-3d)" />
            <path d="M-24 6 C-26 14 -12 17 -2 15 C-10 12 -18 8 -24 6 Z" fill="url(#cat-brown-3d)" opacity="0.88" />
            <path d="M22 4 C26 12 16 17 6 15 C14 11 19 8 22 4 Z" fill="url(#cat-brown-3d)" opacity="0.88" />
            <!-- Cozy fluffy cream belly facing up -->
            <ellipse cx="-1" cy="2.8" rx="18" ry="6.2" fill="#fffdf8" />
            <ellipse cx="-1" cy="2.2" rx="11.5" ry="3.6" fill="#fff7eb" opacity="0.9" />
            <!-- Cute curled paws up in the air -->
            <g id="cat-belly-paws">
              <path d="M-16 2.5 Q-19 -6 -14.5 -8.5" fill="none" stroke="#ebe2d5" stroke-width="5.6" stroke-linecap="round" />
              <circle cx="-14.2" cy="-8.8" r="2.8" fill="#fffdf8" />
              <circle cx="-14.2" cy="-9.2" r="1.4" fill="#e6a69c" />
              <path d="M-9 1 Q-10.5 -8 -6.5 -10.5" fill="none" stroke="url(#cat-white-3d)" stroke-width="5.4" stroke-linecap="round" />
              <circle cx="-6.3" cy="-10.8" r="2.7" fill="#fffdf8" />
              <circle cx="-6.3" cy="-11.2" r="1.3" fill="#e6a69c" />
              <path d="M6.5 1 Q7.5 -7.5 11.2 -9.8" fill="none" stroke="#ebe2d5" stroke-width="5.6" stroke-linecap="round" />
              <circle cx="11.5" cy="-10.1" r="2.7" fill="#fffdf8" />
              <circle cx="11.5" cy="-10.5" r="1.3" fill="#e6a69c" />
              <path d="M13 2.5 Q15.5 -5 18.8 -7.2" fill="none" stroke="url(#cat-white-3d)" stroke-width="5.4" stroke-linecap="round" />
              <circle cx="19" cy="-7.4" r="2.6" fill="#fffdf8" />
              <circle cx="19" cy="-7.8" r="1.25" fill="#e6a69c" />
            </g>
            <!-- Happy head resting sideways on the right -->
            <g transform="translate(24, 4.5) rotate(16)">
              <path d="M-11 -4 L-14 -17 L-1 -8 Z" fill="url(#cat-brown-3d)" />
              <path d="M2 -8 L12 -17 L13 -4 Z" fill="url(#cat-brown-3d)" />
              <ellipse cx="0" cy="0" rx="13" ry="10" fill="url(#cat-white-3d)" />
              <path d="M-7 -0.8 Q-4 -3.6 -1 -0.8 M2.2 -0.8 Q5.2 -3.6 8.2 -0.8" fill="none" stroke="#3a2d24" stroke-width="1.75" stroke-linecap="round" />
              <circle cx="-7" cy="3.2" r="2" fill="#e6a69c" opacity="0.45" />
              <circle cx="8" cy="3.2" r="2" fill="#e6a69c" opacity="0.45" />
              <circle cx="0.6" cy="2.9" r="1.65" fill="#e6a69c" />
            </g>
          </g>
          <g id="pose-jump" style="display:none;">
            <path id="cat-tail-jump" d="M-24 -2 C-39 -2 -48 -10 -53 -17" fill="none" stroke="url(#cat-brown-3d)" stroke-width="7.4" stroke-linecap="round" />
            <circle id="cat-tail-jump-tip" cx="-53" cy="-17" r="4.1" fill="url(#cat-white-3d)" />
            <path d="M-20 4 L-36 12 M-17 0 L-32 6" stroke="url(#cat-brown-3d)" stroke-width="6.2" stroke-linecap="round" />
            <path d="M20 2 L35 10 M17 5 L31 14" stroke="url(#cat-white-3d)" stroke-width="5.8" stroke-linecap="round" />
            <ellipse cx="0" cy="-2" rx="25" ry="10.2" fill="url(#cat-white-3d)" transform="rotate(-7 0 -2)" />
            <path d="M-12 -10 C4 -14 14 -10 16 -2 C4 2 -6 0 -14 -6 Z" fill="url(#cat-brown-3d)" transform="rotate(-7 0 -2)" />
            <g transform="translate(22, -9)">
              <path d="M-11 -4 L-14 -19 L-1 -8 Z" fill="url(#cat-brown-3d)" />
              <path d="M2 -8 L12 -19 L13 -4 Z" fill="url(#cat-brown-3d)" />
              <ellipse cx="0" cy="0" rx="13" ry="10.2" fill="url(#cat-white-3d)" />
              <circle cx="-3.5" cy="-0.5" r="2.7" fill="url(#iris-amber-grad)" />
              <circle cx="5.8" cy="-0.5" r="2.7" fill="url(#iris-amber-grad)" />
              <circle cx="-3.2" cy="-0.8" r="1.3" fill="#1c1510" />
              <circle cx="6.1" cy="-0.8" r="1.3" fill="#1c1510" />
              <circle cx="1.2" cy="3.1" r="1.6" fill="#e6a69c" />
            </g>
          </g>
          <g id="zzz-group" transform="translate(-8, -22)">
            <text class="zzz-1" x="0" y="0" font-size="15" font-weight="700" fill="#8d6e54">z</text>
            <text class="zzz-2" x="9" y="-7" font-size="19" font-weight="700" fill="#a67c58">Z</text>
            <text class="zzz-3" x="2" y="-14" font-size="13" font-weight="700" fill="#c77b58">z</text>
            <text id="zzz-refuge" x="17" y="-18" font-size="12" font-weight="700" fill="#d9a679" opacity="0">z</text>
          </g>
          <g id="cat-bubble" opacity="0" transform="translate(10, -48)">
            <g id="cat-bubble-orient">
              <rect x="-24" y="-14" width="48" height="23" rx="11.5" fill="#fffdf8" />
              <text id="bubble-text" x="0" y="1.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#c77b58">miao ♥</text>
            </g>
          </g>
        </g>
      </g>
      <g id="layer-cat-hearts" pointer-events="none"></g>
    `;

    populateFur('cat-sleep-fur', 16, { xMin: -26, xMax: 24, yMin: -6, yMax: 12 }, ['#fffdf8', '#c9a27c', '#8c6647']);
    populateFur('cat-active-fur', 14, { xMin: -22, xMax: 22, yMin: -10, yMax: 9 }, ['#fffdf8', '#c9a27c', '#8c6647']);
    populateFur('kitten-sleep-fur', 12, { xMin: -20, xMax: 20, yMin: -4, yMax: 10 }, ['#cbd1d8', '#686f78', '#4f555e']);
    populateFur('kitten-active-fur', 10, { xMin: -10, xMax: 12, yMin: -8, yMax: 8 }, ['#cbd1d8', '#686f78', '#4f555e']);
    startTailLoop();
  }

  function spawnHearts(x, y, count = 2) {
    const layer = document.getElementById('layer-cat-hearts');
    if (!layer) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < count; i++) {
      const t = document.createElementNS(svgNS, 'text');
      t.setAttribute('x', (x + (i - (count - 1) / 2) * 14).toFixed(1));
      t.setAttribute('y', y.toFixed(1));
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', i % 2 === 0 ? '13' : '11');
      t.setAttribute('fill', i % 2 === 0 ? '#e3968a' : '#f2c1a6');
      t.textContent = '♥';
      t.classList.add('interact-heart');
      t.style.setProperty('--hx', `${(i % 2 === 0 ? 1 : -1) * (5 + i * 3)}px`);
      t.style.animationDelay = `${(i * 0.22).toFixed(2)}s`;
      layer.appendChild(t);
      setTimeout(() => t.remove(), 2200);
    }
  }

  function bindEvents() {
    const catRoot = document.getElementById('cat-root');
    const catBodyScale = document.getElementById('cat-body-scale');
    const catShadow = document.getElementById('cat-shadow');
    const poseSleep = document.getElementById('pose-sleep');
    const poseStretch = document.getElementById('pose-stretch');
    const poseActive = document.getElementById('pose-active');
    const poseBelly = document.getElementById('pose-belly');
    const catBellyPaws = document.getElementById('cat-belly-paws');
    const poseJump = document.getElementById('pose-jump');
    const zzzGroup = document.getElementById('zzz-group');
    const catHead = document.getElementById('cat-head-group');
    const catPupils = document.getElementById('cat-pupils');
    const catEyesOpen = document.getElementById('cat-eyes-open');
    const catEyesClosed = document.getElementById('cat-eyes-closed');
    const catBubble = document.getElementById('cat-bubble');
    const bubbleText = document.getElementById('bubble-text');

    const kittenRoot = document.getElementById('kitten-root');
    const kittenBodyScale = document.getElementById('kitten-body-scale');
    const kittenShadow = document.getElementById('kitten-shadow');
    const kittenSleep = document.getElementById('kitten-pose-sleep');
    const kittenStretch = document.getElementById('kitten-pose-stretch');
    const kittenAwake = document.getElementById('kitten-pose-awake');
    const kittenBelly = document.getElementById('kitten-pose-belly');
    const kittenBellyPaws = document.getElementById('kitten-belly-paws');
    const kittenJump = document.getElementById('kitten-pose-jump');
    const kittenFrontPaw = document.getElementById('kitten-front-paw');
    const kittenZzz = document.getElementById('kitten-zzz');
    const kittenHead = document.getElementById('kitten-head-group');
    const kittenPupils = document.getElementById('kitten-pupils');
    const kittenEyesOpen = document.getElementById('kitten-eyes-open');
    const kittenEyesClosed = document.getElementById('kitten-eyes-closed');
    const kittenBubble = document.getElementById('kitten-bubble');
    const kittenBubbleText = document.getElementById('kitten-bubble-text');

    const catBubbleOrient = document.getElementById('cat-bubble-orient');
    const setCatTransform = (x, y, sx = 1, sy = 1, rot = 0) => {
      catRoot.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
      catBodyScale.setAttribute('transform', `scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${rot.toFixed(1)})`);
      if (catBubbleOrient) catBubbleOrient.setAttribute('transform', `scale(${sx < 0 ? -1 : 1}, 1)`);
    };

    const setKittenTransform = (x, y, sx = 1, sy = 1, rot = 0) => {
      kittenRoot.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
      kittenBodyScale.setAttribute('transform', `scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${rot.toFixed(1)})`);
    };

    const showBubble = (text) => {
      bubbleText.textContent = text;
      catBubble.classList.remove('bubble-active');
      void catBubble.offsetWidth;
      catBubble.classList.add('bubble-active');
    };

    const showKittenBubble = (text) => {
      kittenBubbleText.textContent = text;
      kittenBubble.classList.remove('kitten-bubble-active');
      void kittenBubble.offsetWidth;
      kittenBubble.classList.add('kitten-bubble-active');
    };

    const blinkEyes = (openEl, closedEl, dur = 190) => {
      if (!openEl || !closedEl) return;
      openEl.style.display = 'none';
      closedEl.style.display = 'block';
      setTimeout(() => {
        closedEl.style.display = 'none';
        openEl.style.display = 'block';
      }, dur);
    };

    const catLookAround = () => {
      if (catState !== 'awake') return;
      catHead.setAttribute('transform', 'translate(18, -18) rotate(-8)');
      catPupils.setAttribute('transform', 'translate(-2, 0)');
      setTimeout(() => {
        if (catState !== 'awake') return;
        catHead.setAttribute('transform', 'translate(18, -18) rotate(8)');
        catPupils.setAttribute('transform', 'translate(2, 0)');
      }, 650);
      setTimeout(() => {
        if (catState !== 'awake') return;
        catHead.setAttribute('transform', 'translate(18, -18) rotate(0)');
        catPupils.setAttribute('transform', 'translate(0, 0)');
      }, 1350);
    };

    const kittenLookAround = () => {
      if (kittenState !== 'awake') return;
      kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(-8)');
      kittenPupils.setAttribute('transform', 'translate(-1.5, 0)');
      setTimeout(() => {
        if (kittenState !== 'awake') return;
        kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(8)');
        kittenPupils.setAttribute('transform', 'translate(1.8, 0)');
      }, 560);
      setTimeout(() => {
        if (kittenState !== 'awake') return;
        kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(0)');
        kittenPupils.setAttribute('transform', 'translate(0, 0)');
      }, 1150);
    };

    const playCatStretch = (done) => {
      if (isStretching || isJumping) return;
      isStretching = true;
      catMood = 'stretch';
      poseSleep.style.display = 'none';
      poseActive.style.display = 'none';
      poseBelly.style.display = 'none';
      poseJump.style.display = 'none';
      poseStretch.style.display = 'block';
      poseStretch.classList.remove('is-stretching');
      void poseStretch.offsetWidth;
      poseStretch.classList.add('is-stretching');
      setTimeout(() => {
        poseStretch.classList.remove('is-stretching');
        poseStretch.style.display = 'none';
        poseActive.style.display = 'block';
        isStretching = false;
        catMood = 'idle';
        blinkEyes(catEyesOpen, catEyesClosed, 220);
        if (done) done();
      }, 2120);
    };

    const playKittenStretch = (done) => {
      if (isKittenStretching || isKittenJumping) return;
      isKittenStretching = true;
      kittenMood = 'stretch';
      kittenSleep.style.display = 'none';
      kittenAwake.style.display = 'none';
      kittenBelly.style.display = 'none';
      kittenJump.style.display = 'none';
      kittenStretch.style.display = 'block';
      kittenStretch.classList.remove('is-stretching');
      void kittenStretch.offsetWidth;
      kittenStretch.classList.add('is-stretching');
      setTimeout(() => {
        kittenStretch.classList.remove('is-stretching');
        kittenStretch.style.display = 'none';
        kittenAwake.style.display = 'block';
        isKittenStretching = false;
        kittenMood = 'happy';
        blinkEyes(kittenEyesOpen, kittenEyesClosed, 200);
        setTimeout(() => { if (kittenMood === 'happy') kittenMood = 'idle'; }, 1600);
        if (done) done();
      }, 1870);
    };

    // Shared physics jump with crouch anticipation, parabolic arc, body pitch & soft landing
    const jumpEntity = ({
      start, end, isKitten, setTransform, shadowEl,
      poseAwakeEl, poseJumpEl, setMood, setJumpingFlag, onDone
    }) => {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const dist = Math.hypot(dx, dy);
      // Facing rule: awake kitten faces LEFT (-1 = faces left naturally in SVG? no, kitten head is at x=-4 -> faces left when sx=1!)
      // Big cat active pose faces RIGHT when sx=1 (head at x=+18)
      const travelSign = isKitten
        ? (dx >= 0 ? -1 : 1)
        : (dx >= 0 ? 1 : -1);

      setJumpingFlag(true);
      setMood('curious');

      // Stage 1: Anticipation crouch (with playful rear wiggle on the kitten!)
      const crouchMs = isKitten ? 220 : 190;
      const tCrouch = performance.now();
      const crouchStep = (now) => {
        const p = Math.min((now - tCrouch) / crouchMs, 1);
        const wiggle = isKitten && dist > 60 ? Math.sin(p * Math.PI * 5) * 1.8 * (1 - p) : 0;
        const sqX = 1 + 0.14 * Math.sin(p * Math.PI * 0.5);
        const sqY = 1 - 0.18 * Math.sin(p * Math.PI * 0.5);
        setTransform(start.x + wiggle, start.y + 3 * p, sqX * travelSign, sqY, 0);
        if (p < 1) {
          requestAnimationFrame(crouchStep);
        } else {
          launch();
        }
      };

      const launch = () => {
        poseAwakeEl.style.display = 'none';
        poseJumpEl.style.display = 'block';
        setMood('jump');
        if (shadowEl) shadowEl.style.opacity = '0';

        const duration = Math.min(780, Math.max(460, 400 + dist * 0.95));
        const arc = Math.min(130, Math.max(44, dist * 0.24 + Math.abs(dy) * 0.35 + 24));
        const t0 = performance.now();

        const fly = (now) => {
          const t = Math.min((now - t0) / duration, 1);
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const x = start.x + dx * ease;
          const y = (start.y + dy * ease) - Math.sin(t * Math.PI) * arc;
          // Tangent pitch gives super natural takeoff upward / landing downward lean
          const vertSlope = Math.cos(t * Math.PI);
          const pitch = Math.max(-18, Math.min(18, -vertSlope * (isKitten ? -15 : 15)));
          const stretchX = 1 + 0.08 * Math.sin(t * Math.PI);
          const stretchY = 1 - 0.05 * Math.sin(t * Math.PI);
          setTransform(x, y, stretchX * travelSign, stretchY, pitch);

          if (t < 1) {
            requestAnimationFrame(fly);
          } else {
            land();
          }
        };
        requestAnimationFrame(fly);
      };

      const land = () => {
        poseJumpEl.style.display = 'none';
        poseAwakeEl.style.display = 'block';
        if (shadowEl) shadowEl.style.opacity = isKitten ? '0.2' : '0.22';
        const endScale = end.facing;
        setMood('happy');

        const landMs = 200;
        const tL = performance.now();
        const settle = (now) => {
          const p = Math.min((now - tL) / landMs, 1);
          const damp = Math.sin(p * Math.PI) * (1 - p * 0.35);
          const sx = 1 + 0.13 * damp;
          const sy = 1 - 0.14 * damp;
          setTransform(end.x, end.y + 2.5 * damp, sx * endScale, sy, 0);
          if (p < 1) {
            requestAnimationFrame(settle);
          } else {
            setTransform(end.x, end.y, endScale, 1, 0);
            setJumpingFlag(false);
            if (onDone) onDone();
          }
        };
        requestAnimationFrame(settle);
      };

      requestAnimationFrame(crouchStep);
    };

    const jumpTo = (targetIdx, cb) => {
      if (isJumping || isStretching) return;
      const start = { ...catPos };
      const end = SPOTS[targetIdx];
      jumpEntity({
        start, end, isKitten: false,
        setTransform: setCatTransform,
        shadowEl: catShadow,
        poseAwakeEl: poseActive,
        poseJumpEl: poseJump,
        setMood: (m) => { catMood = m; },
        setJumpingFlag: (v) => { isJumping = v; },
        onDone: () => {
          spotIndex = targetIdx;
          catPos = { ...end };
          setTimeout(() => { if (catMood === 'happy') catMood = 'idle'; }, 1200);
          if (cb) cb();
          maybeTriggerInteraction();
        }
      });
    };

    const jumpKittenTo = (target, spotIdxOrNull, cb, opts = {}) => {
      if (isKittenJumping || isKittenStretching) return;
      const start = { ...kittenPos };
      // Make sure kitten's SVG facing matches orientation (default kitten SVG faces left -> sx=1 faces left, sx=-1 faces right)
      const end = { ...target };
      jumpEntity({
        start, end, isKitten: true,
        setTransform: setKittenTransform,
        shadowEl: kittenShadow,
        poseAwakeEl: kittenAwake,
        poseJumpEl: kittenJump,
        setMood: (m) => { kittenMood = m; },
        setJumpingFlag: (v) => { isKittenJumping = v; },
        onDone: () => {
          if (spotIdxOrNull !== null) kittenSpotIdx = spotIdxOrNull;
          kittenPos = { ...end };
          if (cb) cb();
          if (!opts.skipInteraction) maybeTriggerInteraction();
        }
      });
    };

    // Pick a cute landing spot right next to the big cat so they can touch/intertwine tails
    const companionSpotForBigCat = () => {
      const bx = catPos.x;
      const by = catPos.y;
      // Choose side with room inside the frame (450px wide)
      if (bx < 100) return { id: 'companion', x: bx + 48, y: by, facing: 1 }; // kitten faces left toward big cat
      if (bx > 310) return { id: 'companion', x: bx - 46, y: by, facing: -1 }; // kitten faces right toward big cat
      if (by === 428) return { id: 'companion', x: bx - 44, y: by + 4, facing: -1 };
      return { id: 'companion', x: bx + 48, y: by, facing: 1 };
    };

    const maybeTriggerInteraction = () => {
      const now = Date.now();
      if (now < interactCooldownUntil) return;
      if (isJumping || isKittenJumping || isStretching || isKittenStretching || isCatRolling || isKittenRolling) return;
      if (kittenState === 'sleep') return;
      if (document.body.classList.contains('phase-night') && catState === 'sleep') return;

      const dist = Math.hypot(catPos.x - kittenPos.x, catPos.y - kittenPos.y);
      if (dist > 88) return;

      interactCooldownUntil = now + 4500;

      // Orient both cats to face each other!
      const kittenIsRight = kittenPos.x >= catPos.x;
      catPos.facing = kittenIsRight ? 1 : -1;
      kittenPos.facing = kittenIsRight ? 1 : -1; // kitten SVG naturally faces left when sx=1

      // If big cat was asleep, wake it gently with a blink & tail lift!
      if (catState === 'sleep') {
        catState = 'awake';
        zzzGroup.style.display = 'none';
        poseSleep.style.display = 'none';
        poseStretch.style.display = 'none';
        poseActive.style.display = 'block';
      }
      setCatTransform(catPos.x, catPos.y, catPos.facing, 1, 0);
      setKittenTransform(kittenPos.x, kittenPos.y, kittenPos.facing, 1, 0);

      const roll = Math.random();
      if (roll < 0.28) {
        // 1. Synchronized Tail Greeting ("question-mark" swaying tails!)
        catMood = 'interact';
        kittenMood = 'interact';
        showKittenBubble('mrrp ♥');
        setTimeout(() => showBubble('prrr ♥'), 420);
        spawnHearts((catPos.x + kittenPos.x) / 2, Math.min(catPos.y, kittenPos.y) - 34, 2);
        catHead.setAttribute('transform', 'translate(18, -18) rotate(-6)');
        kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(-7)');
        setTimeout(() => blinkEyes(catEyesOpen, catEyesClosed, 280), 650);
        setTimeout(() => blinkEyes(kittenEyesOpen, kittenEyesClosed, 260), 820);
        setTimeout(() => {
          if (catState === 'awake') {
            catMood = 'idle';
            catHead.setAttribute('transform', 'translate(18, -18) rotate(0)');
          }
          if (kittenState === 'awake') {
            kittenMood = 'idle';
            kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(0)');
          }
        }, 3400);
      } else if (roll < 0.56) {
        // 2. Nose-to-Nose Boop!
        catMood = 'interact';
        kittenMood = 'interact';
        const step = 8;
        const catBoopX = catPos.x + (kittenIsRight ? step : -step);
        const kitBoopX = kittenPos.x + (kittenIsRight ? -step : step);
        setCatTransform(catBoopX, catPos.y, catPos.facing, 1, kittenIsRight ? 4 : -4);
        setKittenTransform(kitBoopX, kittenPos.y, kittenPos.facing, 1, kittenIsRight ? -5 : 5);
        catHead.setAttribute('transform', 'translate(20, -16) rotate(8)');
        kittenHead.setAttribute('transform', 'translate(-6, -13) rotate(-10)');
        showKittenBubble('boop!');
        spawnHearts((catPos.x + kittenPos.x) / 2, Math.min(catPos.y, kittenPos.y) - 22, 1);
        setTimeout(() => {
          blinkEyes(catEyesOpen, catEyesClosed, 220);
          blinkEyes(kittenEyesOpen, kittenEyesClosed, 220);
        }, 460);
        setTimeout(() => {
          showBubble('prrr ♥');
          setCatTransform(catPos.x, catPos.y, catPos.facing, 1, 0);
          setKittenTransform(kittenPos.x, kittenPos.y, kittenPos.facing, 1, 0);
          catHead.setAttribute('transform', 'translate(18, -18) rotate(0)');
          kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(0)');
        }, 1250);
        setTimeout(() => {
          if (catState === 'awake') catMood = 'idle';
          if (kittenState === 'awake') kittenMood = 'idle';
        }, 2800);
      } else if (roll < 0.80) {
        // 3. Playful Tail Bat! Turn big cat's tail toward the kitten so it literally swats at the swishing tail
        catPos.facing = kittenIsRight ? -1 : 1;
        setCatTransform(catPos.x, catPos.y, catPos.facing, 1, 0);
        catMood = 'playful';
        kittenMood = 'playful';
        showKittenBubble('hop!');
        if (kittenFrontPaw) {
          kittenFrontPaw.classList.remove('kitten-paw-bat');
          void kittenFrontPaw.offsetWidth;
          kittenFrontPaw.classList.add('kitten-paw-bat');
        }
        catHead.setAttribute('transform', 'translate(18, -18) rotate(-10)');
        catPupils.setAttribute('transform', 'translate(-2, 1)');
        setTimeout(() => {
          showBubble('miao?');
          // Tiny playful bounce by the kitten
          setKittenTransform(kittenPos.x, kittenPos.y - 7, kittenPos.facing, 1.04, 0);
          setTimeout(() => setKittenTransform(kittenPos.x, kittenPos.y, kittenPos.facing, 1, 0), 170);
        }, 480);
        setTimeout(() => {
          if (catState === 'awake') {
            catMood = 'idle';
            catHead.setAttribute('transform', 'translate(18, -18) rotate(0)');
            catPupils.setAttribute('transform', 'translate(0, 0)');
          }
          if (kittenState === 'awake') {
            kittenMood = 'happy';
            setTimeout(() => { if (kittenMood === 'happy') kittenMood = 'idle'; }, 1000);
          }
        }, 2600);
      } else {
        // 4. Cozy Nuzzle & Purring Tail Sway
        catMood = 'purr';
        kittenMood = 'purr';
        const nuzzleX = kittenIsRight ? kittenPos.x - 6 : kittenPos.x + 6;
        setKittenTransform(nuzzleX, kittenPos.y, kittenPos.facing, 1, 0);
        showBubble('fusa ♥');
        setTimeout(() => showKittenBubble('prrr'), 520);
        spawnHearts((catPos.x + kittenPos.x) / 2, Math.min(catPos.y, kittenPos.y) - 36, 3);
        blinkEyes(catEyesOpen, catEyesClosed, 320);
        blinkEyes(kittenEyesOpen, kittenEyesClosed, 320);
        setTimeout(() => {
          setKittenTransform(kittenPos.x, kittenPos.y, kittenPos.facing, 1, 0);
          if (catState === 'awake') catMood = 'idle';
          if (kittenState === 'awake') kittenMood = 'idle';
        }, 3100);
      }

      resetCatSleep();
      resetKittenSleep();
    };

    const catsLayer = document.getElementById('layer-cats');
    const catsBehindLayer = document.getElementById('layer-cats-behind');

    const moveToLayer = (el, behind) => {
      if (!el || !catsLayer || !catsBehindLayer) return;
      const target = behind ? catsBehindLayer : catsLayer;
      if (el.parentNode !== target) target.appendChild(el);
    };

    const ensureAwakeVisible = (isKitten) => {
      if (isKitten) {
        moveToLayer(kittenRoot, false);
        isKittenHiding = false;
        isKittenWalking = false;
        kittenRoot.classList.remove('is-stretching');
        isKittenStretching = false;
        kittenSleep.style.display = 'none';
        kittenStretch.style.display = 'none';
        kittenBelly.style.display = 'none';
        kittenJump.style.display = 'none';
        kittenZzz.style.display = 'none';
        kittenAwake.style.display = 'block';
        kittenState = 'awake';
        if (kittenShadow) kittenShadow.style.opacity = '0.2';
      } else {
        moveToLayer(catRoot, false);
        isCatHiding = false;
        isCatWalking = false;
        catRoot.classList.remove('is-stretching');
        isStretching = false;
        poseSleep.style.display = 'none';
        poseStretch.style.display = 'none';
        poseBelly.style.display = 'none';
        poseJump.style.display = 'none';
        zzzGroup.style.display = 'none';
        poseActive.style.display = 'block';
        catState = 'awake';
        if (catShadow) catShadow.style.opacity = '0.22';
      }
    };

    // Smooth walking with cute bouncy stride & subtle body pitch
    const walkEntity = ({ start, end, isKitten, speed = 78, setTransform, onCancelCheck, onDone }) => {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) { onDone && onDone(); return; }
      const duration = Math.min(2600, Math.max(420, (dist / speed) * 1000));
      const facing = isKitten ? (dx >= 0 ? -1 : 1) : (dx >= 0 ? 1 : -1);
      const t0 = performance.now();
      if (isKitten) { isKittenWalking = true; kittenMood = 'curious'; }
      else { isCatWalking = true; catMood = 'curious'; }

      const step = (now) => {
        if (onCancelCheck && onCancelCheck()) {
          if (isKitten) isKittenWalking = false;
          else isCatWalking = false;
          return;
        }
        const t = Math.min((now - t0) / duration, 1);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const x = start.x + dx * ease;
        const y = start.y + dy * ease;
        const phase = (now - t0) * 0.018;
        const bob = Math.abs(Math.sin(phase)) * (isKitten ? 3.2 : 2.6);
        const rock = Math.sin(phase) * (isKitten ? 3.8 : 2.8);
        setTransform(x, y - bob, facing, 1, rock);
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          if (isKitten) {
            isKittenWalking = false;
            kittenPos = { x: end.x, y: end.y, facing: end.facing ?? facing };
            setTransform(kittenPos.x, kittenPos.y, kittenPos.facing, 1, 0);
            kittenMood = 'idle';
          } else {
            isCatWalking = false;
            catPos = { x: end.x, y: end.y, facing: end.facing ?? facing };
            setTransform(catPos.x, catPos.y, catPos.facing, 1, 0);
            catMood = 'idle';
          }
          onDone && onDone();
        }
      };
      requestAnimationFrame(step);
    };

    const HIDE_SPOTS_KITTEN = [
      { approach: { x: 344, y: 616, facing: -1 }, peek: { x: 378, y: 558, facing: 1 }, returnSpot: { x: 324, y: 636, facing: -1 }, bubble: 'buu!' },
      { approach: { x: 324, y: 642, facing: -1 }, peek: { x: 324, y: 626, facing: 1 }, returnSpot: { x: 215, y: 690, facing: 1 }, bubble: 'psst!' },
      { approach: { x: 152, y: 446, facing: -1 }, peek: { x: 152, y: 432, facing: -1 }, returnSpot: { x: 152, y: 428, facing: -1 }, bubble: 'cucù!' }
    ];

    const HIDE_SPOTS_CAT = [
      { approach: { x: 152, y: 442, facing: -1 }, peek: { x: 152, y: 432, facing: -1 }, returnSpot: { x: 152, y: 428, facing: -1 } },
      { approach: { x: 324, y: 642, facing: -1 }, peek: { x: 324, y: 628, facing: -1 }, returnSpot: { x: 324, y: 636, facing: -1 } }
    ];

    const playKittenHideSeek = (onDone) => {
      if (isKittenJumping || isKittenStretching || isKittenHiding || isKittenWalking || isKittenRolling) return;
      const pick = HIDE_SPOTS_KITTEN[Math.floor(Math.random() * HIDE_SPOTS_KITTEN.length)];
      ensureAwakeVisible(true);
      jumpKittenTo(pick.approach, null, () => {
        isKittenHiding = true;
        moveToLayer(kittenRoot, true);
        if (kittenShadow) kittenShadow.style.opacity = '0';
        const t0 = performance.now();
        const duckDown = (now) => {
          if (!isKittenHiding) return;
          const p = Math.min((now - t0) / 520, 1);
          const ease = 1 - Math.pow(1 - p, 2);
          const x = pick.approach.x + (pick.peek.x - pick.approach.x) * ease;
          const y = pick.approach.y + (pick.peek.y - pick.approach.y) * ease;
          setKittenTransform(x, y, pick.peek.facing, 1, 0);
          if (p < 1) {
            requestAnimationFrame(duckDown);
          } else {
            kittenMood = 'curious';
            setTimeout(() => {
              if (!isKittenHiding) return;
              // Shy little peek up!
              setKittenTransform(pick.peek.x, pick.peek.y - 8, -pick.peek.facing, 1, 0);
              showKittenBubble(pick.bubble);
              setTimeout(() => {
                if (!isKittenHiding) return;
                // Duck back briefly, then pop right back out into the room!
                setKittenTransform(pick.peek.x, pick.peek.y + 4, pick.peek.facing, 1, 0);
                setTimeout(() => {
                  if (!isKittenHiding) return;
                  moveToLayer(kittenRoot, false);
                  isKittenHiding = false;
                  if (kittenShadow) kittenShadow.style.opacity = '0.2';
                  kittenPos = { x: pick.approach.x, y: pick.approach.y, facing: pick.approach.facing };
                  jumpKittenTo(pick.returnSpot, null, () => {
                    kittenLookAround();
                    onDone && onDone();
                  });
                }, 900);
              }, 1150);
            }, 1400);
          }
        };
        requestAnimationFrame(duckDown);
      });
    };

    const playCatHideSeek = (onDone) => {
      if (isJumping || isStretching || isCatHiding || isCatWalking) return;
      const pick = HIDE_SPOTS_CAT[Math.floor(Math.random() * HIDE_SPOTS_CAT.length)];
      ensureAwakeVisible(false);
      isCatHiding = true;
      moveToLayer(catRoot, true);
      if (catShadow) catShadow.style.opacity = '0';
      const t0 = performance.now();
      const slideIn = (now) => {
        if (!isCatHiding) return;
        const p = Math.min((now - t0) / 560, 1);
        const x = catPos.x + (pick.peek.x - catPos.x) * p;
        const y = catPos.y + (pick.peek.y - catPos.y) * p;
        setCatTransform(x, y, pick.peek.facing, 1, 0);
        if (p < 1) {
          requestAnimationFrame(slideIn);
        } else {
          setTimeout(() => {
            if (!isCatHiding) return;
            setCatTransform(pick.peek.x, pick.peek.y - 9, -pick.peek.facing, 1, 0);
            showBubble('miao?');
            setTimeout(() => {
              if (!isCatHiding) return;
              moveToLayer(catRoot, false);
              isCatHiding = false;
              if (catShadow) catShadow.style.opacity = '0.22';
              catPos = { ...pick.returnSpot };
              setCatTransform(catPos.x, catPos.y, catPos.facing, 1, 0);
              catLookAround();
              onDone && onDone();
            }, 1500);
          }, 1600);
        }
      };
      requestAnimationFrame(slideIn);
    };

    // Only allow tummy-up flops on wide flat surfaces (Persian rug, sofa seat, flat shelf)
    const isOnFlatSurface = (isKitten, pos) => {
      if (pos.y >= 672) return true; // Persian rug / floor
      if (pos.y >= 530 && pos.y <= 550 && pos.x >= 96 && pos.x <= 214) return true; // sofa cushion seat
      if (isKitten && pos.y >= 214 && pos.y <= 224 && pos.x >= 72 && pos.x <= 128) return true; // flat bookshelf
      return false;
    };

    // Cozy grounded tummy-up flop on flat surfaces (or gentle purr cuddle on narrow perches)
    const playRollEntity = ({ isKitten, pos, setTransform, eyesOpen, eyesClosed, pawEl, bubbleFn, onDone }) => {
      ensureAwakeVisible(isKitten);
      if (isKitten) {
        if (isKittenRolling) return;
        isKittenRolling = true;
        kittenMood = 'playful';
      } else {
        if (isCatRolling) return;
        isCatRolling = true;
        catMood = 'purr';
      }

      const flat = isOnFlatSurface(isKitten, pos);
      const awakeEl = isKitten ? kittenAwake : poseActive;
      const bellyEl = isKitten ? kittenBelly : poseBelly;
      const bellyPawsEl = isKitten ? kittenBellyPaws : catBellyPaws;
      const shadowEl = isKitten ? kittenShadow : catShadow;
      const baseShadowRx = isKitten ? 25 : 33;
      const baseShadowOpacity = isKitten ? 0.2 : 0.22;

      spawnHearts(pos.x, pos.y - (isKitten ? 26 : 34), 2);
      if (flat) {
        bubbleFn(isKitten
          ? ['coccole!', 'mrrp ♥', 'prrr~'][Math.floor(Math.random() * 3)]
          : ['prrr ♥', 'coccole!', 'miao~'][Math.floor(Math.random() * 3)]);
      } else {
        bubbleFn(isKitten
          ? ['mrrp ♥', 'prrr~'][Math.floor(Math.random() * 2)]
          : ['prrr ♥', 'miao~'][Math.floor(Math.random() * 2)]);
        blinkEyes(eyesOpen, eyesClosed, 440);
        if (pawEl) {
          pawEl.classList.remove('kitten-paw-bat');
          void pawEl.offsetWidth;
          pawEl.classList.add('kitten-paw-bat');
        }
      }

      const dur = flat ? 1480 : 620;
      const t0 = performance.now();
      let swappedToBelly = false;
      let swappedBack = false;

      const step = (now) => {
        const p = Math.min((now - t0) / dur, 1);

        if (!flat) {
          // Gentle cozy purr & sway on narrow perches (armrest, backrest, pouf, shelf edge)
          const sway = Math.sin(p * Math.PI * 2.5) * 4.5 * (1 - p);
          const sqY = 1 - Math.sin(p * Math.PI) * 0.08;
          const sqX = 1 + Math.sin(p * Math.PI) * 0.05;
          setTransform(pos.x, pos.y + Math.sin(p * Math.PI) * 1.5, sqX * pos.facing, sqY, sway);
        } else if (p < 0.14) {
          // Soft crouch before flopping onto back
          const e = p / 0.14;
          const sqX = 1 + 0.12 * e;
          const sqY = 1 - 0.18 * e;
          setTransform(pos.x, pos.y + 3.2 * e, sqX * pos.facing, sqY, -6 * e * pos.facing);
        } else if (p < 0.86) {
          if (!swappedToBelly) {
            swappedToBelly = true;
            awakeEl.style.display = 'none';
            bellyEl.style.display = 'block';
            if (shadowEl) shadowEl.setAttribute('rx', String(baseShadowRx + 5));
          }
          const w = (p - 0.14) / 0.72;
          const settle = Math.min(1, w / 0.16);
          const wiggle = Math.sin(w * Math.PI * 3.5);
          const angle = wiggle * 5.2 * settle;
          const offsetX = wiggle * 2.2 * settle;
          const offsetY = 2.5 + Math.sin(w * Math.PI * 4) * 0.8;
          const sqX = 1 + 0.04 * Math.sin(w * Math.PI * 3);
          const sqY = 1 - 0.03 * Math.sin(w * Math.PI * 3);
          if (bellyPawsEl) {
            const pawTilt = Math.sin(w * Math.PI * 6) * 4.2;
            const pawShiftY = Math.cos(w * Math.PI * 6) * 1.2;
            bellyPawsEl.setAttribute('transform', `translate(0, ${pawShiftY.toFixed(2)}) rotate(${pawTilt.toFixed(2)})`);
          }
          setTransform(pos.x + offsetX, pos.y + offsetY, sqX * pos.facing, sqY, angle);
        } else {
          if (!swappedBack) {
            swappedBack = true;
            bellyEl.style.display = 'none';
            if (bellyPawsEl) bellyPawsEl.removeAttribute('transform');
            awakeEl.style.display = 'block';
            if (shadowEl) {
              shadowEl.setAttribute('rx', String(baseShadowRx));
              shadowEl.style.opacity = String(baseShadowOpacity);
            }
            blinkEyes(eyesOpen, eyesClosed, 220);
          }
          const r = (p - 0.86) / 0.14;
          const hop = Math.sin(r * Math.PI);
          setTransform(pos.x, pos.y - hop * 4.5, (1 - 0.05 * hop) * pos.facing, 1 + 0.07 * hop, 0);
        }

        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          if (flat) {
            bellyEl.style.display = 'none';
            if (bellyPawsEl) bellyPawsEl.removeAttribute('transform');
            awakeEl.style.display = 'block';
            if (shadowEl) {
              shadowEl.setAttribute('rx', String(baseShadowRx));
              shadowEl.style.opacity = String(baseShadowOpacity);
            }
          }
          setTransform(pos.x, pos.y, pos.facing, 1, 0);
          if (isKitten) {
            isKittenRolling = false;
            kittenMood = 'happy';
            setTimeout(() => { if (kittenMood === 'happy') kittenMood = 'idle'; }, 900);
          } else {
            isCatRolling = false;
            catMood = 'happy';
            setTimeout(() => { if (catMood === 'happy') catMood = 'idle'; }, 900);
          }
          onDone && onDone();
        }
      };
      requestAnimationFrame(step);
    };

    const resetCatSleep = () => {
      clearTimeout(catSleepTimer);
      catSleepTimer = setTimeout(() => {
        if (isJumping || isStretching || isCatWalking || isCatHiding || isCatRolling) return resetCatSleep();
        const sleepNow = () => {
          moveToLayer(catRoot, false);
          catState = 'sleep';
          catMood = 'sleep';
          poseStretch.style.display = 'none';
          poseActive.style.display = 'none';
          poseBelly.style.display = 'none';
          poseJump.style.display = 'none';
          poseSleep.style.display = 'block';
          zzzGroup.style.display = 'block';
          catPos = { ...SPOTS[0] };
          setCatTransform(SPOTS[0].x, SPOTS[0].y, 1, 1, 0);
        };
        if (spotIndex !== 0) jumpTo(0, sleepNow);
        else sleepNow();
      }, 19000);
    };

    const CUDDLE_SPOT = { id: 'cuddle', x: 194, y: 545, facing: 1 };

    const resetKittenSleep = () => {
      clearTimeout(kittenSleepTimer);
      kittenSleepTimer = setTimeout(() => {
        if (isKittenJumping || isKittenStretching || isKittenWalking || isKittenHiding || isKittenRolling) return resetKittenSleep();
        const isNight = document.body.classList.contains('phase-night');
        const shouldCuddle = isNight && catState === 'sleep' && spotIndex === 0;
        const targetSpot = shouldCuddle ? CUDDLE_SPOT : KITTEN_SPOTS[0];
        const targetIdx = shouldCuddle ? -1 : 0;

        const sleepNow = () => {
          moveToLayer(kittenRoot, false);
          kittenState = 'sleep';
          kittenMood = 'sleep';
          kittenSpotIdx = targetIdx;
          kittenStretch.style.display = 'none';
          kittenAwake.style.display = 'none';
          kittenBelly.style.display = 'none';
          kittenJump.style.display = 'none';
          kittenSleep.style.display = 'block';
          kittenZzz.style.display = 'block';
          kittenPos = { ...targetSpot };
          setKittenTransform(targetSpot.x, targetSpot.y, targetSpot.facing, 1, 0);
          if (shouldCuddle) {
            spawnHearts(173, 514, 1);
          }
        };
        if (Math.hypot(kittenPos.x - targetSpot.x, kittenPos.y - targetSpot.y) > 8) {
          ensureAwakeVisible(true);
          jumpKittenTo(targetSpot, targetIdx, sleepNow, { skipInteraction: shouldCuddle });
        } else {
          sleepNow();
        }
      }, 18000);
    };

    // Gentle autonomous big cat routine: occasional waking, walking on the rug & peeking from behind furniture
    const scheduleCatLife = (delayMs) => {
      clearTimeout(catAutoTimer);
      catAutoTimer = setTimeout(() => {
        const isNight = document.body.classList.contains('phase-night');
        if (isNight || isJumping || isStretching || isCatWalking || isCatHiding || isCatRolling) {
          return scheduleCatLife(12000 + Math.random() * 6000);
        }
        if (catState === 'sleep') {
          if (Math.random() < 0.42) {
            catState = 'awake';
            zzzGroup.style.display = 'none';
            showBubble('miao~');
            playCatStretch(() => {
              catLookAround();
              resetCatSleep();
            });
          }
          return scheduleCatLife(16000 + Math.random() * 8000);
        }
        const roll = Math.random();
        if (roll < 0.28) {
          playCatHideSeek(() => resetCatSleep());
        } else if (roll < 0.65 && catPos.y > 650) {
          // Stroll gently across the Persian rug!
          const tx = 145 + Math.random() * 140;
          walkEntity({
            start: { ...catPos },
            end: { x: tx, y: 690, facing: tx >= catPos.x ? 1 : -1 },
            isKitten: false,
            speed: 58,
            setTransform: setCatTransform,
            onCancelCheck: () => isJumping || isCatHiding || isCatRolling,
            onDone: () => resetCatSleep()
          });
        } else if (roll < 0.85) {
          const next = (spotIndex + 1) % SPOTS.length;
          jumpTo(next, () => { catLookAround(); resetCatSleep(); });
        }
        scheduleCatLife(14000 + Math.random() * 9000);
      }, delayMs);
    };
    scheduleCatLife(11000);

    // Autonomous lively grey kitten routine! (Walks, plays hide-and-seek, visits the other cat & explores)
    const scheduleKittenLife = (delayMs) => {
      clearTimeout(kittenAutoTimer);
      kittenAutoTimer = setTimeout(() => {
        const isNight = document.body.classList.contains('phase-night');
        if (isKittenJumping || isKittenStretching || isKittenWalking || isKittenHiding || isKittenRolling || isJumping || isStretching) {
          return scheduleKittenLife(3200);
        }

        if (isNight) {
          // At night keep it peaceful: if sleeping separately, hop down to cuddle next to the big cat
          if (kittenState === 'sleep' && catState === 'sleep' && spotIndex === 0 && Math.hypot(kittenPos.x - CUDDLE_SPOT.x, kittenPos.y - CUDDLE_SPOT.y) > 12) {
            ensureAwakeVisible(true);
            jumpKittenTo(CUDDLE_SPOT, -1, () => {
              moveToLayer(kittenRoot, false);
              kittenState = 'sleep';
              kittenMood = 'sleep';
              kittenAwake.style.display = 'none';
              kittenSleep.style.display = 'block';
              kittenZzz.style.display = 'block';
              kittenPos = { ...CUDDLE_SPOT };
              setKittenTransform(CUDDLE_SPOT.x, CUDDLE_SPOT.y, CUDDLE_SPOT.facing, 1, 0);
              spawnHearts(173, 514, 1);
            }, { skipInteraction: true });
          } else if (kittenState === 'awake' && Math.random() < 0.35) {
            const target = companionSpotForBigCat();
            jumpKittenTo(target, null, () => kittenLookAround());
          } else {
            kittenTailState.twitchVel = (Math.random() > 0.5 ? 1 : -1) * 10;
          }
          return scheduleKittenLife(12000 + Math.random() * 6000);
        }

        if (kittenState === 'sleep') {
          kittenState = 'awake';
          kittenSleep.style.display = 'none';
          kittenZzz.style.display = 'none';
          showKittenBubble('mrrp~');
          playKittenStretch(() => {
            kittenLookAround();
            resetKittenSleep();
            scheduleKittenLife(2600 + Math.random() * 2000);
          });
          return;
        }

        const roll = Math.random();
        const distToCat = Math.hypot(catPos.x - kittenPos.x, catPos.y - kittenPos.y);
        if (roll < 0.24) {
          // Playful hide-and-seek behind plants/pouf/chair!
          playKittenHideSeek(() => resetKittenSleep());
        } else if (roll < 0.54 && kittenPos.y >= 655 && kittenPos.y <= 715) {
          // Walk playfully across the Persian rug!
          const tx = 135 + Math.random() * 195;
          walkEntity({
            start: { ...kittenPos },
            end: { x: tx, y: 690, facing: tx >= kittenPos.x ? -1 : 1 },
            isKitten: true,
            speed: 82,
            setTransform: setKittenTransform,
            onCancelCheck: () => isKittenJumping || isKittenHiding || isKittenRolling,
            onDone: () => {
              kittenLookAround();
              resetKittenSleep();
            }
          });
        } else if (distToCat > 88 && roll < 0.78) {
          const target = companionSpotForBigCat();
          showKittenBubble(['hop!', 'miao!', 'prrr'][Math.floor(Math.random() * 3)]);
          jumpKittenTo(target, null, () => resetKittenSleep());
        } else if (distToCat <= 88 && Math.random() < 0.5) {
          interactCooldownUntil = 0;
          maybeTriggerInteraction();
        } else {
          const nextIdx = (kittenSpotIdx + 1 + Math.floor(Math.random() * 2)) % KITTEN_SPOTS.length;
          jumpKittenTo(KITTEN_SPOTS[nextIdx], nextIdx, () => {
            kittenLookAround();
            resetKittenSleep();
          });
        }

        scheduleKittenLife(6500 + Math.random() * 4800);
      }, delayMs);
    };
    // Start exploring shortly after load so the room feels alive!
    scheduleKittenLife(4200);

    let catLongPressTimer = null;
    let catLongPressFired = false;
    const triggerCatPurr = () => {
      const breathe = document.querySelector('.cat-breathing');
      if (breathe) breathe.style.animationDuration = '6.2s';
      catMood = 'purr';
      showBubble('prrr ♥');
      spawnHearts(catPos.x, catPos.y - 34, 2);
      setTimeout(() => {
        if (breathe) breathe.style.animationDuration = '3.9s';
        if (catState === 'awake') catMood = 'idle';
      }, 2600);
    };

    catRoot.addEventListener('pointerdown', () => {
      catLongPressFired = false;
      clearTimeout(catLongPressTimer);
      catLongPressTimer = setTimeout(() => {
        catLongPressFired = true;
        triggerCatPurr();
      }, 520);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => {
      catRoot.addEventListener(ev, () => clearTimeout(catLongPressTimer));
    });

    catRoot.addEventListener('click', (e) => {
      e.preventDefault();
      if (catLongPressFired) { catLongPressFired = false; return; }
      if (isJumping || isStretching || isCatRolling) return;
      if (catState === 'sleep') {
        catState = 'awake';
        zzzGroup.style.display = 'none';
        showBubble('miao~');
        playCatStretch(() => catLookAround());
        resetCatSleep();
      } else {
        catClickCycle += 1;
        if (catClickCycle % 2 === 1) {
          playRollEntity({
            isKitten: false,
            pos: catPos,
            setTransform: setCatTransform,
            eyesOpen: catEyesOpen,
            eyesClosed: catEyesClosed,
            pawEl: null,
            bubbleFn: showBubble,
            onDone: () => resetCatSleep()
          });
        } else {
          const next = (spotIndex + 1) % SPOTS.length;
          showBubble(['hop!', 'miao ♥', 'prrr', 'zoom!'][next % 4]);
          jumpTo(next, () => { catLookAround(); resetCatSleep(); });
        }
      }
    });

    let kittenTapStreak = 0;
    let kittenStreakReset = null;
    let kittenLongPressTimer = null;
    let kittenLongPressFired = false;

    kittenRoot.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      kittenLongPressFired = false;
      clearTimeout(kittenLongPressTimer);
      kittenLongPressTimer = setTimeout(() => {
        kittenLongPressFired = true;
        const breathe = document.querySelector('.kitten-breathing');
        if (breathe) breathe.style.animationDuration = '5.4s';
        kittenMood = 'purr';
        showKittenBubble('fusa ♥');
        spawnHearts(kittenPos.x, kittenPos.y - 26, 2);
        setTimeout(() => {
          if (breathe) breathe.style.animationDuration = '3.2s';
          if (kittenState === 'awake') kittenMood = 'idle';
        }, 2400);
      }, 520);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => {
      kittenRoot.addEventListener(ev, () => clearTimeout(kittenLongPressTimer));
    });

    kittenRoot.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (kittenLongPressFired) { kittenLongPressFired = false; return; }
      if (isKittenJumping || isKittenStretching || isKittenRolling) return;

      kittenTapStreak += 1;
      clearTimeout(kittenStreakReset);
      kittenStreakReset = setTimeout(() => { kittenTapStreak = 0; }, 3200);
      if (kittenTapStreak >= 3 && !isJumping && !isStretching) {
        kittenTapStreak = 0;
        if (catState === 'awake') {
          catMood = 'curious';
          catHead.setAttribute('transform', 'translate(18, -18) rotate(10)');
          showBubble('miao?');
          setTimeout(() => {
            if (catState === 'awake') {
              catMood = 'idle';
              catHead.setAttribute('transform', 'translate(18, -18) rotate(0)');
            }
          }, 1600);
        }
      }

      if (kittenState === 'sleep') {
        kittenState = 'awake';
        kittenSleep.style.display = 'none';
        kittenZzz.style.display = 'none';
        showKittenBubble('mrrp~');
        playKittenStretch(() => kittenLookAround());
        resetKittenSleep();
        scheduleKittenLife(5200);
      } else {
        kittenClickCycle += 1;
        if (kittenClickCycle % 2 === 1) {
          playRollEntity({
            isKitten: true,
            pos: kittenPos,
            setTransform: setKittenTransform,
            eyesOpen: kittenEyesOpen,
            eyesClosed: kittenEyesClosed,
            pawEl: kittenFrontPaw,
            bubbleFn: showKittenBubble,
            onDone: () => resetKittenSleep()
          });
          scheduleKittenLife(7500);
        } else {
          const distToCat = Math.hypot(catPos.x - kittenPos.x, catPos.y - kittenPos.y);
          if (distToCat > 88 && (kittenSpotIdx % 2 === 0)) {
            showKittenBubble('miao~');
            jumpKittenTo(companionSpotForBigCat(), null, () => resetKittenSleep());
          } else {
            const nextIdx = (kittenSpotIdx + 1) % KITTEN_SPOTS.length;
            showKittenBubble(['hop!', 'prrr', 'zoom!'][nextIdx % 3]);
            jumpKittenTo(KITTEN_SPOTS[nextIdx], nextIdx, () => {
              kittenLookAround();
              resetKittenSleep();
            });
          }
          scheduleKittenLife(7500);
        }
      }
    });
  }

  function reactToFireflies() {
    const catHead = document.getElementById('cat-head-group');
    const catPupils = document.getElementById('cat-pupils');
    const kittenHead = document.getElementById('kitten-head-group');
    const kittenPupils = document.getElementById('kitten-pupils');
    const catBubble = document.getElementById('cat-bubble');
    const bubbleText = document.getElementById('bubble-text');
    const kittenBubble = document.getElementById('kitten-bubble');
    const kittenBubbleText = document.getElementById('kitten-bubble-text');

    if (catState === 'awake' && catHead && catPupils) {
      catHead.setAttribute('transform', 'translate(18, -18) rotate(-14)');
      catPupils.setAttribute('transform', 'translate(-1.5, -2.2)');
      if (bubbleText && catBubble) {
        bubbleText.textContent = '✨';
        catBubble.classList.remove('bubble-active');
        void catBubble.offsetWidth;
        catBubble.classList.add('bubble-active');
      }
      setTimeout(() => {
        if (catState === 'awake') {
          catHead.setAttribute('transform', 'translate(18, -18) rotate(0)');
          catPupils.setAttribute('transform', 'translate(0, 0)');
        }
      }, 1900);
    }

    if (kittenState === 'awake' && kittenHead && kittenPupils) {
      kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(-12)');
      kittenPupils.setAttribute('transform', 'translate(-1.2, -2)');
      if (kittenBubbleText && kittenBubble) {
        kittenBubbleText.textContent = '✨';
        kittenBubble.classList.remove('kitten-bubble-active');
        void kittenBubble.offsetWidth;
        kittenBubble.classList.add('kitten-bubble-active');
      }
      setTimeout(() => {
        if (kittenState === 'awake') {
          kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(0)');
          kittenPupils.setAttribute('transform', 'translate(0, 0)');
        }
      }, 1800);
    }
  }

  function reactToButterfly() {
    const catHead = document.getElementById('cat-head-group');
    const catPupils = document.getElementById('cat-pupils');
    const kittenHead = document.getElementById('kitten-head-group');
    const kittenPupils = document.getElementById('kitten-pupils');
    const kittenPaw = document.getElementById('kitten-front-paw');
    const kittenRoot = document.getElementById('kitten-root');
    const kittenBodyScale = document.getElementById('kitten-body-scale');
    const kittenBubble = document.getElementById('kitten-bubble');
    const kittenBubbleText = document.getElementById('kitten-bubble-text');

    if (catState === 'awake' && catHead && catPupils) {
      catHead.setAttribute('transform', 'translate(18, -18) rotate(12)');
      catPupils.setAttribute('transform', 'translate(1.8, -1.6)');
      setTimeout(() => {
        if (catState === 'awake') {
          catHead.setAttribute('transform', 'translate(18, -18) rotate(0)');
          catPupils.setAttribute('transform', 'translate(0, 0)');
        }
      }, 2800);
    }

    if (kittenState === 'awake' && kittenHead && kittenPupils && !isKittenJumping && !isKittenStretching && !isKittenRolling) {
      kittenMood = 'playful';
      kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(-14)');
      kittenPupils.setAttribute('transform', 'translate(2.1, -2.2)');
      if (kittenBubbleText && kittenBubble) {
        kittenBubbleText.textContent = 'mrrp!';
        kittenBubble.classList.remove('kitten-bubble-active');
        void kittenBubble.offsetWidth;
        kittenBubble.classList.add('kitten-bubble-active');
      }
      if (kittenPaw) {
        kittenPaw.classList.remove('kitten-paw-bat');
        void kittenPaw.offsetWidth;
        kittenPaw.classList.add('kitten-paw-bat');
      }

      // Track the butterfly across the room with two playful mini-hops in place
      const baseX = kittenPos.x;
      const baseY = kittenPos.y;
      const baseFacing = kittenPos.facing;
      const hopStart = performance.now();
      const hopDur = 900;
      const hopStep = (now) => {
        if (isKittenJumping || isKittenRolling || isKittenStretching || kittenState !== 'awake') return;
        const p = Math.min((now - hopStart) / hopDur, 1);
        const bounce = Math.abs(Math.sin(p * Math.PI * 2)) * 9.5 * (1 - p * 0.25);
        const lean = Math.sin(p * Math.PI * 2) * 5;
        if (kittenRoot && kittenBodyScale) {
          kittenRoot.setAttribute('transform', `translate(${baseX.toFixed(1)}, ${(baseY - bounce).toFixed(1)})`);
          kittenBodyScale.setAttribute('transform', `scale(${baseFacing}, 1) rotate(${lean.toFixed(1)})`);
        }
        if (p < 1) requestAnimationFrame(hopStep);
        else if (kittenRoot && kittenBodyScale) {
          kittenRoot.setAttribute('transform', `translate(${baseX.toFixed(1)}, ${baseY.toFixed(1)})`);
          kittenBodyScale.setAttribute('transform', `scale(${baseFacing}, 1) rotate(0)`);
        }
      };
      requestAnimationFrame(hopStep);

      setTimeout(() => {
        if (kittenState === 'awake') {
          kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(8)');
          kittenPupils.setAttribute('transform', 'translate(-2, -1)');
        }
      }, 1600);
      setTimeout(() => {
        if (kittenState === 'awake') {
          kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(0)');
          kittenPupils.setAttribute('transform', 'translate(0, 0)');
          if (kittenMood === 'playful') kittenMood = 'idle';
        }
      }, 3600);
    }
  }

  function reactToBird() {
    const catHead = document.getElementById('cat-head-group');
    const catPupils = document.getElementById('cat-pupils');
    const kittenHead = document.getElementById('kitten-head-group');
    const kittenPupils = document.getElementById('kitten-pupils');
    const kittenBubble = document.getElementById('kitten-bubble');
    const kittenBubbleText = document.getElementById('kitten-bubble-text');

    if (catState === 'awake' && catHead && catPupils) {
      catMood = 'curious';
      catHead.setAttribute('transform', 'translate(18, -18) rotate(-13)');
      catPupils.setAttribute('transform', 'translate(1.5, -2.2)');
      setTimeout(() => {
        if (catState === 'awake') {
          catMood = 'idle';
          catHead.setAttribute('transform', 'translate(18, -18) rotate(0)');
          catPupils.setAttribute('transform', 'translate(0, 0)');
        }
      }, 3800);
    }
    if (kittenState === 'awake' && kittenHead && kittenPupils) {
      kittenMood = 'playful';
      kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(11)');
      kittenPupils.setAttribute('transform', 'translate(1.8, -2)');
      if (kittenBubbleText && kittenBubble) {
        kittenBubbleText.textContent = 'ek ek!';
        kittenBubble.classList.remove('kitten-bubble-active');
        void kittenBubble.offsetWidth;
        kittenBubble.classList.add('kitten-bubble-active');
      }
      setTimeout(() => {
        if (kittenState === 'awake') {
          kittenMood = 'idle';
          kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(0)');
          kittenPupils.setAttribute('transform', 'translate(0, 0)');
        }
      }, 3600);
    }
  }

  function reactToMoth() {
    const catHead = document.getElementById('cat-head-group');
    const catPupils = document.getElementById('cat-pupils');
    const kittenHead = document.getElementById('kitten-head-group');
    const kittenPupils = document.getElementById('kitten-pupils');

    if (kittenState === 'awake' && kittenHead && kittenPupils) {
      kittenMood = 'curious';
      kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(12)');
      kittenPupils.setAttribute('transform', 'translate(2.1, -1.5)');
      setTimeout(() => {
        if (kittenState === 'awake') {
          kittenMood = 'idle';
          kittenHead.setAttribute('transform', 'translate(-4, -15) rotate(0)');
          kittenPupils.setAttribute('transform', 'translate(0, 0)');
        }
      }, 3400);
    }
    if (catState === 'awake' && catHead && catPupils) {
      catHead.setAttribute('transform', 'translate(18, -18) rotate(10)');
      catPupils.setAttribute('transform', 'translate(2, -1.4)');
      setTimeout(() => {
        if (catState === 'awake') {
          catHead.setAttribute('transform', 'translate(18, -18) rotate(0)');
          catPupils.setAttribute('transform', 'translate(0, 0)');
        }
      }, 3200);
    }
  }

  function rareBlinkTick() {
    const eyesOpen = document.getElementById('cat-eyes-open');
    const eyesClosed = document.getElementById('cat-eyes-closed');
    if (catState === 'awake' && eyesOpen && eyesClosed) {
      eyesOpen.style.display = 'none';
      eyesClosed.style.display = 'block';
      setTimeout(() => {
        eyesClosed.style.display = 'none';
        eyesOpen.style.display = 'block';
      }, 160);
    }
    const kOpen = document.getElementById('kitten-eyes-open');
    const kClosed = document.getElementById('kitten-eyes-closed');
    if (kittenState === 'awake' && kOpen && kClosed) {
      setTimeout(() => {
        kOpen.style.display = 'none';
        kClosed.style.display = 'block';
        setTimeout(() => {
          kClosed.style.display = 'none';
          kOpen.style.display = 'block';
        }, 150);
      }, 420);
    }
  }

  return { render, bindEvents, reactToFireflies, reactToButterfly, reactToBird, reactToMoth, rareBlinkTick };
})();
