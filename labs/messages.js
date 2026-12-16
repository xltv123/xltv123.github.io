(() => {
  'use strict';
  const root = document.getElementById('lab');
  if (!root) return;

  // The words and cue-to-tag links below are written solely for the illustration.
  const samples = [
    {
      name: 'Water outage',
      pieces: ['The tap is dry. We need ', ['drinking water', 'Water', 'drop'], '.']
    },
    {
      name: 'Flooded street',
      pieces: ['Our street flooded. ', ['My sister is missing', 'Missing people', 'person'], ' and we need ', ['a place to sleep', 'Shelter', 'house'], ' tonight.']
    },
    {
      name: 'At the school gym',
      pieces: ['We reached the school gym. We still need ', ['drinking water', 'Water', 'drop'], ', ', ['meals', 'Food', 'bowl'], ' and ', ['dry clothes', 'Clothing', 'shirt'], '.']
    }
  ];
  const methods = [
    {
      name: 'Fine-tuned DistilBERT',
      steps: ['Message', 'Fine-tuned DistilBERT', 'Suggested labels'],
      explain: 'DistilBERT learns from labeled messages during fine-tuning. It can assign several labels to a new message in one pass.'
    },
    {
      name: 'Few-shot prompt',
      steps: ['Examples + message', 'Qwen2.5-7B', 'Suggested labels'],
      explain: 'The prompt includes examples of messages and their labels. Qwen uses these examples to interpret the new request.'
    },
    {
      name: 'BERT + Qwen review',
      steps: ['BERT predicts labels', 'Select cases for review', 'Qwen checks labels'],
      explain: 'BERT makes the first prediction. For selected messages, Qwen compares the proposed labels with the original text and checks for missing or unsupported labels.'
    }
  ];
  const icons = {
    drop: '<path d="M12 2C10 6 5 10 5 15a7 7 0 1 0 14 0C19 10 14 6 12 2Z"/><path d="M8.6 15a3.5 3.5 0 0 0 3.4 3.5"/>',
    person: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 6 0 0 1 10-5.4M16 8a3 3 0 1 1 4 2.8q-1 .4-1 2v.2M19 17v.1"/>',
    house: '<path d="M2 11 12 3l10 8m-17-1v11h14V10m-10 11v-7h6v7"/>',
    bowl: '<path d="M2 12h20a10 9 0 0 1-20 0Zm6 9h8M8 8c-3-2 2-3 0-5m5 5c-3-2 2-3 0-5m5 5c-3-2 2-3 0-5"/>',
    shirt: '<path d="M8 3a4 4 0 0 0 8 0l6 3-2 6-3-1v10H7V11l-3 1-2-6Z"/>'
  };
  const pict = k => `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${icons[k]}</svg>`;
  const group = (key, title, data) => `
    <div role="group" aria-label="${title}" class="lab-controls dm-controls">
      <span>${title}</span>
      ${data.map((v,n)=>`<button type="button" data-dm="${key}" data-item="${n}" aria-pressed="false">${v.name}</button>`).join('')}
    </div>`;

  root.innerHTML = `
    <style>
      #lab .dm-lab{container-type:inline-size;color:#102854;line-height:1.5}
      #lab .dm-lab .dm-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px}
      #lab .dm-controls>span{font-weight:650;font-size:15px;margin-right:6px}
      #lab .dm-controls button{min-height:42px;font-size:14px;line-height:1.35;white-space:normal}
      #lab .dm-grid{display:grid;grid-template-columns:minmax(0,1.62fr) minmax(0,1fr);text-align:left;gap:clamp(15px,3cqi,30px);align-items:center;background:linear-gradient(118deg,#f5f9ff,#e9f1ff);padding:clamp(14px,3cqi,30px);margin-bottom:23px}
      #lab .dm-chat{min-width:0;align-self:stretch;display:flex;flex-direction:column}
      #lab .dm-tiny{display:flex;gap:8px;align-items:center;font:650 12px/1.35 Consolas,monospace;letter-spacing:.06em;color:#46618a;text-transform:uppercase;margin-bottom:12px}
      #lab .dm-bubble{position:relative;min-width:0;flex-grow:1;display:grid;align-items:center;background:#fff;border-radius:18px 18px 18px 3px;box-shadow:0 5px 14px #1132690a;border:1px solid #cadcf6;padding:clamp(15px,2.5cqi,26px);font-size:clamp(17px,2.55cqi,22px);line-height:1.85;color:#142e54}
      #lab .dm-bubble mark{color:#103c8d;background:#e1ecff;border-radius:4px;box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:1px 3px;font-weight:600}
      #lab .dm-bubble mark[data-key="B"]{color:#88400b;background:#ffebd2}
      #lab .dm-bubble mark[data-key="C"]{color:#102854;background:#dde1ee}
      #lab .dm-code{font:700 12px/1 Consolas,monospace;color:inherit;vertical-align:super;padding-left:4px;white-space:nowrap}
      #lab .dm-bank{min-width:0}
      #lab .dm-tags{display:grid;gap:8px}
      #lab .dm-tag{display:flex;gap:12px;align-items:center;color:#fff;background:#2366de;border-radius:10px;padding:12px 13px;font-weight:650;min-height:50px;line-height:1.2}
      #lab .dm-tag[data-key="B"]{color:#783308;background:#ffdfb3}
      #lab .dm-tag[data-key="C"]{background:#102854}
      #lab .dm-tag span{display:grid;place-items:center;border-radius:50%;border:1px solid currentColor;margin-left:auto;font:700 12px Consolas,monospace;min-width:22px;min-height:22px}
      #lab .dm-route{display:grid;grid-template-columns:1fr 5% 1fr 5% 1fr;align-items:stretch;gap:4px;margin:0 0 14px}
      #lab .dm-stop{display:grid;place-content:center;text-align:center;line-height:1.3;font-size:15px;font-weight:600;min-width:0;padding:12px 8px;border:1px solid #ceddf5;background:#f4f8ff;border-radius:8px;min-height:62px;overflow-wrap:anywhere}
      #lab .dm-stop:nth-child(3){color:white;border-color:#102854;background:#102854}
      #lab .dm-join{align-self:center;display:block;height:2px;background:#8eb0e4;position:relative}
      #lab .dm-join::after{content:'';position:absolute;right:0;top:-4px;border-left:7px solid #2366de;border-top:5px solid transparent;border-bottom:5px solid transparent}
      #lab .dm-info{line-height:1.5;font-size:16px}
      #lab .dm-note{font-size:14px;line-height:1.5}
      @container(max-width:600px){
        #lab .dm-grid{grid-template-columns:1fr;gap:16px}
        #lab .dm-controls>span{width:100%}
        #lab .dm-tags{display:flex;flex-wrap:wrap}
        #lab .dm-tag{padding:9px 10px;gap:8px;font-size:14px;min-height:42px}
        #lab .dm-tiny{margin-bottom:7px}
        #lab .dm-route{grid-template-columns:1fr;gap:5px}
        #lab .dm-stop{min-height:42px;padding:9px}
        #lab .dm-join{height:13px;width:2px;justify-self:center}
        #lab .dm-join::after{left:-4px;top:7px;border-top:6px solid #2366de;border-right:5px solid transparent;border-left:5px solid transparent;border-bottom:0}
      }
      @media(prefers-reduced-motion:no-preference){
        #lab .dm-tag,#lab .dm-stop{animation:dm_in .26s ease-out both}
        #lab .dm-tag:nth-child(2),#lab .dm-stop:nth-child(3){animation-delay:.09s}
        #lab .dm-tag:nth-child(3),#lab .dm-stop:nth-child(5){animation-delay:.18s}
        @keyframes dm_in{from{opacity:.1;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
      }
    </style>
    <div class="dm-lab">
      ${group('sample','Choose a message',samples)}
      <div class="lab-stage dm-grid" aria-live="polite" aria-atomic="true">
        <div class="dm-chat">
          <div class="dm-tiny">Fictional message</div>
          <div class="dm-bubble"><div class="dm-words"></div></div>
        </div>
        <div class="dm-bank">
          <div class="dm-tiny dm-count"></div>
          <div class="dm-tags"></div>
        </div>
      </div>
      ${group('method','Compare processing steps',methods)}
      <div aria-live="polite" aria-atomic="true">
        <div class="dm-route"></div>
        <div class="lab-feedback dm-info"></div>
      </div>
      <div class="lab-note dm-note">The highlights show selected needs from the 12 tested categories. A full label set may also include “request” or “aid_related”. Switching methods shows the steps only. No model runs here.</div>
    </div>`;

  const el = sel => root.querySelector(sel);
  const controls = [...root.querySelectorAll('[data-dm]')];
  function showMessage(sample) {
    const tags = [];
    el('.dm-words').innerHTML = sample.pieces.map(chunk => {
      if (typeof chunk === 'string') return chunk;
      const [phrase,name,icon] = chunk, key = 'ABC'[tags.length];
      tags.push(`<div class="dm-tag" data-key="${key}">${pict(icon)}${name}<span>${key}</span></div>`);
      return `<mark data-key="${key}">${phrase}<span class="dm-code">${key}</span></mark>`;
    }).join('');
    el('.dm-count').textContent = tags.length + (tags.length===1 ? ' example tag' : ' example tags');
    el('.dm-tags').innerHTML = tags.join('');
  }
  function showMethod(method) {
    el('.dm-route').innerHTML = method.steps.map(s => `<span class="dm-stop">${s}</span>`).join('<span aria-hidden="true" class="dm-join"></span>');
    el('.dm-info').textContent = method.explain;
  }
  function select(key, i) {
    for (const b of controls) {
      if (b.dataset.dm === key) b.setAttribute('aria-pressed',String(Number(b.dataset.item)===i));
    }
    if (key==='sample') showMessage(samples[i]);
    else showMethod(methods[i]);
  }
  controls.forEach(b => b.addEventListener('click', () => select(b.dataset.dm, Number(b.dataset.item))));
  select('sample',1);
  select('method',0);
})();

