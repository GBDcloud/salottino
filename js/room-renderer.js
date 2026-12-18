export const RoomRenderer = (() => {
  function render() {
    document.getElementById('layer-room').innerHTML = `
      <rect x="0" y="0" width="450" height="534" fill="url(#wall-grad)" />
      <rect x="0" y="0" width="450" height="38" fill="#2e2018" opacity="0.06" />
      <rect x="0" y="508" width="450" height="26" fill="#e6d6c3" />
      <rect x="0" y="508" width="450" height="6" fill="#fffaf2" opacity="0.82" />
      <rect x="0" y="528" width="450" height="6" fill="#9c7e62" opacity="0.32" />
      <rect x="0" y="534" width="450" height="266" fill="url(#floor-grad)" />
      <g stroke="#6b4425" stroke-width="1" opacity="0.34">
        <line x1="0" y1="564" x2="450" y2="564" /><line x1="0" y1="598" x2="450" y2="598" />
        <line x1="0" y1="636" x2="450" y2="636" /><line x1="0" y1="678" x2="450" y2="678" />
        <line x1="0" y1="726" x2="450" y2="726" /><line x1="0" y1="776" x2="450" y2="776" />
        <line x1="92" y1="534" x2="80" y2="564" /><line x1="258" y1="534" x2="262" y2="564" />
        <line x1="158" y1="564" x2="148" y2="598" /><line x1="322" y1="564" x2="332" y2="598" />
        <line x1="226" y1="598" x2="226" y2="636" /><line x1="296" y1="636" x2="306" y2="678" />
      </g>
      <rect x="0" y="534" width="450" height="14" fill="#2b190c" opacity="0.22" />
      <g filter="url(#shadow-soft)">
        <g stroke="#efe2d0" stroke-width="3" stroke-linecap="round" opacity="0.88">
          <line x1="28" y1="664" x2="18" y2="664" /><line x1="22" y1="688" x2="12" y2="688" /><line x1="28" y1="712" x2="18" y2="712" />
          <line x1="422" y1="664" x2="432" y2="664" /><line x1="428" y1="688" x2="438" y2="688" /><line x1="422" y1="712" x2="432" y2="712" />
        </g>
        <path d="M40 644 L410 644 L428 730 L22 730 Z" fill="#ebd9c3" />
        <path d="M58 656 L392 656 L406 718 L44 718 Z" fill="none" stroke="#c97d5b" stroke-width="3" opacity="0.62" />
        <path d="M84 668 L366 668 L376 706 L74 706 Z" fill="none" stroke="#7d917d" stroke-width="2.2" stroke-dasharray="10 6" opacity="0.62" />
      </g>
    `;

    document.getElementById('layer-window').innerHTML = `
      <g id="window-group" filter="url(#shadow-soft)">
        <g clip-path="url(#window-clip)">
          <rect x="200" y="130" width="160" height="202" fill="url(#sky-grad)" />
          <rect id="horizon-glow" class="light-transition" x="200" y="216" width="160" height="104" fill="url(#horizon-glow-grad)" opacity="0.5" />
          <g id="window-sun" class="sun-move" transform="translate(314, 176)" opacity="0.95">
            <circle cx="0" cy="0" r="60" fill="url(#sun-halo-grad)" />
            <circle cx="0" cy="0" r="24" fill="url(#sun-disc-grad)" />
          </g>
          <g id="night-sky-details" class="light-transition" opacity="0">
            <circle cx="228" cy="160" r="1.7" fill="#fff7dc" /><circle cx="258" cy="148" r="1.4" fill="#fff7dc" />
            <circle cx="288" cy="166" r="1.9" fill="#fff7dc" /><circle cx="338" cy="204" r="1.6" fill="#fff7dc" />
            <path d="M312 162 A16 16 0 1 0 330 192 A13 13 0 1 1 312 162 Z" fill="#f7ebbc" />
          </g>
          <g id="window-clouds" class="light-transition" opacity="0.58">
            <path d="M204 202 C209 196 220 195 227 199 C235 192 252 193 257 200 C264 200 269 205 262 208 L208 208 C203 208 202 204 204 202 Z" fill="url(#cloud-grad)" opacity="0.72" />
            <path d="M286 224 C291 218 302 217 309 221 C316 215 332 216 336 222 C343 222 346 228 338 230 L290 230 C284 230 284 226 286 224 Z" fill="url(#cloud-grad)" opacity="0.56" />
            <path d="M226 244 C232 239 245 239 253 242 C260 237 276 238 282 244 C289 244 291 248 284 250 L229 250 C223 250 223 246 226 244 Z" fill="url(#cloud-grad)" opacity="0.44" />
          </g>
          <path id="window-city" class="light-transition" d="M196 296 L220 296 L220 278 L242 268 L264 278 L264 296 L284 296 L284 282 L318 282 L318 296 L338 296 L338 274 L366 274 L366 336 L196 336 Z" fill="#7c96a6" opacity="0.6" />
          <g id="city-lights" class="light-transition" opacity="0" fill="#ffe194">
            <rect x="230" y="284" width="5" height="6" rx="1.5" /><rect x="248" y="284" width="5" height="6" rx="1.5" />
            <rect x="294" y="290" width="4" height="5" rx="1.2" /><rect x="346" y="282" width="5" height="6" rx="1.5" />
          </g>
          <path id="window-trees" class="light-transition" d="M196 314 C212 296 238 298 250 312 C266 294 298 292 316 312 C332 296 356 298 368 312 L368 338 L196 338 Z" fill="#5b8265" />
          <g id="window-rain" pointer-events="none">
            <line class="rain-drop rain-fast" x1="210" y1="138" x2="204" y2="156" style="animation-delay:0.05s" />
            <line class="rain-drop rain-bg"   x1="218" y1="168" x2="213" y2="182" style="animation-delay:0.42s" />
            <line class="rain-drop"           x1="224" y1="145" x2="218" y2="163" style="animation-delay:0s" />
            <line class="rain-drop rain-fast" x1="232" y1="184" x2="225" y2="204" style="animation-delay:0.28s" />
            <line class="rain-drop rain-bg"   x1="238" y1="140" x2="233" y2="154" style="animation-delay:0.71s" />
            <line class="rain-drop"           x1="244" y1="196" x2="238" y2="214" style="animation-delay:0.55s" />
            <line class="rain-drop"           x1="252" y1="158" x2="246" y2="176" style="animation-delay:0.22s" />
            <line class="rain-drop rain-bg"   x1="260" y1="146" x2="255" y2="160" style="animation-delay:0.9s" />
            <line class="rain-drop rain-fast" x1="266" y1="176" x2="260" y2="195" style="animation-delay:0.12s" />
            <line class="rain-drop"           x1="274" y1="142" x2="268" y2="160" style="animation-delay:0.45s" />
            <line class="rain-drop rain-bg"   x1="282" y1="190" x2="277" y2="204" style="animation-delay:0.66s" />
            <line class="rain-drop rain-fast" x1="288" y1="150" x2="282" y2="169" style="animation-delay:0.34s" />
            <line class="rain-drop"           x1="296" y1="172" x2="290" y2="190" style="animation-delay:0.52s" />
            <line class="rain-drop rain-bg"   x1="302" y1="138" x2="297" y2="152" style="animation-delay:0.18s" />
            <line class="rain-drop"           x1="308" y1="152" x2="302" y2="170" style="animation-delay:0.14s" />
            <line class="rain-drop rain-fast" x1="316" y1="198" x2="310" y2="217" style="animation-delay:0.62s" />
            <line class="rain-drop rain-bg"   x1="322" y1="164" x2="317" y2="178" style="animation-delay:0.84s" />
            <line class="rain-drop"           x1="328" y1="146" x2="322" y2="164" style="animation-delay:0.38s" />
            <line class="rain-drop rain-fast" x1="336" y1="178" x2="330" y2="197" style="animation-delay:0.08s" />
            <line class="rain-drop rain-bg"   x1="342" y1="154" x2="337" y2="168" style="animation-delay:0.49s" />
            <line class="rain-drop"           x1="348" y1="192" x2="342" y2="210" style="animation-delay:0.75s" />
            <line class="rain-drop rain-fast" x1="354" y1="140" x2="348" y2="159" style="animation-delay:0.27s" />
            <line class="rain-drop rain-bg"   x1="214" y1="210" x2="209" y2="224" style="animation-delay:0.64s" />
            <line class="rain-drop"           x1="256" y1="208" x2="250" y2="226" style="animation-delay:0.04s" />
            <line class="rain-drop rain-bg"   x1="292" y1="212" x2="287" y2="226" style="animation-delay:0.81s" />
            <line class="rain-drop"           x1="334" y1="214" x2="328" y2="232" style="animation-delay:0.31s" />
          </g>
          <g id="window-snow" pointer-events="none">
            <circle class="snow-flake" cx="208" cy="144" r="2.1" style="animation-delay:0.1s" />
            <circle class="snow-flake snow-alt" cx="218" cy="166" r="1.5" style="animation-delay:1.4s" />
            <circle class="snow-flake snow-slow" cx="226" cy="138" r="2.8" style="animation-delay:0.5s" />
            <circle class="snow-flake" cx="234" cy="196" r="1.8" style="animation-delay:2.2s" />
            <circle class="snow-flake snow-alt" cx="242" cy="152" r="2.4" style="animation-delay:0.9s" />
            <circle class="snow-flake snow-slow" cx="250" cy="184" r="1.6" style="animation-delay:3.1s" />
            <circle class="snow-flake" cx="258" cy="140" r="2.2" style="animation-delay:1.8s" />
            <circle class="snow-flake snow-alt" cx="264" cy="208" r="2.7" style="animation-delay:2.9s" />
            <circle class="snow-flake" cx="272" cy="162" r="1.7" style="animation-delay:0.3s" />
            <circle class="snow-flake snow-slow" cx="278" cy="194" r="2.5" style="animation-delay:2.1s" />
            <circle class="snow-flake snow-alt" cx="286" cy="148" r="1.9" style="animation-delay:3.5s" />
            <circle class="snow-flake" cx="294" cy="178" r="2.9" style="animation-delay:1.2s" />
            <circle class="snow-flake snow-slow" cx="302" cy="142" r="1.6" style="animation-delay:2.6s" />
            <circle class="snow-flake snow-alt" cx="308" cy="192" r="2.3" style="animation-delay:0.4s" />
            <circle class="snow-flake" cx="316" cy="158" r="1.9" style="animation-delay:3.2s" />
            <circle class="snow-flake snow-slow" cx="322" cy="206" r="2.6" style="animation-delay:1.6s" />
            <circle class="snow-flake snow-alt" cx="330" cy="144" r="2.1" style="animation-delay:0.7s" />
            <circle class="snow-flake" cx="338" cy="182" r="1.5" style="animation-delay:2.4s" />
            <circle class="snow-flake snow-slow" cx="344" cy="154" r="2.8" style="animation-delay:1.3s" />
            <circle class="snow-flake snow-alt" cx="352" cy="202" r="1.8" style="animation-delay:2.8s" />
            <circle class="snow-flake" cx="214" cy="212" r="2.3" style="animation-delay:3.8s" />
            <circle class="snow-flake snow-slow" cx="238" cy="222" r="1.7" style="animation-delay:0.2s" />
            <circle class="snow-flake snow-alt" cx="268" cy="172" r="2.0" style="animation-delay:1.9s" />
            <circle class="snow-flake" cx="298" cy="216" r="2.4" style="animation-delay:3.4s" />
            <circle class="snow-flake snow-slow" cx="326" cy="168" r="1.6" style="animation-delay:0.8s" />
            <circle class="snow-flake snow-alt" cx="348" cy="174" r="2.5" style="animation-delay:2.0s" />
            <circle class="snow-flake" cx="248" cy="134" r="2.0" style="animation-delay:1.1s" />
            <circle class="snow-flake snow-slow" cx="312" cy="136" r="2.2" style="animation-delay:2.7s" />
          </g>
        </g>
        <polygon points="212,136 246,136 204,248 204,196" fill="#ffffff" opacity="0.18" pointer-events="none" />
        <rect x="200" y="130" width="160" height="202" rx="10" fill="none" stroke="url(#wood-frame-grad)" stroke-width="11" />
        <line x1="280" y1="130" x2="280" y2="332" stroke="#7d573b" stroke-width="6.5" />
        <line x1="200" y1="234" x2="360" y2="234" stroke="#7d573b" stroke-width="6.5" />
        <rect x="174" y="114" width="212" height="7" rx="3.5" fill="url(#wood-frame-grad)" />
        <g class="curtain-left"><path d="M182 119 L224 119 C218 205 212 280 206 382 L176 382 Z" fill="url(#curtain-grad)" /></g>
        <g class="curtain-right"><path d="M336 119 L378 119 C382 204 382 292 384 382 L354 382 Z" fill="url(#curtain-grad)" /></g>
        <rect x="184" y="328" width="192" height="16" rx="6" fill="url(#wood-frame-grad)" />
        <g transform="translate(324, 328)" filter="url(#shadow-sm)">
          <circle class="candle-glow light-transition" cx="0" cy="-26" r="32" fill="url(#candle-halo)" opacity="0" pointer-events="none" />
          <rect x="-8.5" y="-19" width="17" height="19" rx="5" fill="url(#wax-grad)" />
          <g class="candle-flame light-transition" transform="translate(0, -23)" opacity="0">
            <path class="flame-anim" d="M0 0 C-4.2 -3.5 -3.2 -10.5 0 -14 C3.2 -10.5 4.2 -3.5 0 0 Z" fill="#ffbe4f" />
            <path class="flame-anim" d="M0 -1 C-2 -3.2 -1.4 -7.2 0 -9.5 C1.4 -7.2 2 -3.2 0 -1 Z" fill="#fff8d6" />
          </g>
        </g>
      </g>
    `;

    document.getElementById('layer-beam').innerHTML = `
      <polygon id="window-beam" points="200,234 360,328 436,690 92,690" fill="url(#beam-grad)" pointer-events="none" />
      <g id="dust-group" class="light-transition" opacity="0.68" pointer-events="none">
        <circle class="dust-1" cx="238" cy="366" r="2.2" fill="#fff7d6" />
        <circle class="dust-2" cx="292" cy="412" r="1.9" fill="#fff7d6" />
        <circle class="dust-3" cx="218" cy="466" r="2.3" fill="#fff7d6" />
        <circle class="dust-4" cx="318" cy="508" r="1.8" fill="#fff7d6" />
        <circle class="dust-5" cx="268" cy="558" r="2" fill="#fff7d6" />
      </g>
    `;

    document.getElementById('layer-bookshelf').innerHTML = `
      <g filter="url(#shadow-soft)">
        <rect x="20" y="136" width="150" height="304" rx="12" fill="url(#wood-frame-grad)" />
        <rect x="28" y="144" width="134" height="288" rx="8" fill="#5e4029" />
        <rect x="25" y="232" width="140" height="11" rx="4.5" fill="#9c704f" />
        <rect x="25" y="330" width="140" height="11" rx="4.5" fill="#9c704f" />
        <g transform="translate(56, 136)" filter="url(#shadow-sm)">
          <circle class="candle-glow light-transition" cx="0" cy="-24" r="30" fill="url(#candle-halo)" opacity="0" pointer-events="none" />
          <rect x="-7.5" y="-18" width="15" height="18" rx="4.5" fill="url(#wax-grad)" />
          <g class="candle-flame light-transition" transform="translate(0, -22)" opacity="0">
            <path class="flame-anim-slow" d="M0 0 C-3.6 -3 -2.6 -9.5 0 -12.5 C2.6 -9.5 3.6 -3 0 0 Z" fill="#ffbe4f" />
          </g>
        </g>
        <g transform="translate(34, 330)">
          <rect x="0" y="-68" width="14" height="68" rx="4" fill="#d47d66" />
          <rect x="16" y="-58" width="12" height="58" rx="3.5" fill="#84a695" />
          <rect x="30" y="-74" width="17" height="74" rx="4" fill="#e6bf73" />
          <rect x="52" y="-44" width="30" height="44" rx="5" fill="#9c704f" />
          <rect x="57" y="-39" width="20" height="30" rx="3" fill="#dcebf2" />
          <g transform="translate(106, 0)">
            <path d="M-10 0 L-12 -24 L12 -24 L10 0 Z" fill="#f5ebe0" />
            <path d="M12 -19 C19 -19 19 -7 12 -7" fill="none" stroke="#e3d5c3" stroke-width="3.2" stroke-linecap="round" />
            <path class="steam-1" d="M-3 -29 Q-7 -36 -2 -42" fill="none" stroke="#fffdf9" stroke-width="1.8" stroke-linecap="round" />
            <path class="steam-2" d="M4 -28 Q8 -35 3 -41" fill="none" stroke="#fffdf9" stroke-width="1.6" stroke-linecap="round" />
          </g>
        </g>
        <g transform="translate(36, 432)">
          <rect x="0" y="-56" width="16" height="56" rx="4" fill="#92a8ba" />
          <rect x="18" y="-64" width="13" height="64" rx="3.5" fill="#c9846b" />
          <rect x="33" y="-48" width="18" height="48" rx="4" fill="#a8b895" />
        </g>
      </g>
    `;

    document.getElementById('layer-lamp').innerHTML = `
      <g transform="translate(306, 326)">
        <ellipse id="lamp-glow" class="light-transition" cx="0" cy="102" rx="116" ry="148" fill="url(#lamp-glow-grad)" opacity="0" pointer-events="none" />
        <g filter="url(#shadow-soft)">
          <ellipse cx="0" cy="306" rx="28" ry="8" fill="#634836" />
          <rect x="-3.5" y="42" width="7" height="264" rx="3.5" fill="#785944" />
          <path id="lamp-shade" class="light-transition" d="M-24 0 L24 0 L40 52 L-40 52 Z" fill="#f5e7cf" />
        </g>
      </g>
    `;

    document.getElementById('layer-furniture').innerHTML = `
      <g transform="translate(152, 482)" filter="url(#shadow-soft)">
        <ellipse cx="0" cy="154" rx="94" ry="14" fill="#2b1a0e" opacity="0.28" />
        <path d="M-76 116 L-82 152 L-70 152 L-62 116 Z" fill="url(#wood-frame-grad)" />
        <path d="M76 116 L82 152 L70 152 L62 116 Z" fill="url(#wood-frame-grad)" />
        <rect x="-86" y="-44" width="172" height="122" rx="38" fill="url(#chair-grad)" />
        <rect x="-74" y="-32" width="148" height="94" rx="30" fill="url(#cushion-grad)" opacity="0.55" />
        <rect x="-74" y="54" width="148" height="58" rx="22" fill="url(#cushion-grad)" />
        <rect x="-102" y="28" width="38" height="92" rx="19" fill="url(#chair-grad)" />
        <rect x="64" y="28" width="38" height="92" rx="19" fill="url(#chair-grad)" />
        <rect x="-88" y="96" width="176" height="28" rx="12" fill="#ad6134" />
      </g>
      <g transform="translate(52, 650)" filter="url(#shadow-soft)">
        <path d="M-18 6 L-22 36 M18 6 L22 36" stroke="#6b4b34" stroke-width="5" stroke-linecap="round" />
        <ellipse cx="0" cy="4" rx="28" ry="8.5" fill="url(#wood-frame-grad)" />
        <g transform="translate(0, 2)">
          <circle class="candle-glow light-transition" cx="0" cy="-22" r="30" fill="url(#candle-halo)" opacity="0" pointer-events="none" />
          <rect x="-8" y="-18" width="16" height="18" rx="5" fill="url(#wax-grad)" />
          <g class="candle-flame light-transition" transform="translate(0, -22)" opacity="0">
            <path class="flame-anim" d="M0 0 C-3.8 -3 -2.8 -10 0 -13 C2.8 -10 3.8 -3 0 0 Z" fill="#ffbe4f" />
          </g>
        </g>
      </g>
      <g transform="translate(324, 650)" filter="url(#shadow-soft)">
        <path d="M-40 4 L-44 26 C-44 37 44 37 44 26 L40 4 Z" fill="#b89878" />
        <ellipse cx="0" cy="4" rx="42" ry="13" fill="#d9be9e" />
      </g>
      <g transform="translate(262, 634)" filter="url(#shadow-sm)">
        <ellipse cx="0" cy="2" rx="26" ry="5" fill="#2b1a0e" opacity="0.24" />
        <!-- Bottom book (terracotta) -->
        <rect x="-23" y="-7.5" width="46" height="8.5" rx="2.4" fill="#b5674f" />
        <rect x="-20.5" y="-5.6" width="41" height="4.8" rx="1.2" fill="#f3e8d6" />
        <line x1="-18" y1="-3.2" x2="18" y2="-3.2" stroke="#d9c9b2" stroke-width="0.9" />
        <rect x="-23" y="-8.2" width="46" height="2.4" rx="1.2" fill="#cb7d64" />
        <rect x="-23" y="-7.8" width="5" height="8.6" rx="2" fill="#9c523c" />
        <!-- Middle book (muted sage) -->
        <rect x="-21" y="-16" width="41" height="8" rx="2.2" fill="#6f8a68" />
        <rect x="-18.5" y="-14.2" width="36" height="4.4" rx="1.1" fill="#f6efe2" />
        <line x1="-16" y1="-12" x2="15" y2="-12" stroke="#dfd2be" stroke-width="0.85" />
        <rect x="-21" y="-16.6" width="41" height="2.3" rx="1.1" fill="#88a37f" />
        <rect x="14.5" y="-16.2" width="5.5" height="8.1" rx="2" fill="#597253" />
        <!-- Top book (warm ochre) -->
        <rect x="-17" y="-23.5" width="35" height="7" rx="2" fill="#cfa459" />
        <rect x="-14.8" y="-21.8" width="30.6" height="3.8" rx="1" fill="#f7f0e4" />
        <rect x="-17" y="-24" width="35" height="2.2" rx="1.1" fill="#e2bb73" />
        <rect x="-17" y="-23.8" width="4.5" height="7.1" rx="1.8" fill="#b38840" />
        <!-- Little ribbon bookmark peeking out -->
        <path d="M5 -16.8 L6.2 -10.5 L4.1 -11.9 L2.2 -10.5 L3.2 -16.8 Z" fill="#c76452" />
      </g>
    `;
  }

  return { render };
})();
