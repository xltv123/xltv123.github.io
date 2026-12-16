/* Civilian UAV governance. Original SVG concept, no measured flight data. */
(() => {
  'use strict';
  const root = document.getElementById('lab');
  if (!root) return;
  const stages = [
    {
      name: 'Design', lens: 'Responsibility',
      question: 'Who owns a decision shared by a person and an AI system?',
      choice: 'Choose how a decision is made',
      options: [
        ['A person approves', 'What information would the reviewer need to challenge the recommendation before approving it?'],
        ['The system decides', 'Who agreed to delegate this decision, and who can revisit that choice?']
      ]
    },
    {
      name: 'Test', lens: 'Human oversight',
      question: 'How would a team know whether human oversight works?',
      choice: 'Choose what to examine',
      options: [
        ['Routine cases', 'Can the reviewer explain why the system reached its conclusion in a familiar case?'],
        ['Ambiguous cases', 'When evidence conflicts, can the reviewer recognize uncertainty and question the result?']
      ]
    },
    {
      name: 'Operation', lens: 'Evidence',
      question: 'What could a reviewer reconstruct after a decision?',
      choice: 'Choose what the record retains',
      options: [
        ['Outcome only', 'If two decisions look identical, how could a reviewer tell whether a person was involved?'],
        ['Decision history', 'Which parts of the record explain who acted, what they knew and what changed?']
      ]
    }
  ];

  // Each scenario can be examined through all four functions. The prompts
  // are teaching examples created for this page, not regulatory findings.
  const functions = ['Govern', 'Map', 'Measure', 'Manage'];
  const evidence = [
    [ // Design, human approval
      ['Who has authority to reject the recommendation?', 'The approval policy naming the reviewer and the person who handles disagreements.'],
      ['Who depends on a timely decision?', 'A workflow showing how a delay affects the operator and people waiting for a delivery.'],
      ['Can reviewers spot a poor recommendation?', 'A test log comparing accepted and rejected suggestions with a reference decision.'],
      ['What happens when the reviewer disagrees?', 'An example of a declined suggestion, the reason and the next review step.']
    ],
    [ // Design, delegated decision
      ['Who authorized the system to decide?', 'A signed decision record defining the limits of the delegated task.'],
      ['Whose work changes when approval becomes automatic?', 'A task map showing the new responsibilities of the operator and supervisor.'],
      ['Can the team recognize a decision outside the agreed scope?', 'A set of cases on both sides of the boundary and the outcomes reviewers expected.'],
      ['Who can withdraw the delegation?', 'The change procedure and a record of how the earlier decision process can be restored.']
    ],
    [ // Test, routine cases
      ['Who decides what counts as routine?', 'The test plan and the names of the people who approved its assumptions.'],
      ['Which users and settings do these tests represent?', 'A list of tested locations, operator roles and ordinary working conditions.'],
      ['How often do reviewers explain a decision correctly?', 'A tally of explanations that match the reference reasoning, with the total number tested.'],
      ['What changes after a recurring mistake?', 'A record linking the problem to a revised interface and a repeat test.']
    ],
    [ // Test, conflicting evidence
      ['Who resolves a disagreement between reviewers?', 'A review procedure that identifies who can request another assessment.'],
      ['Who might be affected by a mistaken interpretation?', 'A scenario describing the conflicting inputs and who relies on the resulting decision.'],
      ['Can reviewers tell when the evidence is inconclusive?', 'A comparison of cases marked uncertain by the reviewers and by the reference panel.'],
      ['What happens if the disagreement persists?', 'An unresolved case with the missing evidence and the person assigned to follow up.']
    ],
    [ // Operation, outcome only
      ['Can the record establish who took responsibility?', 'The final outcome alone leaves the decision maker unknown. Look for a separate approval record.'],
      ['Can the result identify everyone affected?', 'A service record linking the decision to the people and tasks involved.'],
      ['How many outcomes can a reviewer reconstruct?', 'A sample of outcomes checked against independent records, with gaps counted separately.'],
      ['How should a missing record be handled?', 'A documented gap and a request to improve logging. Leave unknown steps unfilled.']
    ],
    [ // Operation, decision history
      ['Who was authorized to change the decision?', 'A record of participant roles and the policy in force at the time.'],
      ['What information was available at each step?', 'A timeline of inputs and actions showing when each participant saw the evidence.'],
      ['Can another reviewer reproduce the sequence?', 'A comparison of two independent reconstructions that flags any missing or conflicting events.'],
      ['Did the follow-up address the original concern?', 'A change log linking the review finding to a corrective action and a later check.']
    ]
  ];

  // Two perspective planes per facade. All texture is drawn locally.
  const tower = (x, y, w, style) => {
    const f = Math.round(w * 0.65), s = w - f, h = 438 - y;
    const v = +(w * 0.105).toFixed(1);
    const lx = (v / f).toFixed(3), rx = (-v / s).toFixed(3);
    const step = style === 1 ? 11 : 8;
    let rows = '', ribs = '', side = '';
    for (let j = 5; j < h; j += step) {
      rows += '<path d="M1 ' + j + 'h' + (f - 2) + '"/>';
      side += '<path d="M0 ' + j + 'h' + s + '"/>';
    }
    for (let j = 4; j < f; j += style === 2 ? 4 : 9)
      ribs += '<path d="M' + j + ' 0v' + h + '"/>';
    return `<g transform="translate(${x} ${y})">
      <path fill="#f8fbff" stroke="#b6cffa" d="M0 0 ${s} ${-v} ${w} 0 ${f} ${v}Z"/>
      <g transform="skewY(${Math.atan(+lx) * 180 / Math.PI})">
        <rect width="${f}" height="${h}" fill="url(#pf${style})"/>
        <g stroke="#f7fbff" stroke-width="${style === 1 ? 3 : 1.1}" opacity=".78">${rows}</g>
        <g stroke="#f7fbff" stroke-width="${style === 2 ? 1.7 : 1}" opacity=".65">${ribs}</g>
        <path d="M0 0h${f}M3 0v${h}" stroke="white" opacity=".7" stroke-width="3"/>
      </g>
      <g transform="translate(${f} ${v}) skewY(${Math.atan(+rx) * 180 / Math.PI})">
        <rect width="${s}" height="${h}" fill="url(#pfs)"/>
        <g stroke="#d7e9ff" opacity=".6" stroke-width="1.2">${side}</g>
        <path d="M${s * .45} 0v${h}" stroke="#c4dafb" opacity=".55" stroke-width="2"/>
      </g>
      <path fill="#d0e4fe" d="M${s} -1v-8l${w*.28} 3v8Z"/>
      <path fill="#83ade6" d="M${s+w*.28} -6l10 -3v7l-10 4Z"/>
    </g>`;
  };
  const skyline = [
    [-22,246,91,1],[60,306,67,2],[127,272,56,0],[193,350,44,1],[256,327,62,0],
    [339,357,74,2],[406,288,63,0],[474,323,59,1],[545,237,78,2],[613,262,66,0],
    [-27,350,118,2],[78,371,48,1],[154,337,77,1],[249,386,144,2],[367,335,69,1],[428,350,98,0],[504,369,85,2],[575,305,88,0]
  ].map(args => tower(...args)).join('');
  const far = Array.from({length:39}, (_,j) => {
    const y = 279 + Math.round(32 * Math.sin(j * 3.7) + 19 * Math.cos(j * 1.4));
    return `<path d="M${17*j} 430V${y}h5v-7h10v7h7V430Z"/>`;
  }).join('');
  // A front view complements the rotating three-quarter projection in the film.
  // The nacelles, three-bladed electric propellers and swept V-tail share a center line.
  const halfWing = side => `<g transform="scale(${side} 1)">
    <path d="M4 -62L72 -105L99 -103L94 -87L7 -40Z" fill="url(#pshell)" stroke="#4574b6" stroke-width="1.6"/>
    <path d="M60 -97L73 -105L99 -103L94 -87L77 -78Z" fill="#2465d7"/>
    <path d="M80 -104L99 -103L94 -87L87 -84Z" fill="#123a7b"/>
    <path d="M96 -101L92 -89" stroke="#ffb046" stroke-width="4"/>
    <path d="M25 -23L149 -35L237 -48L259 -41L211 -21L116 4L21 19Z" fill="#a1bfe5" stroke="#345b95" stroke-width="2"/>
    <path d="M29 -12L153 -24L246 -40L259 -41L211 -21L116 4L21 19Z" fill="#fefeff"/>
    <path d="M26 12L108 1L212 -26L258 -40L213 -17L112 12L22 25Z" fill="#3867a4"/>
    <path d="M25 10L114 -4L213 -31" stroke="#d0e6ff" stroke-width="5" fill="none"/>
    <path d="M144 -33L149 -26M207 -42L213 -34" fill="none" stroke="#6a93c9" stroke-width="1.6"/>
    <path d="M205 -43L211 -44L223 -23L216 -20Z" fill="#6398e7"/>
    <path d="M216 -45L240 -48L259 -41L229 -25Z" fill="#2366de"/>
    <path d="M234 -47L246 -47L261 -69L268 -68L259 -41L241 -31Z" fill="#153f88"/>
    <path d="M243 -45L260 -68" stroke="#64b0fa" stroke-width="3"/>
    <path d="M260 -68L268 -68" stroke="#ffb345" stroke-width="4"/>
    <g transform="translate(109 16)">
      <path d="M-19 -2Q-17 -36 -8 -48Q0 -58 8 -48Q17 -36 19 -2Q14 21 0 19Q-17 15 -19 -2Z" fill="url(#pmotor)" stroke="#365891" stroke-width="2"/>
      <path d="M-13 -24Q-12 -39 -3 -49Q3 -53 8 -38L10 -26Z" fill="#f4fbff"/>
      <ellipse cy="-3" rx="19" ry="16" fill="#2470dc"/>
      <ellipse cy="1" rx="16" ry="14" fill="#0d2859"/>
      <g transform="translate(0 5) scale(1 .88)">
        <circle r="56" fill="#63a6f9" fill-opacity=".12" stroke="#7ca9e8" stroke-width="1.5"/>
        <path d="M-51 0A51 51 0 0 1 13 -49M51 0A51 51 0 0 1 -13 49" stroke="#fff" stroke-width="3" fill="none"/>
        <g class="pl-blades">
          ${[0,120,240].map(angle => `<g transform="rotate(${angle})"><path d="M-2 -4Q-9 -25 -4 -53L4 -53Q9 -22 3 -4Z" fill="#173866"/><path d="M-4 -48H4" stroke="#ffb543" stroke-width="5"/></g>`).join('')}
        </g>
        <circle r="11" fill="url(#pshell)" stroke="#3862a3" stroke-width="1.7"/>
        <circle r="5" cy="3" fill="#719ed7"/>
      </g>
    </g>
  </g>`;
  const illustration = `<svg class="pl-landscape" viewBox="0 0 640 414" role="img" aria-label="Concept illustration of a twin-propeller civilian electric aircraft above a city skyline">
    <defs>
      <linearGradient id="psky" x2="0" y2="1"><stop stop-color="#deedff"/><stop offset=".67" stop-color="#fafcff"/><stop offset="1" stop-color="#cee5ff"/></linearGradient>
      <linearGradient id="pf0" x2="0" y2="1"><stop stop-color="#a4cdfb"/><stop offset="1" stop-color="#3974c9"/></linearGradient>
      <linearGradient id="pf1" x2=".6" y2="1"><stop stop-color="#bfdcff"/><stop offset="1" stop-color="#689ce0"/></linearGradient>
      <linearGradient id="pf2" x2="0" y2="1"><stop stop-color="#6498e2"/><stop offset="1" stop-color="#194e9d"/></linearGradient>
      <linearGradient id="pfs" x2="0" y2="1"><stop stop-color="#4c79c4"/><stop offset="1" stop-color="#102854"/></linearGradient>
      <linearGradient id="pmotor"><stop stop-color="#102854"/><stop offset=".35" stop-color="#7192c8"/><stop offset=".65" stop-color="#2a528f"/><stop offset="1" stop-color="#102854"/></linearGradient>
      <linearGradient id="pshell" x2=".15" y2="1"><stop stop-color="#fff"/><stop offset=".61" stop-color="#e5f1ff"/><stop offset="1" stop-color="#95bdf0"/></linearGradient>
      <radialGradient id="plens" cx=".33" cy=".27"><stop stop-color="#cde8ff"/><stop offset=".43" stop-color="#2366de"/><stop offset="1" stop-color="#071b45"/></radialGradient>
      <pattern id="pgrid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" stroke="#5d9be6" fill="none" stroke-width=".9"/></pattern>
    </defs>
    <rect width="640" height="414" fill="url(#psky)"/>
    <circle cx="506" cy="98" r="59" fill="#fff" opacity=".86"/>
    <path fill="#fff" d="M-15 76q32 -29 59 -16q32 -25 61 7q26 -9 42 9ZM510 197q22 -14 43 -11q18 -17 43 -13q37 -24 60 24Z"/>
    <g opacity=".76" fill="#c1d7f3">${far}</g>
    <g class="pl-towers">${skyline}</g>
    <rect class="pl-grid" width="640" height="414" fill="url(#pgrid)"/>
    <g class="pl-guide" stroke="#4280d9" fill="none" opacity=".52">
      <circle cx="320" cy="182" r="131" stroke-dasharray="4 6"/>
      <circle cx="320" cy="182" r="120"/>
      <path d="M320 26v313M28 181h584" stroke-dasharray="8 11"/>
    </g>
    <path class="pl-guide-test" d="M44 116V65h51m446 0h52v51m0 141v51h-52m-446 0H44v-51" fill="none" stroke="#2366de" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(320 171) rotate(-8)">
      <g class="pl-machine">
        ${halfWing(-1)}${halfWing(1)}
        <path d="M0 -82C-9 -82 -11 -77 -16 -50C-20 -26 -40 -11 -40 26C-40 63 -21 78 0 82C21 78 40 63 40 26C40 -11 20 -26 16 -50C11 -77 9 -82 0 -82Z" fill="url(#pshell)" stroke="#3663a3" stroke-width="2"/>
        <path d="M-4 -79H4L9 -39L0 -18L-9 -39Z" fill="#2464dc"/>
        <path d="M-13 -6H13M-13 0H13M-13 6H13" fill="none" stroke="#507bae" stroke-width="3" stroke-linecap="round"/>
        <path d="M-40 21Q-33 52 0 60Q33 52 40 21C41 59 23 80 0 83C-23 80 -41 59 -40 21Z" fill="#133667"/>
        <path d="M-39 24Q-29 58 0 63Q29 58 39 24" fill="none" stroke="#3079db" stroke-width="6"/>
        <path d="M-32 44Q-27 52 -22 55M32 44Q27 52 22 55" stroke="#ffb240" stroke-width="4" stroke-linecap="round"/>
        <path d="M-29 29C-25 8 25 8 29 29Q18 55 0 60Q-18 55 -29 29Z" fill="#0c2b56" stroke="#4a81ba" stroke-width="3"/>
        <path d="M-23 28Q-18 15 11 19L-6 46Z" fill="#3b75ae"/>
        <path d="M-18 27Q-16 24 -7 23" stroke="#badfff" stroke-width="3" stroke-linecap="round"/>
        <circle cy="68" r="7" fill="url(#plens)" stroke="#729fd9" stroke-width="1.5"/>
        <circle cx="-2" cy="66" r="1.8" fill="white"/>
      </g>
    </g>
  </svg>`;
  const style = `<style>
    #lab .pl-shell {container-type:inline-size;color:#102854;font-size:16px}
    #lab .pl-tabs {display:flex;gap:8px;flex-wrap:nowrap;margin:0 0 14px;padding:0}
    #lab .pl-tabs button {min-width:0;flex:1;min-height:44px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:16px;line-height:1.3;padding:9px 8px}
    #lab .pl-index{font:600 13px Consolas,monospace;opacity:.8}
    #lab .pl-layout {display:grid;grid-template-columns:1.25fr 1fr;align-items:center;gap:24px}
    #lab .pl-art {display:block;width:100%;height:auto;aspect-ratio:640/414;position:relative;isolation:isolate;min-height:0;overflow:hidden;background:#f4f8ff;border-radius:12px;padding:0}
    #lab .pl-landscape{display:block;width:100%;height:auto}
    #lab .pl-grid,#lab .pl-guide,#lab .pl-guide-test {opacity:0}
    #lab [data-phase="0"] .pl-grid {opacity:.42}
    #lab [data-phase="0"] .pl-guide {opacity:.78}
    #lab [data-phase="0"] .pl-towers {opacity:.56}
    #lab [data-phase="0"] .pl-machine {transform:rotate(8deg)}
    #lab [data-phase="1"] .pl-grid {opacity:.19}
    #lab [data-phase="1"] .pl-guide-test {opacity:.76}
    #lab [data-phase="1"] .pl-towers {opacity:.81}
    #lab [data-phase="1"] .pl-machine {transform:translate(8px,10px) rotate(-4deg)}
    #lab [data-phase="2"] .pl-machine {transform:translate(-21px,-12px) rotate(13deg)}
    #lab .pl-question {margin:0 0 15px;font:600 clamp(19px,2.4cqw,23px)/1.34 'Segoe UI',sans-serif;letter-spacing:-.02em;color:#102854}
    #lab .pl-lens {color:#2159b4;font:600 13px/1.4 Consolas,monospace;text-transform:uppercase;letter-spacing:.09em;margin-bottom:8px}
    #lab .pl-choose {font-size:14px;line-height:1.4;color:#486285;margin-bottom:9px}
    #lab .pl-options {display:flex;gap:6px;flex-wrap:wrap;margin:0;padding:0}
    #lab .pl-options button {flex:1;min-width:105px;line-height:1.35;font-size:14px;font-weight:600;min-height:44px;padding:8px;border-radius:8px;white-space:normal}
    #lab .pl-options button[aria-pressed="true"] {background:#e8f1ff;border:1px solid #2366de;color:#164baf}
    #lab .pl-review {margin:15px 0 0;background:#f4f8ff;color:#203e69;border-left:3px solid #ed8636;font:400 15px/1.48 'Segoe UI',sans-serif;padding:11px 14px;border-radius:0 8px 8px 0}
    #lab .pl-review strong {color:#102854}
    #lab .pl-evidence {margin-top:24px;border-top:1px solid #cedbf1;padding-top:18px}
    #lab .pl-evidence h3 {margin:0;font-size:21px;line-height:1.32}
    #lab .pl-functions {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
    #lab .pl-functions button {min-width:0;min-height:44px;padding-inline:5px}
    #lab .pl-answer {padding:15px 18px;border-radius:10px;background:#eff5ff;line-height:1.5}
    #lab .pl-answer strong {display:block;font-size:17px}
    #lab .pl-record {display:block;margin-top:8px;font-size:15px;color:#395171}
    #lab .pl-record b {display:block;color:#164baf;font-size:14px}
    @container (max-width:445px) {
      #lab .pl-functions {grid-template-columns:repeat(2,minmax(0,1fr))}
    }
    #lab .pl-prompt{margin-top:14px;font-size:14px;line-height:1.55;color:#506282}
    #lab .pl-shell button:focus-visible {outline:3px solid #2366de;outline-offset:3px}
    @container (max-width:690px) {
      #lab .pl-layout{grid-template-columns:minmax(0,1fr);gap:14px}
      #lab .pl-art{max-width:465px;justify-self:center}
    }
    @container (max-width:420px) {
      #lab .pl-index{display:none}
      #lab .pl-tabs{gap:5px}
      #lab .pl-tabs button{padding:7px 2px;font-size:14px}
    }
    @media (prefers-reduced-motion:no-preference) {
      #lab .pl-towers,#lab .pl-guide,#lab .pl-guide-test,#lab .pl-grid {transition:opacity .45s}
      #lab .pl-machine{transition:transform .64s ease-out}
      #lab .pl-art.pl-air .pl-blades{animation:plSpin 1.1s linear 3}
      /* The mirrored wing already reverses the other propeller. */
      #lab .pl-art.pl-air .pl-blades.pl-offset{animation-delay:-.1s}
      @keyframes plSpin{to{transform:rotate(360deg)}}
    }
  </style>`;
  root.innerHTML = style + `
    <div class="pl-shell">
      <div role="group" aria-label="Review stage" class="lab-controls pl-tabs">
        ${stages.map((s,i) => `<button type="button" aria-pressed="${i===0}" aria-controls="pl-detail"><span class="pl-index" aria-hidden="true">0${i+1}</span>${s.name}</button>`).join('')}
      </div>
      <div class="pl-layout" data-phase="0">
        <div class="lab-stage pl-art">${illustration}</div>
        <div id="pl-detail">
          <div class="pl-lens"></div>
          <h3 class="pl-question" id="pl-question"></h3>
          <div id="pl-choice-label" class="pl-choose"></div>
          <div class="lab-controls pl-options" role="group" aria-labelledby="pl-question pl-choice-label">
            <button type="button" aria-controls="pl-review"></button>
            <button type="button" aria-controls="pl-review"></button>
          </div>
          <div class="lab-feedback pl-review" id="pl-review" aria-live="polite" aria-atomic="true"><strong>Review question. </strong><span></span></div>
        </div>
      </div>
      <div class="pl-evidence">
        <h3>What evidence would you ask for?</h3>
        <div class="lab-controls pl-functions" role="group" aria-label="Risk management function">
          ${functions.map(name => `<button type="button" aria-controls="pl-answer">${name}</button>`).join('')}
        </div>
        <div id="pl-answer" class="pl-answer" role="status" aria-atomic="true">
          <div class="pl-lens" id="pl-context"></div>
          <strong id="pl-ask"></strong>
          <span class="pl-record"><b>Example evidence</b><span></span></span>
        </div>
      </div>
      <p class="lab-note pl-prompt">Try the same function at each stage. These questions and example records illustrate how the study applies the NIST AI Risk Management Framework to civilian drones. They cannot establish flight permission or compliance.</p>
    </div>`;

  const find = selector => root.querySelector(selector);
  const layout = find('.pl-layout'), art = find('.pl-art');
  const tabs = Array.from(root.querySelectorAll('.pl-tabs button'));
  const choices = Array.from(root.querySelectorAll('.pl-options button'));
  const selectors = Array.from(root.querySelectorAll('.pl-functions button'));
  const selected = stages.map(() => 0);
  let phase = 0, lens = 0;
  function review(index) {
    lens = index;
    const option = selected[phase];
    const [question,record] = evidence[phase*2 + option][lens];
    selectors.forEach((button,i) => button.setAttribute('aria-pressed',String(i===lens)));
    find('#pl-context').textContent = [stages[phase].name, stages[phase].options[option][0], functions[lens]].join(' · ');
    find('#pl-ask').textContent = question;
    find('.pl-record span').textContent = record;
  }
  function render(index) {
    phase = index;
    const step = stages[phase], choice = selected[phase];
    layout.dataset.phase = String(phase);
    tabs.forEach((button,i) => button.setAttribute('aria-pressed',String(i===phase)));
    find('.pl-lens').textContent = step.lens;
    find('.pl-question').textContent = step.question;
    find('.pl-choose').textContent = step.choice;
    choices.forEach((button,i) => {
      button.textContent = step.options[i][0];
      button.setAttribute('aria-pressed',String(i===choice));
    });
    find('#pl-review span').textContent = step.options[choice][1];
    review(lens);
  }
  function connect(buttons,activate) {
    buttons.forEach((button,i) => {
      button.addEventListener('click',() => activate(i));
      button.addEventListener('keydown',e => {
        if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
        e.preventDefault();
        const next = e.key==='Home' ? 0 : e.key==='End' ? buttons.length-1 :
          (i + (e.key==='ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
        buttons[next].focus();
        activate(next);
      });
    });
  }
  connect(tabs,render);
  connect(choices,i => {selected[phase] = i; render(phase);});
  connect(selectors,review);
  render(0);
  root.querySelectorAll('.pl-blades').forEach((el,i) => {
    if (i===1) el.classList.add('pl-offset');
  });
  if ('IntersectionObserver' in window) {
    let visible = false;
    function sync() { art.classList.toggle('pl-air',visible && !document.hidden); }
    const observer = new IntersectionObserver(entries => {
      visible = entries[entries.length-1].isIntersecting;
      sync();
    });
    observer.observe(art);
    document.addEventListener('visibilitychange',sync);
  }
})();

