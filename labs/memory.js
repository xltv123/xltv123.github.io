(() => {
  'use strict';
  const imageFolder = new URL('.', document.currentScript.src).href;
  const root = document.getElementById('lab');
  if (!root) return;

  // Windows into the original study figures, in image pixels. Cropping is
  // done in the browser so the two source photographs remain unmodified.
  const photos = {
    apple: {
      width: 1504, top: 53, w: 456, h: 512,
      frames: [
        [29, 'The original red apple, seen from the right.'],
        [519, 'The front of the same apple on the next visit. Its skin looks intact.'],
        [1014, 'The back of the apple on the second visit. A bite is missing at lower left.']
      ]
    },
    bottle: {
      width: 746, top: 89, w: 138, h: 155,
      frames: [
        [26, 'The bottle with a gray cap in place.'],
        [191, 'The uncapped bottle with its threads visible.'],
        [389, 'The same bottle in dimmer light, with the cap on again.'],
        [566, 'The bottle in dimmer light, with the cap removed again.']
      ]
    }
  };

  root.innerHTML = `
    <style>
      #lab .om {container-type:inline-size;color:#102854;--om-accent:#2366de}
      #lab .om [hidden] {display:none!important}
      #lab .om .lab-controls {gap:8px;margin:0}
      #lab .om button {min-height:44px;line-height:1.25;padding:9px 12px;font-size:14px;font-weight:600}
      #lab .om button:focus-visible {outline:3px solid #2366de;outline-offset:3px}
      #lab .om .om-switch {margin-bottom:14px}
      #lab .om .om-switch button {display:inline-flex;align-items:center;justify-content:center;gap:8px}
      #lab .om .om-switch svg {width:19px;height:21px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
      #lab .om .om-panel {display:grid;grid-template-columns:minmax(0,1.55fr) minmax(248px,1fr);
        align-items:center;gap:clamp(20px,3.5cqw,38px);padding:clamp(14px,2.5cqw,28px);
        background:linear-gradient(125deg,#fff,#f4f8ff);border:1px solid #d7e4fa;border-radius:15px}
      #lab .om-pair {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(8px,1.7cqw,17px);align-items:start}
      #lab .om-pair figure {margin:0;min-width:0}
      #lab .om-pair figcaption {display:flex;justify-content:space-between;align-items:baseline;gap:2px 7px;
        flex-wrap:wrap;margin:9px 0 0;font-size:14px;line-height:1.35;color:#435977}
      #lab .om-pair figcaption strong {color:#102854;font-size:15px}
      #lab .om-frame {position:relative;overflow:hidden;isolation:isolate;border-radius:10px;
        background:#e2eafb;box-shadow:0 4px 12px #17346614;aspect-ratio:456/512}
      #lab .om-frame img {position:absolute;display:block;max-width:none;height:auto;user-select:none;pointer-events:none}
      #lab .om-ring {position:absolute;left:14%;top:64%;width:29%;aspect-ratio:1;border-radius:50%;
        border:3px solid #ffb14b;box-shadow:0 0 0 1px #6e300f69,inset 0 0 0 1px #6e300f69}
      #lab .om-text {min-width:0}
      #lab .om-kicker {display:block;font-size:12px;font-weight:700;letter-spacing:.085em;text-transform:uppercase;color:#2056b1}
      #lab .om-title {display:block;font-size:clamp(20px,2.7cqw,26px);line-height:1.19;letter-spacing:-.025em;
        margin:5px 0 10px;text-wrap:balance}
      #lab .om-copy {display:block;color:#425673;font-size:15px;line-height:1.5}
      #lab .om .om-choices {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:16px}
      #lab .om .om-choices button {padding-inline:5px}
      #lab .om .om-choices .om-wide {grid-column:1/-1}
      #lab .om .om-quiet {border:0;background:none;color:#1955b7;text-align:left;padding:10px 3px}
      #lab .om .om-references {margin:6px 0 0}
      #lab .om .om-visits {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:6px 0 18px}
      #lab .om .om-visits button {padding-inline:4px}
      #lab .om .om-status {display:block;margin-top:15px;font-size:15px;line-height:1.5}
      #lab .om-status strong {color:#102854}
      @container (max-width:675px) {
        #lab .om .om-panel {grid-template-columns:minmax(0,1fr);gap:22px}
        #lab .om-pair {width:min(100%,440px);margin:auto}
        #lab .om .om-switch {display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
        #lab .om .om-switch button {padding:8px;gap:5px}
      }
      @container (max-width:385px) {
        #lab .om .om-switch button {font-size:13px}
        #lab .om .om-switch svg {display:none}
        #lab .om .om-panel {padding:12px}
        #lab .om-pair figcaption {display:grid;font-size:13px}
        #lab .om-pair figcaption strong {font-size:14px}
        #lab .om .om-choices button {font-size:13px}
        #lab .om-ring {border-width:2px}
      }
      @media (prefers-reduced-motion:no-preference) {
        #lab .om-frame img {animation:om-appear .26s ease-out}
        #lab .om-ring {animation:om-ring .45s ease-out}
        @keyframes om-appear {from {opacity:.5;transform:translateY(3px)}}
        @keyframes om-ring {from {opacity:0;transform:scale(1.55)}}
      }
    </style>
    <div class="om">
      <div class="lab-controls om-switch" role="group" aria-label="Choose an experiment">
        <button type="button" data-mode="apple" aria-pressed="true">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8C5 4 2 10 4 16s4 6 8 5c4 1 6 1 8-5s-1-12-8-8Z M12 8c0-3-1-4-3-5M12 6c3 0 5-1 6-5-4 0-6 2-6 5Z"/></svg>
          Apple challenge
        </button>
        <button type="button" data-mode="bottle" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M10 6v2c0 2-4 2-4 6v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6c0-4-4-4-4-6V6M6 14h12M6 18h12"/></svg>
          Bottle timeline
        </button>
      </div>
      <div class="lab-stage om-panel">
        <div class="om-pair">
          <figure id="om-left"></figure>
          <figure id="om-right"></figure>
        </div>
        <div class="om-text">
          <div id="om-guess">
            <span class="om-kicker">Two visits</span>
            <strong class="om-title" id="om-question">Has the apple changed?</strong>
            <span class="om-copy">Judge the front view first. Your choice reveals the other side.</span>
            <div class="lab-controls om-choices" role="group" aria-labelledby="om-question">
              <button type="button" data-vote="Changed">Changed</button>
              <button type="button" data-vote="Unchanged">Unchanged</button>
              <button type="button" data-vote="Unsure" class="om-wide">I need another view</button>
            </div>
          </div>
          <div id="om-reveal" hidden>
            <span id="om-vote" class="om-kicker"></span>
            <strong class="om-title" id="om-finding"></strong>
            <span class="om-copy">Switch between the two views from the same visit.</span>
            <div class="lab-controls om-choices" role="group" aria-label="View from visit 2">
              <button type="button" data-view="front">Front</button>
              <button type="button" data-view="back">Back</button>
            </div>
            <button type="button" class="om-quiet" id="om-reset">Try again</button>
          </div>
          <div id="om-bottle" hidden>
            <span class="om-kicker" id="om-visit-label">Current visit</span>
            <div class="lab-controls om-visits" role="group" aria-labelledby="om-visit-label">
              <button type="button" data-visit="2">Visit 2</button>
              <button type="button" data-visit="3">Visit 3</button>
              <button type="button" data-visit="4">Visit 4</button>
            </div>
            <span class="om-kicker" id="om-ref-label">Compare with</span>
            <div class="lab-controls om-choices om-references" role="group" aria-labelledby="om-ref-label">
              <button type="button" data-ref="fixed">First visit</button>
              <button type="button" data-ref="latest">Latest state</button>
            </div>
          </div>
        </div>
      </div>
      <div class="lab-feedback om-status" role="status" aria-atomic="true"></div>
    </div>
  `;

  const find = selector => root.querySelector(selector);
  let mode = 'apple';
  let vote = '';
  let view = 'front';
  let visit = 3;
  let reference = 'fixed';

  function showFrame(side, index, title, detail) {
    const slot = find('#om-' + side);
    const key = [mode, index, title, detail].join('-');
    if (slot.dataset.frame === key) return;
    slot.dataset.frame = key;
    const {width, top, w, h, frames} = photos[mode];
    const [left, alt] = frames[index];
    const marked = mode === 'apple' && index === 2;
    slot.innerHTML = `
      <div class="om-frame" style="aspect-ratio:${w}/${h}">
        <img src="${imageFolder}memory-${mode}.jpg" alt="${alt}" draggable="false"
          style="width:${width*100/w}%;left:${-left*100/w}%;top:${-top*100/h}%">
        ${marked ? '<span class="om-ring" aria-hidden="true"></span>' : ''}
      </div>
      <figcaption><strong>${title}</strong><span>${detail}</span></figcaption>
    `;
  }

  function showApple() {
    showFrame('left', 0, 'Visit 1', 'Original');
    showFrame('right', view === 'back' ? 2 : 1, 'Visit 2', view === 'back' ? 'Back' : 'Front');
    if (!vote) return '<strong>One object, two angles.</strong> Look for a change in the apple itself, even though the camera moved.';
    find('#om-vote').textContent = 'Your call · ' + vote;
    find('#om-finding').textContent = view === 'back' ? 'A bite is missing.' : 'The front hides the bite.';
    const outcome = {
      Changed: 'The back view confirms your choice.',
      Unchanged: 'The system made the same call and missed the bite.',
      Unsure: 'That extra view reveals the bite the system missed.'
    };
    return '<strong>' + outcome[vote] + '</strong> The system marked the front view unchanged and reused that decision for the whole visit. It recorded six of seven real changes in the development set.';
  }

  function showBottle() {
    const fixed = reference === 'fixed';
    const prior = fixed ? 1 : visit - 1;
    const cap = n => n % 2 ? 'Cap on' : 'Cap off';
    showFrame('left', prior - 1, 'Visit ' + prior, cap(prior));
    showFrame('right', visit - 1, 'Visit ' + visit, cap(visit));
    if (visit === 2) return '<strong>The cap came off.</strong> Both choices use visit 1 as the reference. Try visit 3 to see when the two approaches diverge.';
    if (visit === 3 && fixed) return '<strong>The first photo hides a change.</strong> Both photos show the cap on. Choose “Latest state” to see what happened between visits 2 and 3.';
    if (visit === 3) return '<strong>The cap went back on.</strong> The latest confirmed photo shows the open bottle at visit 2. Comparing against that photo catches the change the first photo missed.';
    return fixed
      ? '<strong>The cap is off.</strong> Visit 1 shows a closed bottle. Compare with the latest state to see when the cap came off again.'
      : '<strong>The cap came off again.</strong> The bottle was closed at visit 3 and open at visit 4. Keeping the most recent confirmed state lets the system follow each change.';
  }

  function update() {
    find('#om-guess').hidden = mode !== 'apple' || !!vote;
    find('#om-reveal').hidden = mode !== 'apple' || !vote;
    find('#om-bottle').hidden = mode !== 'bottle';
    const state = {mode, view, visit, ref:reference};
    for (const key of Object.keys(state)) {
      root.querySelectorAll('[data-' + key + ']').forEach(button => {
        button.setAttribute('aria-pressed', String(state[key]) === button.dataset[key] ? 'true' : 'false');
      });
    }
    find('.om-status').innerHTML = mode === 'apple' ? showApple() : showBottle();
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('.om button');
    if (!button) return;
    const action = button.dataset;
    let focus;
    if (action.mode) mode = action.mode;
    else if (action.vote) {
      vote = action.vote;
      view = 'back';
      focus = '[data-view="back"]';
    } else if (action.view) view = action.view;
    else if (action.visit) visit = Number(action.visit);
    else if (action.ref) reference = action.ref;
    else if (button.id === 'om-reset') {
      vote = '';
      view = 'front';
      focus = '[data-vote="Changed"]';
    }
    update();
    if (focus) find(focus).focus({preventScroll:true});
  });

  update();
})();

