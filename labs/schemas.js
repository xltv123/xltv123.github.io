(() => {
  'use strict';
  const root = document.getElementById('lab');
  if (!root) return;

  // Curated toy relationships. No model, data connection, or actual table contents.
  const source = [
    { col: 'item_code', kind: 'Item identifier', match: 1, reason: 'An item code and a product ID may identify the same goods. Check whether both systems use the same identifiers.' },
    { col: 'vendor_name', kind: 'Supplier name', match: 0, reason: 'A vendor and a supplier may be the same organization. Check whether supplier holds a name or an internal code.' },
    { col: 'order_date', kind: 'Transaction date', match: -1, reason: 'The catalog has no date field in this example. Leave the column unpaired.' }
  ];
  const target = [
    { col: 'supplier', kind: 'Supplier reference' },
    { col: 'product_id', kind: 'Product identifier' },
    { col: 'category', kind: 'Product group' }
  ];
  const dbIcon = `<svg width="27" height="28" viewBox="0 0 28 30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9">
    <path d="M3 6v18a11 4 0 0 0 22 0V6M3 12a11 4 0 0 0 22 0M3 18a11 4 0 0 0 22 0"/>
    <ellipse cx="14" cy="6" rx="11" ry="4"/></svg>`;
  const column = (label,fields,side) => `
    <div class="ds-table" role="group" aria-label="${label} columns">
      <div class="ds-head">${dbIcon}<strong>${label}</strong></div>
      <div class="ds-list">
      ${fields.map((v,n)=>`<button type="button" class="ds-field" data-side="${side}" data-pos="${n}" aria-pressed="false"><span>${v.col}</span><small>${v.kind}</small></button>`).join('')}
      </div>
    </div>`;
  root.innerHTML = `
    <style>
      #lab .ds-box{container-type:inline-size;color:#102854;line-height:1.4}
      #lab .ds-tip{font-size:15px;margin:0 0 14px;font-weight:600;line-height:1.5}
      #lab .ds-body{display:grid;grid-template-columns:38% 24% 38%;align-items:start;padding:clamp(6px,3cqi,28px);background-color:#f4f8ff;background-image:radial-gradient(#ccdcf7 .9px,transparent .9px);background-size:16px 16px;isolation:isolate}
      #lab .ds-table{border-radius:14px;overflow:hidden;min-width:0;background:#fff;box-shadow:0 4px 14px #1537750e,0 0 0 1px #c7d9f5}
      #lab .ds-head{height:60px;background:#102854;color:white;display:flex;align-items:center;gap:12px;padding-inline:clamp(10px,2cqi,20px);font-size:19px}
      #lab .ds-head svg{color:#8ab9ff;flex-shrink:0}
      #lab .ds-list{display:grid;grid-template-rows:repeat(3,80px);padding-block:5px}
      #lab .ds-body button.ds-field{display:flex;align-items:flex-start;flex-direction:column;justify-content:center;position:relative;gap:5px;text-align:left;padding:0 clamp(7px,1.5cqi,17px);margin:5px 9px;min-width:0;min-height:0;width:auto;border-radius:9px;font:600 clamp(14px,2.4cqi,19px)/1.2 Consolas,monospace;color:#102854;background:#f7faff;border:1px solid #dbe7f9;white-space:nowrap;letter-spacing:0;text-decoration:none;text-transform:none;cursor:pointer;box-shadow:none}
      #lab .ds-field small{font:400 13px/1.15 'Segoe UI',sans-serif;color:#476086}
      #lab .ds-field:focus-visible{outline:3px solid #2366de;outline-offset:2px;z-index:1}
      #lab .ds-body button.ds-field:hover{border-color:#2366de;background:#e8f1ff}
      #lab .ds-body button.ds-field[aria-pressed=true]{background:#235fd1;color:white;border-color:#235fd1}
      #lab .ds-field[aria-pressed=true] small{color:#e7f0ff}
      #lab .ds-body[data-relation=no] button.ds-field[data-side=right][aria-pressed=true]{background:#ffedd7;border-color:#d77b29;color:#863b09}
      #lab .ds-body[data-relation=no] .ds-field[data-side=right][aria-pressed=true] small{color:#863b09}
      #lab .ds-wire{min-width:0;height:240px;position:relative;margin-top:65px}
      #lab .ds-wire svg{width:100%;height:100%;overflow:visible;display:block}
      #lab .ds-wire path{vector-effect:non-scaling-stroke;stroke-linecap:round}
      #lab .ds-wire .ds-pin{width:12px;height:12px;background:#2366de;position:absolute;translate:-50% -50%;border-radius:50%;box-shadow:0 0 0 3px #fff}
      #lab .ds-wire .ds-end{left:100%}
      #lab .ds-body[data-relation=no] .ds-end{background:#df7623}
      #lab .ds-dot{width:30px;height:30px;position:absolute;left:50%;translate:-50% -50%;background:white;display:grid;place-items:center;border:2px solid #2366de;border-radius:50%;font:700 20px 'Segoe UI',sans-serif;color:#154aab}
      #lab .ds-body[data-relation=no] .ds-dot{border-color:#e28a41;color:#954509}
      #lab .ds-info{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:12px 20px;line-height:1.5}
      #lab .ds-result{display:inline-block;font-size:14px;font-weight:700;line-height:1.3;background:#dceaff;color:#174a9e;border-radius:7px;padding:7px 10px}
      #lab .ds-result[data-warn=true]{background:#ffebd0;color:#86400f}
      #lab .ds-message{align-self:center}
      #lab .ds-explain{display:block;color:#3a5278;margin-top:3px}
      #lab .ds-pair{font-size:16px;display:block;overflow-wrap:anywhere}
      #lab .ds-note{font-size:14px;line-height:1.55}
      #lab .ds-check{margin-top:24px;border-top:1px solid #cfddf2;padding-top:22px}
      #lab .ds-check h3{margin:0 0 8px;font-size:22px;line-height:1.3}
      #lab .ds-check code{font:600 15px/1.4 Consolas,monospace;overflow-wrap:anywhere;color:#103a76}
      #lab .ds-settings{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 20px;margin:16px 0}
      #lab .ds-settings label{font-size:15px;font-weight:600;display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer;flex-wrap:wrap}
      #lab .ds-settings input[type="checkbox"]{width:19px;height:19px;accent-color:#1551ae;margin:0}
      #lab .ds-settings input[type="range"]{max-width:100%;min-height:32px;margin:0}
      #lab #ds-limit{font:600 16px Consolas,monospace;color:#164baf}
      #lab .ds-set{background:#eaf2ff;border-radius:8px;padding:12px 16px;overflow-wrap:anywhere;font-size:15px}
      #lab .ds-score{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr) 132px;align-items:center;gap:6px 20px;padding:14px 4px;border-bottom:1px solid #d8e4f7;font-size:15px}
      #lab .ds-overlap{color:#476086;display:block;overflow-wrap:anywhere;font-size:14px;margin-top:4px}
      #lab .ds-score meter{display:block;width:100%;height:14px;margin-top:3px;appearance:none;background:#e1ebfc;border:0;border-radius:6px}
      #lab .ds-score meter::-webkit-meter-bar{border:none;background:#e1ebfc}
      #lab .ds-score meter::-webkit-meter-optimum-value{background:#2862c6;border-radius:6px}
      #lab .ds-score meter::-moz-meter-bar{background:#2862c6;border-radius:6px}
      #lab .ds-flag{justify-self:start;background:#e9eff6;color:#405574;font-size:14px;padding:6px 10px;border-radius:7px;font-weight:600}
      #lab .ds-flag[data-pass="true"]{background:#174fae;color:#fff}
      #lab .ds-check .lab-feedback{font-size:15px}
      @container (max-width:670px){
        #lab .ds-score{grid-template-columns:minmax(0,1fr) auto;column-gap:10px}
        #lab .ds-score>div:first-child{grid-column:1/-1}
        #lab .ds-settings label{gap:6px}
      }
      @container (max-width:560px){
        #lab .ds-body{grid-template-columns:minmax(0,43%) minmax(0,14%) minmax(0,43%);padding:12px 7px}
        #lab .ds-head{font-size:15px;gap:6px;padding-inline:9px}
        #lab .ds-head svg{width:18px}
        #lab .ds-body button.ds-field{margin:7px 4px;padding-inline:2px;align-items:center;font-size:clamp(11px,3.55cqi,15px)}
        #lab .ds-field small{display:none}
        #lab .ds-info{grid-template-columns:1fr;gap:7px}
        #lab .ds-result{justify-self:start}
        #lab .ds-dot{width:22px;height:22px;font-size:14px}
        #lab .ds-wire .ds-pin{width:7px;height:7px;box-shadow:0 0 0 2px white}
      }
      @container(max-width:330px){
        #lab .ds-head svg{display:none}
        #lab .ds-head{justify-content:center;font-size:14px;padding:0}
        #lab .ds-body button.ds-field{font-size:11px}
        #lab .ds-wire .ds-pin{width:5px;height:5px}
        #lab .ds-dot{width:17px;height:17px;font-size:12px}
      }
      @media(prefers-reduced-motion:no-preference){
        #lab .ds-wire .ds-trace{animation:ds_flow 1.8s linear 2}
        @keyframes ds_flow{to{stroke-dashoffset:-66}}
      }
    </style>
    <div class="ds-box">
      <div class="ds-tip">Select an Inventory field, then a Catalog field to test a pairing.</div>
      <div class="lab-stage ds-body">
        ${column('Inventory',source,'left')}
        <div class="ds-wire" aria-hidden="true"></div>
        ${column('Catalog',target,'right')}
      </div>
      <div class="lab-feedback ds-info" role="status" aria-live="polite" aria-atomic="true">
        <span class="ds-result"></span>
        <div class="ds-message"><strong class="ds-pair"></strong><span class="ds-explain"></span></div>
      </div>
      <div class="lab-note ds-note">These fictional pairs are preset. The research prototype used GloVe vectors and FAISS to find candidate names for human review.</div>
      <div class="ds-check">
        <h3>When does a similar name suggest the wrong match?</h3>
        <div>Try a simpler rule on three fictional fields. Expand <code>dept</code> to <code>department</code> and <code>id</code> to <code>identifier</code>. Divide the number of shared words by the number of distinct words in both names.</div>
        <div class="ds-settings">
          <label><input type="checkbox" id="ds-expand" checked>Expand abbreviations</label>
          <label for="ds-threshold">Review threshold <span id="ds-limit" aria-hidden="true">0.80</span>
            <input type="range" id="ds-threshold" min="0.30" max="1" step="0.05" value="0.80">
          </label>
        </div>
        <div class="ds-set">Source field &nbsp;<code>dept_id</code> &nbsp;→&nbsp; <span id="ds-tokens"></span></div>
        <div id="ds-scores"></div>
        <div class="lab-feedback" id="ds-tally" role="status" aria-atomic="true"></div>
        <div class="lab-note ds-note">This browser exercise calculates Jaccard similarity. Only a reviewer can establish that two fields identify the same entity.</div>
      </div>
    </div>`;

  const qs = s=>root.querySelector(s);
  const nodes = [...root.querySelectorAll('.ds-field')];
  let current = 1;
  function compare(n, m = source[n].match) {
    current = n;
    const a = source[n], b = target[m];
    const candidate = b && a.match === m;
    const color = candidate ? '#2366de' : '#d97423';
    nodes.forEach(btn=>{
      const selected = btn.dataset.side === 'left' ? n : m;
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.pos) === selected));
    });
    qs('.ds-body').dataset.relation = candidate ? 'yes' : 'no';
    const y1 = 40 + 80*n, y2 = b ? 40 + 80*m : y1;
    const path = b ? `M0 ${y1} C51 ${y1} 49 ${y2} 100 ${y2}` : `M0 ${y1}H50`;
    qs('.ds-wire').innerHTML = `
      <svg viewBox="0 0 100 240" preserveAspectRatio="none" fill="none">
        <path d="${path}" stroke="${color}" opacity=".28" stroke-width="5"/>
        <path class="ds-trace" d="${path}" stroke="${color}" stroke-width="2.5" stroke-dasharray="7 4"/>
      </svg>
      <span class="ds-pin" style="left:0;top:${y1}px"></span>
      ${b ? `<span class="ds-pin ds-end" style="top:${y2}px"></span>` : ''}
      <span class="ds-dot" style="top:${(y1+y2)/2}px">${candidate ? '?' : '×'}</span>`;
    const status = qs('.ds-result');
    status.dataset.warn = String(!candidate);
    status.textContent = candidate ? 'Review candidate' : b ? 'Different roles' : 'No candidate';
    qs('.ds-pair').textContent = b ? a.col + ' ↔ ' + b.col : a.col + ' remains unpaired';
    qs('.ds-explain').textContent = candidate || !b ? a.reason :
      'The first field represents ' + (n === 0 ? 'an ' : 'a ') + a.kind.toLowerCase() +
      '. The second represents a ' + b.kind.toLowerCase() + '. ' +
      (a.match < 0 ? 'None of these catalog fields records a date.' : 'Try ' + target[a.match].col + ' instead.');
  }
  for (const btn of nodes) {
    btn.addEventListener('click',()=>{
      const index = Number(btn.dataset.pos);
      if (btn.dataset.side === 'left') compare(index);
      else compare(current,index);
    });
  }
  compare(current);

  // Independent toy calculation. The original vector search remains separate.
  const expand = qs('#ds-expand'), threshold = qs('#ds-threshold');
  const aliases = new Map([['dept','department'], ['id','identifier']]);
  const words = name => new Set(name.split('_').map(word => expand.checked ? aliases.get(word) || word : word));
  const names = ['department_identifier', 'parent_department_identifier', 'region_identifier'];
  function scoreNames() {
    const base = words('dept_id'), cutoff = Number(threshold.value);
    qs('#ds-limit').textContent = cutoff.toFixed(2);
    qs('#ds-tokens').textContent = [...base].join(' + ');
    let count = 0;
    qs('#ds-scores').innerHTML = names.map(name => {
      const other = words(name);
      const overlap = [...other].filter(word => base.has(word));
      const total = new Set([...base, ...other]).size;
      const score = overlap.length / total;
      const pass = score >= cutoff;
      if (pass) count++;
      return `<div class="ds-score">
        <div><code>${name}</code><span class="ds-overlap">${overlap.length ? 'Shared words · ' + overlap.join(' + ') : 'No shared words'}</span></div>
        <div>${overlap.length} / ${total} = ${score.toFixed(2)}
          <meter aria-label="Name similarity for ${name}" min="0" max="1" value="${score}"></meter>
        </div>
        <span class="ds-flag" data-pass="${pass}">${pass ? 'Send to review' : 'Below cutoff'}</span>
      </div>`;
    }).join('');
    const hint = [
      'The abbreviations hide a possible match. Turn on expansion and check the first row.',
      'Do the two teams use the same department codes? Lower the threshold to 0.65 to see a near match.',
      'The parent department can have a different identifier. Ask which level each system stores.',
      'The word “identifier” alone brings in a region. Raising the threshold can spare a reviewer that extra check.'
    ][count];
    qs('#ds-tally').textContent = count + ' of 3 sent to review. ' + hint;
  }
  expand.addEventListener('change',scoreNames);
  threshold.addEventListener('input',scoreNames);
  scoreNames();
})();

