// An original JavaScript illustration of turn order, skill slots and validation.
// All characters, skill effects and numeric stats are examples.
(() => {
  'use strict';
  const healthCap = 10;
  const skills = Object.freeze([
    Object.freeze({ name: 'Pulse', cost: 0, power: 2 }),
    Object.freeze({ name: 'Mend', cost: 3, power: 5 })
  ]);
  const robot = (name, speed) => ({ name, speed, hp: 8, mp: 4, skills });
  const start = (speed = 6) => ({
    round: 0, winner: null, units: [robot('Cobalt', speed), robot('Amber', 9)]
  });
  function order(state) {
    return [0, 1].sort((a, b) => state.units[b].speed - state.units[a].speed);
  }
  const rivalSlot = state => state.round === 0 ? 1 : 0;

  function applySkill(actor, other, slot) {
    const skill = actor.skills[slot];
    const target = slot === 0 ? other : actor;
    const before = target.hp;
    const mana = actor.mp;
    actor.mp -= skill.cost;
    target.hp = slot === 0
      ? Math.max(0, target.hp - skill.power)
      : Math.min(healthCap, target.hp + skill.power);
    return {
      actor: actor.name, target: target.name, skill: skill.name, before, after: target.hp,
      mana, remaining: actor.mp, capped: slot === 1 && target.hp - before < skill.power
    };
  }

  function play(state, slot) {
    const reject = error => ({ state, events: [], error });
    if (state.winner) return reject('Restart for a new match.');
    if (slot !== 0 && slot !== 1) return reject('Choose a skill in slot 0 or 1.');
    const choices = [slot, rivalSlot(state)];
    // Validate both choices before either robot can spend mana or change health.
    for (const [index, actor] of state.units.entries()) {
      const skill = actor.skills[choices[index]];
      if (actor.mp < skill.cost) {
        return reject(`${skill.name} costs ${skill.cost} MP. ${actor.name} has ${actor.mp} MP. The round stays on hold.`);
      }
    }
    const units = state.units.map(unit => ({ ...unit }));
    const next = { units, round: state.round + 1, winner: null };
    const events = [];
    for (const index of order(state)) {
      const actor = units[index], other = units[1 - index];
      events.push(applySkill(actor, other, choices[index]));
      if (other.hp === 0) {
        next.winner = actor.name;
        break;
      }
    }
    return { state: next, events, error: '' };
  }

  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = { start, order, play };
    return;
  }
  const root = document.getElementById('lab');
  if (!root) return;
  const get = selector => root.querySelector(selector);
  const sides = ['Cobalt', 'Amber'];

  // The same shaded shell is reflected for the opposing robot. Antenna and
  // chest markings distinguish the two players independently of color.
  function scout(index) {
    const blue = index === 0;
    const id = blue ? 'tb-blue' : 'tb-gold';
    const light = blue ? '#a3e5ff' : '#fff4ba';
    const mid = blue ? '#468eff' : '#ffb43e';
    const shade = blue ? '#2246a2' : '#ac4f16';
    return `
      <defs>
        <linearGradient id="${id}" x2=".35" y2="1">
          <stop stop-color="${light}"/><stop offset=".52" stop-color="${mid}"/><stop offset="1" stop-color="${shade}"/>
        </linearGradient>
        <radialGradient id="${id}-halo"><stop stop-color="${mid}" stop-opacity=".4"/><stop offset="1" stop-color="${mid}" stop-opacity="0"/></radialGradient>
      </defs>
      <g transform="translate(${blue ? 126 : 394} 88) scale(${blue ? 1 : -1} 1)">
        <circle r="100" fill="url(#${id}-halo)"/>
        <ellipse cy="67" rx="76" ry="11" fill="#102452" stroke="${mid}" stroke-width="1.4"/>
        <ellipse cy="67" rx="57" ry="6.5" fill="${mid}" opacity=".32"/>
        <ellipse cy="67" rx="38" ry="3.5" fill="#071732" opacity=".7"/>
        <g id="${id}-bot">
          <ellipse class="tb-ring" cy="67" rx="68" ry="9" fill="none" stroke="${light}" stroke-width="2"/>
          <path d="M-18 31v21m35-21v21" stroke="#112545" stroke-width="13"/>
          <path fill="url(#${id})" d="M-28 44h22l6 8v6h-31zm35 0h21l7 9v5H4z"/>
          <path fill="#13305e" d="M-30 57h30v4h-30zm34 0h31v4H4z"/>
          <path stroke="#0b1d3f" stroke-width="15" stroke-linecap="round" d="M-21 13l-17 14m59-14 20 8 8-9"/>
          <g fill="url(#${id})" stroke="${light}" stroke-width="1">
            <rect x="-50" y="16" width="21" height="24" rx="8" transform="rotate(16 -40 28)"/>
            <rect x="38" y="1" width="23" height="23" rx="8" transform="rotate(28 49 13)"/>
            <path d="M-26 1h52l-4 31q-1 7-8 7h-28q-7 0-8-7z"/>
          </g>
          <path d="M-14 10h32l-4 19H-10z" fill="#142c58"/>
          <path fill="${light}" d="${blue ? 'M2 12l8 13H-6z' : 'M-4 14H8v11H-4z'}"/>
          <path d="M-16-42l-8-18" stroke="${mid}" stroke-width="4"/>
          ${blue ? `<circle cx="-25" cy="-62" r="6" fill="${light}"/>` : `<path d="M-25-70l8 8-8 8-8-8z" fill="${light}"/>`}
          <rect x="-47" y="-31" width="14" height="25" rx="6" fill="${shade}" stroke="${mid}" stroke-width="2"/>
          <rect x="-40" y="-47" width="80" height="54" rx="19" fill="url(#${id})" stroke="${light}" stroke-width="1.5"/>
          <rect x="-27" y="-36" width="63" height="34" rx="13" fill="#091d42" stroke="${shade}" stroke-width="2"/>
          <path fill="#315382" d="M-24-21q0-12 12-12h32l-28 7z"/>
          <g fill="${light}"><rect x="-9" y="-26" width="7" height="14" rx="3.5"/><rect x="14" y="-26" width="7" height="14" rx="3.5"/></g>
          <path d="M-31-38q5-6 11-6h28" stroke="#fff" stroke-width="2.5" opacity=".7" fill="none" stroke-linecap="round"/>
        </g>
      </g>`;
  }

  const meters = sides.map((name, i) => `
    <div class="tb-unit">
      <div class="tb-line"><b>${name}</b><span id="tb-speed-${i}"></span></div>
      <div class="tb-track" aria-hidden="true"><div id="tb-bar-${i}"></div></div>
      <div class="tb-line"><span id="tb-hp-${i}"></span><span id="tb-mp-${i}"></span></div>
    </div>`).join('');
  root.innerHTML = `
  <style>
    #lab .tb-panel{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(308px,1fr);background:#f3f7ff;overflow:hidden;border:1px solid #ccdcef;border-radius:15px}
    #lab .tb-panel>*{min-width:0}
    #lab .tb-arena{display:flex;flex-direction:column;justify-content:center;background:#0b2045;color:white}
    #lab .tb-arena svg{display:block;width:100%;height:auto;max-height:235px}
    #lab .tb-units{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(14px,4vw,44px);padding:6px clamp(14px,2.3vw,25px) 18px}
    #lab .tb-line{display:flex;align-items:baseline;flex-wrap:wrap;justify-content:space-between;gap:3px 6px;font-size:14px;color:#d1e2ff;font-variant-numeric:tabular-nums}
    #lab .tb-line b{color:#fff;font-size:17px}
    #lab .tb-track{height:7px;overflow:hidden;border-radius:5px;background:#344c74;margin:7px 0}
    #lab .tb-track div{height:100%;background:#81ceff}
    #lab #tb-bar-1{background:#ffbf62}
    #lab .tb-console{display:flex;flex-direction:column;justify-content:center;gap:13px;padding:clamp(14px,2.3vw,24px)}
    #lab .tb-settings{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px 10px;margin:0}
    #lab .tb-settings [role=group]{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    #lab .tb-settings button{min-height:44px;min-width:44px;padding:8px 10px}
    #lab .tb-settings span,#lab .tb-caption{font-weight:600;font-size:14px;color:#244778}
    #lab .tb-caption{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:3px 9px}
    #lab .tb-caption code{font:600 14px/1.4 var(--mono);color:#1958b6}
    #lab #tb-next{color:#354c70;font-size:15px}
    #lab .tb-slots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:7px 0 0}
    #lab .tb-slots button{padding:10px 6px;line-height:1.5}
    #lab .tb-slots b{display:block;font-size:16px}
    #lab .tb-slots span{font-weight:400;display:block}
    #lab .tb-slots button:first-child{color:white;background:#1755b7;border-color:#1755b7}
    #lab .tb-slots button:first-child:hover{background:#0e3675}
    #lab .tb-trace{padding:15px clamp(14px,2.3vw,24px);grid-column:1/-1;border-top:1px solid #d3e1f4;background:white;color:#314a6c;font-size:15px}
    #lab .tb-trace strong{display:block;color:#123d7c;font-size:17px}
    #lab .tb-trace ol{list-style:decimal;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:0;margin:7px 0;gap:7px 18px}
    #lab .tb-trace li{margin:0 0 0 1.4em;padding:0;font-size:15px;line-height:1.45;color:#30496a}
    #lab .tb-trace li::marker{font-weight:bold;color:#235ab3}
    #lab .tb-trace li b{display:block;font-weight:600;color:#122e53}
    #lab .tb-trace [hidden]{display:none}
    #lab #tb-error{color:#984313;font-weight:600;margin-top:7px}
    #lab #tb-error:empty{display:none}
    #lab .tb-ring{opacity:0;transform-origin:0 67px}
    #lab [data-resting=true]{opacity:.46}
    @media(prefers-reduced-motion:no-preference){
      #lab .tb-track div{transition:width .25s ease-out}
    }
    @media(max-width:760px){
      #lab .tb-panel{grid-template-columns:minmax(0,1fr)}
      #lab .tb-console{gap:10px}
      #lab .tb-arena svg{max-height:195px}
    }
    @media(max-width:575px){
      #lab .tb-trace ol{grid-template-columns:minmax(0,1fr)}
      #lab .tb-line{font-size:13px}
      #lab .tb-line b{font-size:15px}
      #lab .tb-units{gap:16px}
    }
    @media(max-width:390px){
      #lab .tb-settings span{font-size:13px}
      #lab .tb-settings button{padding-inline:7px}
      #lab .tb-units{padding-inline:11px}
      #lab .tb-line{gap:2px 4px}
      #lab .tb-slots b{font-size:15px}
    }
  </style>
  <div class="tb-panel">
    <div class="tb-arena">
      <svg viewBox="0 0 520 185" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="tb-horizon" x2="0" y2="1">
            <stop stop-color="#0b2045"/><stop offset=".65" stop-color="#173a72"/><stop offset="1" stop-color="#0b2045"/>
          </linearGradient>
        </defs>
        <rect width="520" height="185" fill="url(#tb-horizon)"/>
        <g stroke="#7eb1ff" stroke-width="1.2" opacity=".2" fill="none">
          <path d="M0 118h520M0 127h520M0 142h520M0 163h520M0 181h520"/>
          <path d="M260 118v66M215 118l-46 66m-3-66-86 66m36-66L0 174m305-56 46 66m3-66 86 66m-36-66 116 56"/>
          <path d="M5 104h57l18-20h74l18-17h28l15 15h39m271 22h-57l-18-20h-74l-18-17h-28l-15 15h-15"/>
        </g>
        <g fill="none" stroke="#9fcaff" stroke-width="2">
          <path d="M229 80l23-23m-23 33 33-33m27 23-23 23m23-33-33 33" opacity=".35"/>
          <path d="M248 80l12-12 12 12-12 12z"/>
        </g>
        ${scout(0)}${scout(1)}
      </svg>
      <div class="tb-units">${meters}</div>
    </div>
    <div class="tb-console">
      <div class="lab-controls tb-settings">
        <div role="group" aria-labelledby="tb-speed-label">
          <span id="tb-speed-label">Cobalt speed</span>
          <button type="button" data-tb-speed="6" aria-label="Restart at speed 6">6</button>
          <button type="button" data-tb-speed="12" aria-label="Restart at speed 12">12</button>
        </div>
        <button type="button" id="tb-restart">Restart</button>
      </div>
      <div id="tb-next"></div>
      <div>
        <div class="tb-caption"><span id="tb-choose">Cobalt’s skills</span><code>std::array&lt;Skill, 2&gt;</code></div>
        <div class="lab-controls tb-slots" role="group" aria-labelledby="tb-choose" aria-describedby="tb-next">
          <button type="button" data-tb-slot="0"><b>[0] Pulse</b><span>−2 rival HP</span><span>0 MP</span></button>
          <button type="button" data-tb-slot="1"><b>[1] Mend</b><span>+5 own HP</span><span>3 MP</span></button>
        </div>
      </div>
    </div>
    <div class="tb-trace">
      <div role="status" aria-atomic="true">
        <strong id="tb-round"></strong>
        <ol id="tb-order">
          <li><b id="tb-actor-0"></b><span id="tb-effect-0"></span></li>
          <li><b id="tb-actor-1"></b><span id="tb-effect-1"></span></li>
        </ol>
        <span id="tb-hint"></span>
        <div id="tb-error"></div>
      </div>
    </div>
  </div>
  <div class="lab-note">Each choice plays one round. Amber opens with Mend, then uses Pulse. Health (HP) caps at 10. A skill needs enough mana (MP). Changing speed restarts the match.</div>
  <div class="lab-note">This JavaScript illustration models the C++ project’s two skill slots and speed order. The robots, stats and skill rules are examples.</div>`;

  let state;
  const bots = [get('#tb-blue-bot'), get('#tb-gold-bot')];
  const speeds = root.querySelectorAll('[data-tb-speed]');
  const slots = root.querySelectorAll('[data-tb-slot]');
  const restart = get('#tb-restart');

  function metersAndControls() {
    const [first, second] = order(state).map(index => state.units[index]);
    const [player, rival] = state.units;
    const move = rival.skills[rivalSlot(state)].name;
    get('#tb-next').textContent = state.winner
      ? 'Match complete. Restart or choose a speed to play again.'
      : `${first.name} moves before ${second.name}. Amber will use ${move}.`;
    state.units.forEach(({ speed, hp, mp }, i) => {
      get('#tb-speed-' + i).textContent = 'Speed ' + speed;
      get('#tb-hp-' + i).textContent = `HP ${hp}/${healthCap}`;
      get('#tb-mp-' + i).textContent = `MP ${mp}`;
      get('#tb-bar-' + i).style.width = 100 * hp / healthCap + '%';
      bots[i].dataset.resting = String(hp === 0);
      bots[i].querySelector('.tb-ring').getAnimations?.().forEach(animation => animation.cancel());
    });
    speeds.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.tbSpeed) === player.speed)));
    slots.forEach(button => { button.disabled = Boolean(state.winner); });
  }

  function trace(index, title, details) {
    get('#tb-actor-' + index).textContent = title;
    get('#tb-effect-' + index).textContent = details;
  }

  function reset(speed) {
    state = start(speed);
    metersAndControls();
    get('#tb-error').textContent = '';
    get('#tb-round').textContent = 'Round 1 · Turn order';
    order(state).forEach((i, index) => {
      const unit = state.units[i];
      trace(index, `${unit.name} · Speed ${unit.speed}`, i === 0 ? 'Choose a skill.' : 'Mend is queued.');
    });
    get('#tb-hint').textContent = 'Try Pulse at both speeds. Which order leaves Amber with more health?';
  }

  function resolve(slot) {
    const result = play(state, slot);
    get('#tb-error').textContent = result.error;
    if (result.error) return;
    state = result.state;
    metersAndControls();
    get('#tb-round').textContent = `Round ${state.round} · ${state.winner ? state.winner + ' wins' : 'Actions resolved'}`;
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    result.events.forEach((event, index) => {
      const { actor, target, skill, before, after, mana, remaining, capped } = event;
      const detail = mana !== remaining ? ` · MP ${mana} → ${remaining}` : '';
      trace(index, `${actor} · ${skill}`, `${target} HP ${before} → ${after}${capped ? ' (cap)' : ''}${detail}`);
      if (animate) {
        bots[sides.indexOf(actor)].querySelector('.tb-ring').animate?.(
          [{ opacity: 0, transform: 'scale(.45)' }, { opacity: 1, offset: .3 }, { opacity: 0, transform: 'scale(1.45)' }],
          { duration: 520, delay: index * 380 }
        );
      }
    });
    let hint;
    if (state.winner) {
      const other = state.units.find(unit => !unit.hp);
      hint = `${other.name} reached 0 HP. The match ends immediately.`;
      if (result.events.length === 1) trace(1, other.name + ' · Skipped', 'The match already ended.');
      restart.focus({ preventScroll: true });
    } else if (state.round === 1 && slot === 0) {
      hint = state.units[0].speed === 6
        ? 'Mend restored only 2 HP before Pulse. Try speed 12 to reverse the order.'
        : 'Pulse made room for 4 HP of healing. At speed 6, Amber would finish with 8 HP.';
    } else if (state.units[0].mp < skills[1].cost) {
      hint = 'Try Mend again to test the mana check. Pulse costs 0 MP.';
    } else {
      hint = 'Time Mend carefully. Only one use fits the starting mana budget.';
    }
    get('#tb-hint').textContent = hint;
  }

  speeds.forEach(button => button.addEventListener('click', () => reset(Number(button.dataset.tbSpeed))));
  slots.forEach(button => button.addEventListener('click', () => resolve(Number(button.dataset.tbSlot))));
  restart.addEventListener('click', () => reset(state.units[0].speed));
  reset(6);
})();
