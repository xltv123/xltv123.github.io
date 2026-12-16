(() => {
  'use strict';
  const root = document.getElementById('lab');
  if (!root) return;

  // This is a single fictional field, separate from the packet-level evaluation.
  const examples = [
    { name: 'Unclear digit', visible: '2?', readings: [2025, 2027] },
    { name: 'Valid date', visible: '27', readings: [2027] },
    { name: 'Expired date', visible: '25', readings: [2025] },
    { name: 'Copy error', visible: '25', readings: [2027] }
  ];
  root.innerHTML = `
    <style>
      #lab .ct-case{container-type:inline-size;color:#102854;line-height:1.45}
      #lab .ct-case .ct-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 16px}
      #lab .ct-controls button{min-height:42px}
      #lab .ct-caption{font-size:14px;font-weight:650;margin-right:4px}
      #lab .ct-frame{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.17fr);gap:24px;align-items:center;padding:clamp(13px,3cqi,28px);background:linear-gradient(125deg,#eaf2ff,#f6f9ff 68%,#fff);isolation:isolate}
      #lab .ct-sheet{min-width:0;position:relative;padding:20px;background:#fff;border:1px solid #bfcee9;border-radius:9px;box-shadow:3px 4px #f0f6ff,4px 5px 0 0 #bccde8,7px 8px #e6f0ff,8px 9px #c1d2ef,2px 11px 20px #173f8410;margin:0 7px 10px 0}
      #lab .ct-mark{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font:700 11px/1.4 Consolas,monospace;letter-spacing:.08em;text-transform:uppercase;color:#48628a}
      #lab .ct-sheet-title{font:600 21px/1.3 'Segoe UI',sans-serif;margin:15px 0 10px}
      #lab .ct-lines{display:grid;gap:8px}
      #lab .ct-lines span{display:block;height:5px;background:#dce7f9;border-radius:1px}
      #lab .ct-lines span:nth-child(2n){width:81%}
      #lab .ct-lines span:last-child{width:62%}
      #lab .ct-focus{position:relative;padding:10px 12px 12px;background:#eef5ff;border:2px solid #5689e7;border-radius:6px;margin:18px 0;overflow:hidden}
      #lab .ct-focus[data-flag="true"]{border-color:#ed8636;background:#fff6ec}
      #lab .ct-focus small{font-size:13px;font-weight:600;display:block}
      #lab .ct-date{font:600 clamp(22px,4.1cqi,34px)/1.3 'Segoe Print','Segoe UI',sans-serif;white-space:nowrap;margin-top:4px;color:#102854;letter-spacing:-.04em}
      #lab .ct-date em{font-style:normal;color:#924009;background:#ffdda2;border-radius:4px;padding:0 2px}
      #lab .ct-file{font:13px/1.4 Consolas,monospace;margin-top:19px;color:#485f84}
      #lab .ct-path{display:grid;min-width:0;gap:17px}
      #lab .ct-step{position:relative;padding-left:44px;font-size:15px}
      #lab .ct-step:not(:last-child)::before{content:"";position:absolute;top:28px;left:14px;height:calc(100% - 7px);border-left:1px dashed #91b3ed}
      #lab .ct-step b{display:block;color:#102854;font-size:16px}
      #lab .ct-step .ct-index{position:absolute;top:0;left:0;width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:#2366de;color:white;font:600 14px 'Segoe UI',sans-serif}
      #lab .ct-step[data-warn="true"] .ct-index{background:#ffdfad;color:#873709}
      #lab .ct-value{display:block;margin-top:4px;color:#3d557e;font-size:15px}
      #lab .ct-status{display:inline-flex;font:650 12px/1.3 'Segoe UI',sans-serif;letter-spacing:.07em;text-transform:uppercase;padding:7px 10px;color:white;background:#174ea9;border-radius:5px;margin-bottom:4px}
      #lab .ct-status[data-warn="true"]{color:#7e340d;background:#ffdfb5}
      #lab .ct-explain{display:block}
      #lab .ct-live{min-width:0;line-height:1.5}
      @container (max-width:590px){
        #lab .ct-frame{grid-template-columns:1fr;gap:21px}
        #lab .ct-sheet{padding:15px}
        #lab .ct-controls .ct-caption{width:100%}
        #lab .ct-lines span:not(:first-child){display:none}
        #lab .ct-date{font-size:25px}
        #lab .ct-sheet-title,#lab .ct-file{margin-top:8px}
        #lab .ct-focus{margin:12px 0}
      }
      @media(prefers-reduced-motion:no-preference){
        #lab .ct-focus[data-scan="on"]::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 0%,#84b3ff55 90%,#4387eacc 100%);width:24%;animation:ct_sweep .62s ease-out both}
        @keyframes ct_sweep{from{transform:translateX(-110%)}to{transform:translateX(440%)}}
      }
    </style>
    <div class="ct-case">
      <div class="lab-controls ct-controls" role="group" aria-label="Choose an example reading">
        <span class="ct-caption">Try a reading</span>
        ${examples.map((a,i)=>`<button type="button" data-case="${i}" aria-pressed="false">${a.name}</button>`).join('')}
      </div>
      <div class="lab-stage ct-frame">
        <div class="ct-sheet">
          <div class="ct-mark"><span>Synthetic form</span><span>Page 2</span></div>
          <div class="ct-sheet-title">License record</div>
          <div class="ct-lines" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="ct-focus"><small>Expiration date</small><div class="ct-date"></div></div>
          <div class="ct-lines" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="ct-file">Source · sample.pdf</div>
        </div>
        <div class="ct-path">
          <div class="ct-step"><span class="ct-index">1</span><b>Read the date</b><span class="ct-value" id="ct-read"></span></div>
          <div class="ct-step"><span class="ct-index">2</span><b>Check the source</b><span class="ct-value" id="ct-gate"></span></div>
          <div class="ct-step"><span class="ct-index">3</span><b>Is it valid on 1 Jan 2026?</b><span class="ct-value" id="ct-rule"></span></div>
        </div>
      </div>
      <div class="lab-feedback ct-live" role="status" aria-live="polite" aria-atomic="true"><span class="ct-status"></span><span class="ct-explain"></span></div>
      <div class="lab-note">This example checks just the expiration date. A full packet has additional requirements.</div>
    </div>`;
  const el = sel => root.querySelector(sel);
  const choices = [...root.querySelectorAll('[data-case]')];
  const label = y => '17 Apr ' + y;
  const steps = root.querySelectorAll('.ct-step');
  function choose(i, rescan = true) {
    const a = examples[i];
    choices.forEach((b, n) => b.setAttribute('aria-pressed', String(i === n)));
    const unclear = a.visible.endsWith('?');
    const supported = a.readings.every(y => String(y).slice(2).startsWith(a.visible.replace('?', '')));
    const valid = y => Date.UTC(y, 3, 17) >= Date.UTC(2026, 0, 1);
    const changes = new Set(a.readings.map(valid)).size > 1;
    const pass = supported && !changes && valid(a.readings[0]);
    const focus = el('.ct-focus');
    focus.dataset.flag = String(!supported || unclear);
    el('.ct-date').innerHTML = '04 / 17 / 20' + (unclear ? '2<em>?</em>' : a.visible);
    el('#ct-read').textContent = a.readings.map(label).join(' or ');
    el('#ct-gate').textContent = !supported ? 'The page says 2025, but the model copied 2027.' : unclear ? 'The last digit could be a 5 or a 7.' : 'The extracted date matches page 2.';
    el('#ct-rule').textContent = !supported ? 'Skipped until the source is verified.' : changes ? '2025 would fail. 2027 would pass.' : pass ? 'Yes. The license is still valid.' : 'No. The license has expired.';
    [unclear, !supported || unclear, !pass].forEach((warn, n) => { steps[n].dataset.warn = String(warn); });
    const badge = el('.ct-status');
    badge.dataset.warn = String(!pass);
    badge.textContent = !supported ? 'Source mismatch' : changes ? 'Human review' : pass ? 'Field passes' : 'Field fails';
    el('.ct-explain').textContent = !supported ? 'The evidence check blocks the copied date. A reviewer needs to verify the original page.' : changes ? 'One digit changes the outcome. Refer the highlighted field to a reviewer.' : pass ? 'The supported expiration date falls after the review date.' : 'The source confirms a date before the review. The rule can flag the expired license directly.';
    if (rescan) {
      focus.dataset.scan = 'off';
      void focus.offsetWidth;
      focus.dataset.scan = 'on';
    }
  }
  choices.forEach((b,n) => b.addEventListener('click', () => choose(n)));
  choose(0, false);
})();

