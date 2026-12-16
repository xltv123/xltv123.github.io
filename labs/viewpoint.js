(() => {
  'use strict';
  const root = document.getElementById('viewpoint-lab');
  if (!root) return;

  root.innerHTML = `
    <style>
      #viewpoint-lab {container-type:inline-size;color:#102854}
      #viewpoint-lab .vp-frame {display:grid;grid-template-columns:1.12fr 1fr;align-items:center;
        border:1px solid #d3e1f5;border-radius:16px;overflow:hidden;background:#fff}
      #viewpoint-lab .vp-stage {display:grid;place-items:center;position:relative;align-self:stretch;
        background:radial-gradient(ellipse at 38% 20%,#fff 3%,#eff5ff 54%,#d9e7ff 100%);
        cursor:grab;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none;isolation:isolate}
      #viewpoint-lab .vp-stage[data-drag] {cursor:grabbing}
      #viewpoint-lab .vp-space {position:relative;width:min(100%,342px);aspect-ratio:1;margin:0 auto 19px}
      #viewpoint-lab .vp-space:before {content:'';position:absolute;top:77%;height:15%;left:15%;width:76%;
        background:radial-gradient(ellipse closest-side,#40142d55,#4f355923 56%,transparent)}
      #viewpoint-lab .vp-space:after {content:'';position:absolute;left:4%;width:92%;height:18%;top:74%;
        border:1px solid #779bd076;border-radius:50%;box-sizing:border-box}
      #viewpoint-lab canvas {position:absolute;inset:0;display:block;width:100%;height:100%;z-index:1}
      #viewpoint-lab .vp-hint {display:flex;align-items:center;justify-content:center;gap:6px;
        position:absolute;bottom:9px;font-size:13px;font-weight:550;color:#31568d;line-height:1.4}
      #viewpoint-lab .vp-body {padding:clamp(16px,3.1cqw,34px);min-width:0}
      #viewpoint-lab .vp-overline {font-size:12px;letter-spacing:.09em;text-transform:uppercase;
        font-weight:700;line-height:1.4;color:#215bb6}
      #viewpoint-lab .vp-title {display:block;line-height:1.15;font-size:clamp(22px,3cqw,28px);
        margin:5px 0 9px;letter-spacing:-.027em}
      #viewpoint-lab .vp-copy {display:block;font-size:15px;line-height:1.5;color:#435876;min-height:4.5em}
      #viewpoint-lab .vp-label {display:flex;align-items:baseline;justify-content:space-between;gap:8px;
        font-size:15px;font-weight:600;margin-top:18px;padding-top:13px;border-top:1px solid #dfebfb}
      #viewpoint-lab .vp-value {font:600 18px/1.3 var(--mono,monospace);color:#194fae}
      #viewpoint-lab input {display:block;width:100%;height:38px;padding:0;margin:0;border:0;
        cursor:pointer;accent-color:#1d5bc5}
      #viewpoint-lab .lab-controls {display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:1px 0 0}
      #viewpoint-lab button {padding:8px 4px;min-width:0;min-height:44px;font-size:14px}
      #viewpoint-lab :is(input,button):focus-visible {outline:3px solid #2766d5;outline-offset:3px}
      #viewpoint-lab .vp-note {display:block;font-size:13px;line-height:1.5;margin-top:10px;color:#526681}
      @container (max-width:680px) {
        #viewpoint-lab .vp-frame {grid-template-columns:minmax(0,1fr)}
        #viewpoint-lab .vp-space {width:min(100%,273px)}
        #viewpoint-lab .vp-copy {min-height:3em}
      }
      @container (max-width:312px) {
        #viewpoint-lab .vp-body {padding:14px}
        #viewpoint-lab button {font-size:13px}
        #viewpoint-lab .lab-controls {gap:4px}
      }
      @container (max-width:245px) {
        #viewpoint-lab .lab-controls {grid-template-columns:1fr 1fr}
      }
    </style>
    <div class="vp-frame">
      <div class="vp-stage">
        <div class="vp-space">
          <canvas width="500" height="500" role="img" aria-label="A 3D apple with a bite on the back."></canvas>
        </div>
        <span class="vp-hint" aria-hidden="true">
          <svg width="24" height="14" viewBox="0 0 24 14" fill="none" stroke="currentColor"
            stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">
            <path d="m5 3-4 4 4 4M1 7h22m-4-4 4 4-4 4"/>
          </svg> Drag to turn
        </span>
      </div>
      <div class="vp-body">
        <span class="vp-overline">One apple · One visit</span>
        <div aria-live="polite" aria-atomic="true">
          <strong class="vp-title"></strong>
          <span class="vp-copy"></span>
        </div>
        <label for="vp-angle" class="vp-label">Camera angle <span class="vp-value" aria-hidden="true"></span></label>
        <input type="range" min="0" max="360" step="1" value="0" id="vp-angle" aria-describedby="vp-note">
        <div class="lab-controls" role="group" aria-label="Camera positions">
          <button type="button" data-angle="0">Front</button>
          <button type="button" data-angle="90">Right</button>
          <button type="button" data-angle="180">Back</button>
          <button type="button" data-angle="270">Left</button>
        </div>
      </div>
    </div>
    <span class="vp-note" id="vp-note">Illustrative 3D model. The camera angles are simulated for this example.</span>`;

  const find = selector => root.querySelector(selector);
  const canvas = find('canvas');
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) {
    root.textContent = 'The front photo hides the bite. Compare it with the back view in the apple example above.';
    return;
  }
  const stage = find('.vp-stage');
  const slider = find('#vp-angle');
  const presets = root.querySelectorAll('button[data-angle]');
  const size = canvas.width;
  const pixels = ctx.createImageData(size, size);
  const depth = new Float32Array(size * size);
  const flesh = new Uint8Array(size * size);
  const {sin, cos, exp, PI, max, min, abs} = Math;
  const tau = 2 * PI;
  const vertices = [], faces = [];

  // A parametric mesh stores position, albedo, material and ambient occlusion.
  // Positions and normals stay in object space while the camera moves.
  function surface(cols, rows, point, closed = true) {
    const offset = vertices.length, stride = cols + 1;
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const k = vertices.length;
        vertices.push(point(i / cols, j / rows));
        if (i && j) faces.push(k - stride - 1, k - stride, k, k - stride - 1, k, k - 1);
      }
    }
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const k = offset + j * stride + i;
        const a = vertices[i ? k - 1 : closed ? k + cols - 1 : k];
        const b = vertices[i < cols ? k + 1 : closed ? k - cols + 1 : k];
        const c = vertices[j ? k - stride : k];
        const d = vertices[j < rows ? k + stride : k];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const len = Math.hypot(nx, ny, nz) || 1;
        vertices[k].push(nx / len, ny / len, nz / len);
      }
    }
  }

  // Broad shoulders, five shallow lobes and a recessed stem socket.
  // The bite removes volume. Its scalloped edge and concave interior are
  // part of the same connected surface as the peel.
  // Concentrate the triangles around the cavity to resolve the thin rim.
  function densify(x, center, span) {
    const a = center - span, b = center + span;
    if (x < a) return x * (a + span / 2) / a;
    if (x > b) return 1 - (1 - x) * (1 - b + span / 2) / (1 - b);
    return center + (x - center) * .5;
  }
  surface(180, 102, (u, v) => {
    const a = densify(u, 2.66 / tau, .19) * tau;
    const phi = (densify(v, .387, .28) - .5) * PI;
    const h = sin(phi), w = cos(phi), lobes = cos(5 * a + .28 * h);
    const socket = exp(-12 * w * w);
    const x = (a - 2.66) / .49, y = (h + .31) / .365;
    const rim = x * x + y * y * (1 + .13 * sin(12 * x + y)) + .055 * sin(8 * y) * x;
    const hollow = max(0, 1 - rim);
    const cut = .29 * hollow ** .8;
    const radius = w * (1 + .127 * h + .07 * h * h + (.012 + .024 * h * h) * lobes) - cut;
    const height = .926 * h - socket * (h > 0 ? .32 : -.142)
      + .034 * w * h * lobes + .017 * w * sin(a);
    const xyz = [radius * sin(a), height, radius * cos(a)];
    const seed = sin(219 * sin(a) + 43 * cos(a) + 107 * h) * 8375.21;
    const grain = (seed - Math.floor(seed)) * 2 - 1;
    if (rim < 1.05) {
      const fibre = .5 * sin(38 * x + 4 * y) + grain;
      return [...xyz, 255, 220 + 10 * fibre, 143 + 10 * fibre, 1, 1 - .17 * hollow];
    }
    const t = a + h * .07 + .019 * sin(8 * h + 3 * a);
    const stripes = .55 * sin(9 * t) + .23 * sin(31 * t) + .15 * cos(64 * t) + .07 * sin(86 * t);
    const honey = max(0, .36 + .42 * sin(3 * t - .25) + .32 * stripes + .34 * h) ** 2;
    const spot = 45 * max(0, cos(49 * t + 2 * sin(56 * h))
      * cos(55 * h + 3 * sin(27 * t))) ** 14;
    return [...xyz, 218 + 17 * stripes + 25 * honey + spot,
      33 + 78 * honey + 6 * grain + spot, 36 + 6 * grain + 6 * honey + spot, 0, 1 - .6 * socket];
  });

  surface(18, 17, (u, v) => {
    const a = u * tau, r = (.042 - .014 * v) * (v === 1 ? .001 : 1);
    const grain = 10 * sin(7 * a + v) + 17 * sin(4 * a);
    return [.19 * v * v + r * sin(a), .565 + .6 * v, -.053 * v + r * cos(a),
      110 + grain, 67 + grain, 34 + grain, 2, .7 + .3 * v];
  });
  // A folded, amber leaf with a central vein.
  surface(32, 38, (u, v) => {
    const s = u * 2 - 1, w = sin(PI * v) ** .85;
    const vein = abs(s) < .04 ? 38 : 8 * cos(36 * v - 4 * abs(s));
    return [.106 - .71 * v, 1.006 + .108 * sin(PI * v) + .063 * v + w * (.112 * s + .055 * abs(s)),
      -.039 + .18 * w * s + .24 * v, 213 + vein, 123 + 30 * v + vein, 34 + vein, 3, 1];
  }, false);

  const projected = new Float32Array(vertices.length * 7);
  const pitch = .225, up = sin(pitch), flat = cos(pitch);
  function project(angle) {
    const ca = cos(angle), sa = sin(angle);
    for (let i = 0, p = 0; i < vertices.length; i++, p += 7) {
      const v = vertices[i];
      const forward = v[0] * sa + v[2] * ca;
      projected[p] = size * (.5 + .365 * (v[0] * ca - v[2] * sa));
      projected[p + 1] = size * (.534 - .365 * (v[1] * flat - forward * up));
      projected[p + 2] = forward * flat + v[1] * up;
      const nz0 = v[8] * sa + v[10] * ca;
      const flip = v[6] === 3 && nz0 * flat + v[9] * up < 0 ? -1 : 1;
      const nx = (v[8] * ca - v[10] * sa) * flip;
      const ny = (v[9] * flat - nz0 * up) * flip;
      const nz = (nz0 * flat + v[9] * up) * flip;
      const key = max(0, -.5 * nx + .65 * ny + .572 * nz);
      const edge = max(0, .83 * nx + .44 * ny - .34 * nz);
      const light = ((v[6] === 3 ? .67 : .52) + .61 * key + .3 * edge) * v[7];
      const spec = max(0, -.282 * nx + .367 * ny + .887 * nz);
      const shine = v[6] === 0 ? 117 * spec ** 135 + 35 * spec ** 18 + 56 * edge ** 9 : 0;
      projected[p + 3] = light * v[3] + shine;
      projected[p + 4] = light * v[4] + shine;
      projected[p + 5] = light * v[5] + shine + 11 * (1 - key);
      projected[p + 6] = v[6] === 1 ? 1 : 0;
    }
  }

  // Software rasterization keeps the model usable offline without WebGL.
  // The closest triangle owns both the displayed pixel and its evidence bit.
  function draw(angle) {
    project(angle * PI / 180);
    const img = pixels.data, q = projected;
    img.fill(0);
    depth.fill(-Infinity);
    flesh.fill(0);
    for (let t = 0; t < faces.length; t += 3) {
      const i = 7 * faces[t], j = 7 * faces[t + 1], k = 7 * faces[t + 2];
      const x0 = q[i], y0 = q[i + 1];
      const ax = q[j] - x0, ay = q[j + 1] - y0, bx = q[k] - x0, by = q[k + 1] - y0;
      const det = ax * by - ay * bx;
      if (abs(det) < 1e-7) continue;
      const x1 = max(0, Math.ceil(min(x0, q[j], q[k]))), x2 = min(size - 1, Math.floor(max(x0, q[j], q[k])));
      const y1 = max(0, Math.ceil(min(y0, q[j + 1], q[k + 1]))), y2 = min(size - 1, Math.floor(max(y0, q[j + 1], q[k + 1])));
      for (let y = y1; y <= y2; y++) {
        for (let x = x1, p = y * size + x1; x <= x2; x++, p++) {
          const b = ((x - x0) * by - (y - y0) * bx) / det;
          const c = ((y - y0) * ax - (x - x0) * ay) / det;
          const a = 1 - b - c;
          if (a < -1e-6 || b < -1e-6 || c < -1e-6) continue;
          const z = a * q[i + 2] + b * q[j + 2] + c * q[k + 2];
          if (z <= depth[p]) continue;
          depth[p] = z;
          const px = p * 4;
          img[px] = a * q[i + 3] + b * q[j + 3] + c * q[k + 3];
          img[px + 1] = a * q[i + 4] + b * q[j + 4] + c * q[k + 4];
          img[px + 2] = a * q[i + 5] + b * q[j + 5] + c * q[k + 5];
          img[px + 3] = 255;
          flesh[p] = a * q[i + 6] + b * q[j + 6] + c * q[k + 6] >= .5 ? 1 : 0;
        }
      }
    }
    ctx.putImageData(pixels, 0, 0);
    let visible = 0;
    for (let p = 0; p < flesh.length; p++) visible += flesh[p];
    return visible;
  }

  const states = [
    ['The bite is hidden', 'The skin facing the camera looks intact. Choose Back to check the surface hidden behind it.'],
    ['A glimpse of the bite', 'Part of the pale flesh comes into view. Turn toward the back for a clearer look.'],
    ['The bite is visible', 'The pale hollow reveals the change. Reusing the first view’s verdict for the entire visit would miss it.']
  ];
  let current = -1, pending = false;
  function update() {
    pending = false;
    const angle = Number(slider.value);
    const count = draw(angle);
    const state = count < 35 ? 0 : count < 5700 ? 1 : 2;
    if (state !== current) {
      find('.vp-title').textContent = states[state][0];
      find('.vp-copy').textContent = states[state][1];
      current = state;
    }
    find('.vp-value').textContent = angle + '°';
    slider.setAttribute('aria-valuetext', angle + ' degrees. ' + states[state][0] + '.');
    canvas.setAttribute('aria-label', 'Apple model at ' + angle + ' degrees. ' + states[state][0] + '.');
    for (const btn of presets) btn.setAttribute('aria-pressed', String(angle % 360 === Number(btn.dataset.angle)));
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }
  slider.addEventListener('input', schedule);
  for (const btn of presets) btn.addEventListener('click', () => {
    slider.value = btn.dataset.angle;
    schedule();
  });
  let drag = null;
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = {x:event.clientX, angle:Number(slider.value), id:event.pointerId};
    stage.setPointerCapture(event.pointerId);
    stage.dataset.drag = 'true';
  });
  stage.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const delta = Math.round((drag.x - event.clientX) * 270 / canvas.clientWidth);
    slider.value = String(((drag.angle + delta) % 360 + 360) % 360);
    schedule();
  });
  stage.addEventListener('lostpointercapture', () => {
    drag = null;
    delete stage.dataset.drag;
  });
  update();
})();
