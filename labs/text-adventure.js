// Original browser illustration of Text Adventure. The lighthouse, command
// vocabulary and unlock thresholds belong to this example.
(() => {
  'use strict';
  const maxActions = 20, maxWaits = 3, unlock = 2;
  const start = () => ({ actions: 0, looks: 0, waits: 0, phase: 'dark' });
  const ended = state => ['lit', 'dawn'].includes(state.phase);

  function parse(input) {
    const command = input.trim().toLowerCase();
    const words = command ? command.split(/\s+/u) : [];
    const [verb, target] = words;
    let error = '';
    if (!verb) error = 'Enter a command or choose one below.';
    else if (words.length > 2) error = 'Use one verb and at most one target.';
    else if (!['look', 'light', 'wait'].includes(verb)) error = 'Choose LOOK, LIGHT or WAIT.';
    else if (verb === 'wait' && target) error = 'WAIT takes no target.';
    else if (target && target !== 'tower') error = 'The only target here is TOWER.';
    else if (verb === 'light' && !target) error = 'LIGHT needs a target. Try LIGHT TOWER.';
    return { words, error };
  }

  function advance(state, input) {
    const { words, error } = parse(input);
    if (ended(state)) return { state, message: 'Restart to explore another ending.' };
    if (error) return { state, message: error + ' No action spent.' };
    const verb = words[0];
    if (verb === 'light' && state.looks < unlock) {
      return { state, message: 'The switch is hidden. Look at the tower twice. No action spent.' };
    }

    const next = { ...state, actions: state.actions + 1 };
    let message;
    if (verb === 'look') {
      next.looks++;
      next.phase = next.looks >= unlock ? 'ready' : 'lens';
      message = next.phase === 'lens'
        ? 'A lens catches the moonlight. Look again to find the switch.'
        : 'The switch is within reach. Use LIGHT TOWER to guide the boat home.';
    } else if (verb === 'wait') {
      next.waits++;
      message = next.waits === 1 ? 'The tide rises. Two more waits until dawn.' : 'One more wait brings dawn.';
    } else {
      next.phase = 'lit';
      message = `The boat follows the beam home. You lit the beacon on action ${next.actions}.`;
    }
    // Lighting the beacon on the last available action still succeeds.
    if (next.phase !== 'lit' && (next.actions >= maxActions || next.waits >= maxWaits)) {
      next.phase = 'dawn';
      message = next.waits >= maxWaits
        ? 'Three waits brought dawn. The boat stayed offshore until daylight.'
        : 'All 20 actions passed. The boat stayed offshore until daylight.';
    }
    return { state: next, message };
  }

  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = { start, parse, advance, ended };
    return;
  }
  const root = document.getElementById('lab');
  if (!root) return;
  const get = selector => root.querySelector(selector);
  const titles = {
    dark: 'Dark tower', lens: 'Lens spotted', ready: 'Switch found', lit: 'Beacon lit', dawn: 'Daybreak'
  };
  const stars = Array.from({ length: 32 }, (_, i) =>
    `<circle cx="${(i * 137 + 11) % 519}" cy="${(i * 59 + i * i) % 132}" r="${i % 4 === 0 ? 1.35 : .75}"/>`
  ).join('');
  const ripples = Array.from({ length: 35 }, (_, i) =>
    `<path d="M${(i * 121 + 12) % 517} ${173 + (i * 11) % 67}h${(i % 6 + 1) * 5}"/>`
  ).join('');
  root.innerHTML = `
  <style>
    #lab .ta-panel{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(302px,1fr);border:1px solid #ccdcef;border-radius:15px;background:#f3f7ff;overflow:hidden}
    #lab .ta-panel>*{min-width:0}
    #lab .ta-sea{background:#0c2044;color:white;display:flex;flex-direction:column;justify-content:center}
    #lab .ta-sea svg{display:block;width:100%;height:auto;flex:1 1 auto;min-height:0}
    #lab .ta-meters{display:flex;gap:6px 14px;align-items:center;justify-content:space-evenly;font-size:14px;padding:12px 8px;color:#c5d8fb;flex-wrap:wrap}
    #lab .ta-meters b{color:#fff;font:600 15px var(--mono)}
    #lab .ta-console{display:flex;flex-direction:column;justify-content:center;gap:12px;padding:clamp(14px,2.3vw,24px)}
    #lab .ta-console label,#lab .ta-caption{font-size:14px;color:#244778;font-weight:600}
    #lab .ta-box,#lab .ta-presets{display:flex;flex-wrap:wrap;gap:7px;margin:0}
    #lab .ta-box{flex-wrap:nowrap;margin-top:5px}
    #lab .ta-box input{background:white;border:1px solid #aac4e6;border-radius:8px;flex:1 1 auto;min-width:0;width:8ch;font:600 16px/1.4 var(--mono);color:#102b54;cursor:text;padding:8px 10px}
    #lab .ta-box input[aria-invalid=true]{border-color:#a34308}
    #lab .ta-box button,#lab .ta-presets button{min-height:44px;padding:8px 12px}
    #lab .ta-presets button{flex:1 0 auto}
    #lab .ta-box button,#lab .ta-panel[data-phase=ready] [data-ta="LIGHT TOWER"]{color:#fff;background:#1755b7;border-color:#1755b7}
    #lab .ta-box button:hover,#lab .ta-panel[data-phase=ready] [data-ta="LIGHT TOWER"]:hover{background:#0e3675}
    #lab .ta-caption{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:2px 10px}
    #lab .ta-caption code{font:14px/1.45 var(--mono);font-weight:600;color:#1858b7}
    #lab .ta-words{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:5px}
    #lab .ta-words div{border-left:2px solid #9bbcf3;padding-left:9px;font-size:13px;color:#3f567d}
    #lab .ta-words code{display:block;overflow-wrap:anywhere;unicode-bidi:isolate;font:600 16px/1.45 var(--mono);color:#112f5d}
    #lab .ta-result{background:#fff;display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;grid-column:1/-1;margin:0;padding:14px clamp(14px,2.3vw,24px);border-top:1px solid #d3e1f4}
    #lab .ta-result [role=status]{flex:1 1 25rem;font-size:15px;color:#314a6c}
    #lab .ta-result strong{display:block;color:#123d7c;font-size:17px}
    #lab .ta-beam,#lab .ta-gold,#lab .ta-dawn,#lab .ta-switch,#lab .ta-lens{opacity:0}
    #lab [data-phase=lit] .ta-beam,#lab [data-phase=lit] .ta-gold,#lab [data-phase=dawn] .ta-dawn,
    #lab [data-phase=ready] .ta-switch,#lab [data-phase=ready] .ta-lens,#lab [data-phase=lens] .ta-lens{opacity:1}
    #lab [data-phase=lit] .ta-boat{transform:translate(111px,-9px)}
    @media(prefers-reduced-motion:no-preference){
      #lab .ta-boat{transition:transform 1.5s ease-in-out}
      #lab .ta-beam,#lab .ta-gold,#lab .ta-dawn,#lab .ta-switch,#lab .ta-lens{transition:opacity .45s ease-in}
    }
    @media(max-width:760px){
      #lab .ta-panel{grid-template-columns:minmax(0,1fr)}
      #lab .ta-sea svg{flex:none;max-height:250px}
      #lab .ta-console{gap:10px}
    }
    @media(max-width:390px){
      #lab .ta-meters{font-size:13px;gap:5px}
      #lab .ta-meters b{font-size:14px}
      #lab .ta-presets button{padding-inline:8px}
    }
  </style>
  <div class="ta-panel" data-phase="dark">
    <div class="ta-sea">
      <svg viewBox="0 0 520 240" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="ta-sky" x2="0" y2="1">
            <stop stop-color="#0b1d48"/><stop offset=".67" stop-color="#2b60a8"/><stop offset="1" stop-color="#94c1f9"/>
          </linearGradient>
          <linearGradient id="ta-sunrise" x2="0" y2="1">
            <stop stop-color="#487ed5"/><stop offset=".66" stop-color="#fabb92"/><stop offset="1" stop-color="#fff2bf"/>
          </linearGradient>
          <linearGradient id="ta-water" x2="0" y2="1">
            <stop stop-color="#4179bc"/><stop offset=".35" stop-color="#234882"/><stop offset="1" stop-color="#0c2044"/>
          </linearGradient>
          <linearGradient id="ta-ray"><stop stop-color="#a2dcff" stop-opacity="0"/><stop offset="1" stop-color="#fff0ae" stop-opacity=".92"/></linearGradient>
          <radialGradient id="ta-halo"><stop stop-color="#ffe697"/><stop offset="1" stop-color="#ffd292" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="520" height="177" fill="url(#ta-sky)"/>
        <g fill="#d3eaff">${stars}</g>
        <circle cx="100" cy="62" r="43" fill="#b9d9ff" opacity=".08"/>
        <circle cx="100" cy="62" r="31" fill="#cce8ff" opacity=".12"/>
        <circle cx="100" cy="62" r="22" fill="#e2f4ff"/>
        <g class="ta-dawn"><rect width="520" height="177" fill="url(#ta-sunrise)"/><circle cx="100" cy="134" r="24" fill="#fff6c6"/></g>
        <path fill="#9ec8f9" opacity=".25" d="M0 73h62l16 4h68l30 5H0zm223-29h45l18 4h43l16 4H220l-46-4zm210 44h42l23-6h22v12H389z"/>
        <path fill="#325891" d="M0 123l36 10 16-4 52 16 46 4 63 22H0zm148 48 100-31 45 3 67-34 42 7 59-24 59-1v80z"/>
        <path fill="#1e3f76" d="M0 144l57 5 21 11 58 12H0zm208 28 100-22 60-26 74 27 78-37v61z"/>
        <path fill="none" stroke="#14365d" stroke-width="2.4" d="M178 85q8-2 13 5 3-7 12-8m23 17q5-1 8 3 3-4 9-4"/>
        <path fill="url(#ta-water)" d="M0 169h520v71H0z"/>
        <g stroke="#a4ccff" stroke-linecap="round" stroke-width="1.7" opacity=".45">${ripples}</g>
        <path d="M84 171h38m-44 5h31m-17 5h38m-51 8h21m-15 9h36m-24 12h13" fill="none" stroke="#d5edff" stroke-width="2" opacity=".65"/>
        <path fill="#0c2147" d="M253 189l32-27 31-5 12-14 76-4 20 9 12-1 36 21 25 3 23 22v16l-63-8-50 4-43-14z"/>
        <path fill="#365483" d="M253 189l32-27 31-5 12-14 76-4 20 9-42 4-14 7-34 1-24 20 5-14-16 12-16-2z"/>
        <path fill="#92b1d7" d="M283 163l33-6 12-14 76-4 20 9-18-2-74 4-10 10zm-32 26h44l12 4h-51z"/>
        <g transform="translate(371 0)">
          <path fill="#e4efff" d="M-12 76h25l10 70h-46z"/>
          <path fill="#6a87b4" d="M4 76h9l10 70H6z"/>
          <path fill="#194680" d="M-15 96h31l2 14h-35zm-4 30h39l1 11h-42z"/>
          <path stroke="#132746" stroke-width="4" d="M0 41V27m-22 50h44"/>
          <path fill="#122c59" d="M-20 54L0 36l20 18zM-15 56h30v19h-30z"/>
          <path fill="#628dc5" d="M-11 58h22v13h-22z"/>
          <g class="ta-lens"><path fill="#dff7ff" d="M0 56l7 8-7 8-7-8z"/><circle cx="0" cy="64" r="15" fill="none" stroke="#a7edff"/></g>
          <g class="ta-switch"><circle cx="-2" cy="117" r="13" fill="#ffbc5e" opacity=".35"/><rect x="-6" y="113" width="8" height="8" rx="1" fill="#ffad37" stroke="#ffd393" stroke-width="2"/></g>
          <path stroke="#173663" stroke-width="2" d="M-20 76v-9h40v9M0 84v6M-6 146v-7h8v7" fill="#0c2147"/>
        </g>
        <path class="ta-beam" d="M0 13L371 59v12L0 207z" fill="url(#ta-ray)"/>
        <g class="ta-gold"><circle cx="371" cy="65" r="55" fill="url(#ta-halo)"/><rect x="360" y="58" width="22" height="13" fill="#fff6c2"/></g>
        <g class="ta-boat">
          <path fill="#0c2044" d="M135 201h62l-11 10h-42z"/>
          <path fill="#ffd186" d="M135 200h62v3h-62zM166 161l-12-4 12-3z"/>
          <path stroke="#c7e0ff" stroke-width="2" d="M166 155v45"/>
          <path fill="#f1f7ff" d="M162 165l-20 31h20z"/>
          <path fill="#a9cef7" d="M170 169l20 27h-20z"/>
          <path stroke="#86c7ff" stroke-width="2" d="M137 213h47m-34 5h24"/>
        </g>
      </svg>
      <div class="ta-meters" aria-live="polite" aria-atomic="true">
        <span>Actions <b id="ta-actions"></b></span>
        <span>Looks <b id="ta-looks"></b></span>
        <span>Waits <b id="ta-waits"></b></span>
      </div>
    </div>
    <div class="ta-console">
      <form autocomplete="off">
        <label for="ta-command">Enter a command</label>
        <div class="lab-controls ta-box">
          <input id="ta-command" type="text" value="LOOK TOWER" maxlength="48" enterkeyhint="go" autocapitalize="off" spellcheck="false" aria-describedby="ta-rules">
          <button type="submit">Run</button>
        </div>
      </form>
      <div>
        <div class="ta-caption"><span>Parsed words</span> <code id="ta-size"></code></div>
        <div class="ta-words">
          <div>[0] Verb<code id="ta-verb"></code></div>
          <div>[1] Target<code id="ta-target"></code></div>
        </div>
      </div>
      <div class="lab-controls ta-presets" role="group" aria-label="Run a preset command">
        <button type="button" data-ta="LOOK TOWER">Look tower</button>
        <button type="button" data-ta="LIGHT TOWER">Light tower</button>
        <button type="button" data-ta="WAIT">Wait</button>
      </div>
    </div>
    <div class="lab-controls ta-result">
      <div role="status" aria-atomic="true"><strong id="ta-state"></strong><span id="ta-message"></span></div>
      <button type="button" id="ta-restart">Restart</button>
    </div>
  </div>
  <div class="lab-note" id="ta-rules">LOOK works with or without TOWER. Two looks reveal the switch. Three waits or 20 actions bring dawn.</div>
  <div class="lab-note">This JavaScript illustration shows how a C++ <code>std::vector</code> can hold the words in a command. The lighthouse, commands and unlock rules are examples. The two endings and 20-action limit come from the original project.</div>`;

  let state;
  const input = get('#ta-command');
  const restart = get('#ta-restart');
  const actions = root.querySelectorAll('.ta-console button');
  function preview() {
    const { words } = parse(input.value);
    // Treat user input as plain text, including during previews.
    get('#ta-verb').textContent = words[0] || '—';
    get('#ta-target').textContent = words[1] || '—';
    get('#ta-size').textContent = `words.size() = ${words.length}`;
    input.removeAttribute('aria-invalid');
  }
  function draw(message) {
    get('.ta-panel').dataset.phase = state.phase;
    get('#ta-actions').textContent = state.actions + '/' + maxActions;
    get('#ta-looks').textContent = state.looks;
    get('#ta-waits').textContent = state.waits + '/' + maxWaits;
    get('#ta-state').textContent = titles[state.phase];
    get('#ta-message').textContent = message;
    const done = ended(state);
    input.readOnly = done;
    actions.forEach(button => { button.disabled = done; });
    if (done) restart.focus({ preventScroll: true });
  }
  function run() {
    preview();
    const result = advance(state, input.value);
    if (result.state === state) input.setAttribute('aria-invalid', 'true');
    state = result.state;
    draw(result.message);
    if (document.activeElement === input) input.select();
  }
  function reset() {
    state = start();
    input.value = 'LOOK TOWER';
    preview();
    draw('A boat waits offshore. Look at the tower to find a way to light the beacon.');
  }
  input.addEventListener('input', preview);
  get('.ta-console form').addEventListener('submit', event => {
    event.preventDefault();
    if (!ended(state)) run();
  });
  root.querySelectorAll('[data-ta]').forEach(button => button.addEventListener('click', () => {
    input.value = button.dataset.ta;
    run();
  }));
  restart.addEventListener('click', event => {
    reset();
    if (!event.detail) {
      input.focus();
      input.select();
    }
  });
  reset();
})();
