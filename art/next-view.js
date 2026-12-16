(() => {
  'use strict';
  const root = document.getElementById('next-view-lab');
  if (!root) return;

  // Camera rail in model coordinates. Adjacent stops cost one unit per
  // 1.5 units of distance, whether the carriage travels across or up.
  const home = [-1.5, -4, .5];
  const views = [
    {id:'A', title:'Front', point:[0, -4, .5]},
    {id:'B', title:'Corner', point:[4.5, -4, .5]},
    {id:'C', title:'High', point:[4.5, -4, 5]}
  ];
  const add = (a,b) => a.map((x,i) => x + b[i]);
  const sub = (a,b) => a.map((x,i) => x - b[i]);
  const scale = (a,s) => a.map(x => x * s);
  const dot = (a,b) => a.reduce((sum,x,i) => sum + x * b[i], 0);
  const panels = [];

  // The study area is the front, right and roof of a convex enclosure.
  // The previous frame includes only the lower two rows of the front.
  function face(name, origin, across, up, normal, cols, rows) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const at = (s,t) => add(origin, add(scale(across,x+s), scale(up,y+t)));
        panels.push({
          name, normal, center:at(.5,.5), known:name === 'front' && y < 2,
          corners:[at(0,0),at(1,0),at(1,1),at(0,1)],
          inset:[at(.036,.036),at(.964,.036),at(.964,.964),at(.036,.964)]
        });
      }
    }
  }
  face('front', [-1.5,-1,0], [1,0,0], [0,0,1], [0,-1,0], 3,3);
  face('side', [1.5,-1,0], [0,1,0], [0,0,1], [1,0,0], 2,3);
  face('roof', [-1.5,-1,3], [1,0,0], [0,1,0], [0,0,1], 3,2);
  const recorded = panels.filter(p => p.known).length;
  const rail = [home];
  for (const view of views) {
    const start = rail[rail.length - 1];
    const travel = sub(view.point, start);
    const steps = Math.round(Math.hypot(...travel) / 1.5);
    for (let k = 1; k <= steps; k++) rail.push(add(start, scale(travel,k/steps)));
    view.out = rail.length - 1;
    view.total = 2 * view.out + 1;
    // For a convex box, the segment to a panel center is unobstructed
    // precisely when the camera is outside that panel's supporting plane.
    view.newPanels = panels.filter(p => !p.known && dot(p.normal, sub(view.point,p.center)) > 0);
    view.gain = view.newPanels.length;
    view.surfaces = [...new Set(view.newPanels.map(p => p.name))];
  }

  // Fixed orthographic observer. Camera A, B and C are all drawn in the
  // same coordinate frame so that the route and panel changes stay legible.
  const project = ([x,y,z]) => [
    230 + 60 * (.919 * x + .395 * y),
    220 + 60 * (.54 * (.395 * x - .919 * y) - .842 * z)
  ];
  const pair = p => p.map(x => x.toFixed(2)).join(',');
  const points = path => path.map(p => pair(project(p))).join(' ');
  const poly = (path,attr) => `<polygon points="${points(path)}" ${attr}/>`;
  const line = (path,attr) => `<polyline points="${points(path)}" fill="none" ${attr}/>`;
  function cameraCone(view) {
    // Project the smallest cone joining the selected lens to the box.
    // In this orthographic drawing its outline is the 2D convex hull.
    const cloud = [view.point, ...panels.flatMap(p => p.corners)].map(project);
    cloud.sort((a,b) => a[0]-b[0] || a[1]-b[1]);
    const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]);
    function boundary(list) {
      const chain = [];
      for (const p of list) {
        while (chain.length > 1 && cross(chain[chain.length-2], chain[chain.length-1], p) <= 0) chain.pop();
        chain.push(p);
      }
      return chain.slice(0,-1);
    }
    return [...boundary(cloud),...boundary(cloud.reverse())].map(pair).join(' ');
  }

  root.innerHTML = `
    <style>
      #next-view-lab {container-type:inline-size;color:#112d56;line-height:1.45}
      #next-view-lab .nv-frame {display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);
        border:1px solid #d1dff3;border-radius:16px;overflow:hidden;background:#fff}
      #next-view-lab .nv-scene {display:flex;flex-direction:column;align-items:center;justify-content:center;
        padding:8px 10px 18px;background:radial-gradient(ellipse at 34% 27%,#fff,#edf4ff 72%,#e2edff)}
      #next-view-lab .nv-board {position:relative;width:min(100%,422px);aspect-ratio:436/416}
      #next-view-lab svg {width:100%;height:100%;display:block}
      #next-view-lab button {font:inherit;line-height:1.3;cursor:pointer}
      #next-view-lab .nv-station {position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;
        width:44px;height:44px;color:#154a96;font-weight:750;font-size:16px;border-radius:50%;padding:0}
      #next-view-lab .nv-station span {display:grid;place-items:center;width:clamp(28px,5cqw,37px);aspect-ratio:1;
        background:#fff;border:1.5px solid #6894d6;border-radius:50%;box-shadow:0 2px 7px #123c8130}
      #next-view-lab .nv-station[aria-pressed=true] span {background:#123e91;border-color:#fff;color:white;
        box-shadow:0 0 0 3px #edb24e,0 4px 12px #153f9738}
      #next-view-lab .nv-station:hover span {border-color:#082556}
      #next-view-lab .nv-key {display:flex;justify-content:center;gap:6px 14px;flex-wrap:wrap;color:#344e72;
        font-size:13px;line-height:1.4}
      #next-view-lab .nv-key span {display:inline-flex;align-items:center;gap:6px}
      #next-view-lab .nv-key i {display:grid;place-items:center;width:15px;height:15px;border-radius:3px;
        background:#b9ceec;border:1px solid #779bc6;color:#183d70;font:bold 12px/1 sans-serif}
      #next-view-lab i.nv-new {background:#1d60d2;color:#fff;border-color:#194fba}
      #next-view-lab i.nv-hidden {background:repeating-linear-gradient(-45deg,#f9fbff,#f9fbff 3px,#aec3e6 3px,#aec3e6 4px)}
      #next-view-lab .nv-body {padding:clamp(18px,3.2cqw,34px);align-self:center;min-width:0}
      #next-view-lab .nv-label {display:block;text-transform:uppercase;letter-spacing:.085em;
        font-size:12px;color:#1c54ab;font-weight:700}
      #next-view-lab .nv-options {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:9px 0 17px}
      #next-view-lab .nv-options button {min-height:46px;font-size:14px;font-weight:650;padding:8px 2px;
        display:flex;justify-content:center;flex-wrap:wrap;gap:2px 5px;align-items:center}
      #next-view-lab .nv-options button b {font-size:13px;font-weight:750}
      #next-view-lab .nv-energy {display:flex;align-items:baseline;justify-content:space-between;gap:6px;
        font-size:15px;font-weight:600;flex-wrap:wrap}
      #next-view-lab .nv-energy span {font:600 16px/1.4 var(--mono,monospace);color:#1954b1}
      #next-view-lab input {display:block;margin:0;width:100%;accent-color:#205ecc;cursor:pointer;
        height:38px;padding:0;border:0}
      #next-view-lab :is(input,button):focus-visible {outline:3px solid #1657cd;outline-offset:3px}
      #next-view-lab .nv-outcome {border-top:1px solid #d7e2f2;padding-top:14px;margin-top:4px}
      #next-view-lab .nv-title {display:block;font-size:clamp(21px,2.8cqw,27px);line-height:1.16;letter-spacing:-.025em}
      #next-view-lab .nv-surfaces {display:block;font-size:14px;color:#465c7b;margin:5px 0 11px}
      #next-view-lab .nv-cost {font-size:14px;color:#284466;line-height:1.55;display:block}
      #next-view-lab .nv-verdict {display:block;margin-top:6px;font-size:16px;line-height:1.35;color:#1048a3}
      #next-view-lab [data-ok=false] .nv-verdict {color:#894900}
      #next-view-lab .nv-choice {display:block;margin-top:7px;color:#435a79;font-size:14px;line-height:1.5}
      #next-view-lab .nv-rules {display:block;margin-top:12px;font-size:14px;color:#465d7d;line-height:1.55}
      @container (max-width:704px) {
        #next-view-lab .nv-frame {grid-template-columns:minmax(0,1fr)}
        #next-view-lab .nv-board {width:min(100%,337px)}
        #next-view-lab .nv-scene {padding:6px 6px 15px}
      }
      @container (max-width:353px) {
        #next-view-lab .nv-body {padding:15px 13px 17px}
        #next-view-lab .nv-options button {font-size:13px;gap:2px 4px}
        #next-view-lab .nv-key {font-size:12px;gap:4px 9px}
        #next-view-lab .nv-key span {gap:4px}
        #next-view-lab .nv-station {font-size:14px}
      }
      @container (max-width:272px) {
        #next-view-lab .nv-options button {flex-direction:column}
      }
    </style>
    <div class="nv-frame">
      <div class="nv-scene">
        <div class="nv-board">
          <svg viewBox="0 0 436 416" role="img" aria-label="Three camera stops around a panelled enclosure.">
            <defs>
              <pattern id="nv-lines" width="8" height="8" patternUnits="userSpaceOnUse">
                <rect width="8" height="8" fill="#f5f9ff"/>
                <path d="M-2 2 2-2 M0 8 8 0 M6 10 10 6" stroke="#b2c8e9" stroke-width="1.3"/>
              </pattern>
              <linearGradient id="nv-blue" x2=".4" y2="1">
                <stop stop-color="#4788f8"/><stop offset="1" stop-color="#1454cb"/>
              </linearGradient>
              <linearGradient id="nv-record" x2=".1" y2="1">
                <stop stop-color="#d1e2fc"/><stop offset="1" stop-color="#aec7e8"/>
              </linearGradient>
              <radialGradient id="nv-foot">
                <stop stop-color="#315c9e" stop-opacity=".3"/><stop offset="1" stop-color="#315c9e" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <g id="nv-floor"></g>
            <polygon id="nv-cone" fill="#ffbe47" fill-opacity=".23" stroke="#c38519" stroke-width="1.8" stroke-dasharray="6 5"/>
            <g id="nv-panels"></g>
            <g id="nv-track"></g>
          </svg>
          ${views.map(v => {
            const [x,y] = project(v.point);
            return `<button type="button" class="nv-station" data-stop="${v.id}" aria-label="Camera ${v.id}, ${v.title.toLowerCase()} view"
              style="left:${100*x/436}%;top:${100*y/416}%"><span>${v.id}</span></button>`;
          }).join('')}
        </div>
        <div class="nv-key">
          <span><i aria-hidden="true">✓</i>Recorded</span>
          <span><i class="nv-new" aria-hidden="true">+</i>New</span>
          <span><i class="nv-hidden" aria-hidden="true"></i>Hidden</span>
        </div>
      </div>
      <div class="nv-body">
        <span class="nv-label" id="nv-pick">Choose a camera position</span>
        <div class="lab-controls nv-options" role="group" aria-labelledby="nv-pick">
          ${views.map(v => `<button type="button" data-nv="${v.id}"><b>${v.id}</b> ${v.title}</button>`).join('')}
        </div>
        <label for="nv-energy" class="nv-energy">Energy budget <span id="nv-units" aria-hidden="true"></span></label>
        <input type="range" min="2" max="20" step="1" value="10" id="nv-energy">
        <div class="nv-outcome" aria-live="polite" aria-atomic="true">
          <strong class="nv-title" id="nv-gain"></strong>
          <span class="nv-surfaces" id="nv-sides"></span>
          <span class="nv-cost" id="nv-cost"></span>
          <strong class="nv-verdict" id="nv-return"></strong>
          <span class="nv-choice" id="nv-best"></span>
        </div>
      </div>
    </div>
    <span class="nv-rules"><strong>Research concept with simulated costs.</strong> The first image covers 6 of 21 panels.
      Each rail step costs one unit in either direction. One photo costs one unit and captures all panels facing the camera.
      The model assumes a wide lens and clear conditions.</span>`;

  const find = selector => root.querySelector(selector);
  const slider = find('#nv-energy');
  let selected = views[1];
  const grid = [];
  for (let i = -4; i <= 4; i++) {
    grid.push(line([[-4,i,0],[4,i,0]], 'stroke="#dce7fa"'));
    grid.push(line([[i,-4,0],[i,4,0]], 'stroke="#dce7fa"'));
  }
  find('#nv-floor').innerHTML = grid.join('') +
    '<ellipse cx="241" cy="231" rx="155" ry="59" fill="url(#nv-foot)" transform="rotate(11 241 231)"/>';

  function paint() {
    const [hx,hy] = project(home);
    find('#nv-cone').setAttribute('points',cameraCone(selected));
    find('#nv-panels').innerHTML = panels.map(p => {
      const added = selected.newPanels.includes(p);
      const fill = p.known ? 'url(#nv-record)' : !added ? 'url(#nv-lines)' :
        p.name === 'side' ? '#1548ae' : p.name === 'roof' ? '#417ef2' : 'url(#nv-blue)';
      const [x,y] = project(p.center);
      const symbol = added ? 'M-5 0H5M0 -5V5' : 'M-5 0 -1 4 6 -4';
      const mark = p.known || added ? `<path d="${symbol}" transform="translate(${x} ${y})"
        stroke="${added ? '#fff' : '#406699'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` : '';
      const state = p.known ? 'recorded' : added ? 'new' : 'hidden';
      return `<g data-surface="${state}">${poly(p.corners,'fill="#f9fbff" stroke="#91abd0" stroke-width="1.1"')}
        ${poly(p.inset,`fill="${fill}"`)}${mark}</g>`;
    }).join('');
    const track = line(rail,'stroke="#aec1de" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"');
    const route = line(rail.slice(0,selected.out+1),'stroke="#1b54b0" stroke-width="6" stroke-linejoin="round"');
    const ticks = rail.map((p,i) => {
      const [x,y] = project(p);
      return `<circle cx="${x}" cy="${y}" r="4.3" fill="#fff" stroke="${i <= selected.out ? '#174d9f' : '#90acd5'}" stroke-width="2"/>`;
    }).join('');
    find('#nv-track').innerHTML = track + route + ticks + `
      <g transform="translate(${hx} ${hy})" fill="#163867">
        <rect x="-11" y="-11" width="22" height="22" rx="5"/>
        <path d="M-6 -1 0 -6 6 -1 M-4 -2V5H4V-2" fill="none" stroke="white" stroke-width="1.9" stroke-linejoin="round"/>
        <text x="0" y="36" text-anchor="middle" font-size="21" font-weight="600">Base</text>
      </g>`;
    const hidden = panels.length - recorded - selected.gain;
    find('svg').setAttribute('aria-label',`Camera ${selected.id}. ${recorded} panels recorded, ${selected.gain} newly visible, ${hidden} hidden.`);
    for (const button of root.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String((button.dataset.nv || button.dataset.stop) === selected.id));
    }
    const names = selected.surfaces.map((s,i) => i ? s : s[0].toUpperCase()+s.slice(1));
    const facing = names.length === 1 ? names[0] : names.slice(0,-1).join(', ') + ' and ' + names[names.length-1];
    find('#nv-gain').textContent = `${selected.gain} new panels`;
    find('#nv-sides').textContent = `${facing} · ${hidden} still hidden`;
    find('#nv-cost').textContent = `${selected.out} out + 1 photo + ${selected.out} back = ${selected.total} units`;
    compare();
  }

  function compare() {
    const budget = Number(slider.value);
    const best = views.filter(v => v.total <= budget).sort((a,b) => b.gain-a.gain || a.total-b.total)[0];
    const margin = budget - selected.total;
    const units = amount => `${amount} unit${amount === 1 ? '' : 's'}`;
    find('#nv-units').textContent = units(budget);
    slider.setAttribute('aria-valuetext', units(budget));
    find('.nv-outcome').dataset.ok = String(margin >= 0);
    find('#nv-return').textContent = margin >= 0 ? `Return possible · ${units(margin)} left` :
      budget < selected.out + 1 ? `Photo out of reach · ${units(-margin)} short for the trip` :
      `Cannot return · ${units(-margin)} short`;
    find('#nv-best').textContent = !best ? 'Stay at base. Even the shortest trip needs 3 units.' :
      best === selected ? `${best.id} reveals the most new panels within budget.` :
      `Choose ${best.id} to see ${best.gain} new panels and get back to base.`;
  }
  for (const button of root.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      selected = views.find(v => v.id === (button.dataset.nv || button.dataset.stop));
      paint();
    });
  }
  slider.addEventListener('input', compare);
  paint();
})();
