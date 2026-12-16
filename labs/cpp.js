// Original interactive diagrams of the movement rule and a limited-area grid scan.
(() => {
  'use strict';
  const root = document.getElementById('lab');
  if (!root) return;
  root.innerHTML = `
  <style>
    #lab .c-mode {display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
    #lab .c-panel {display:grid;grid-template-columns:minmax(0,1.7fr) minmax(200px,1fr);background:#0e2347;color:#fff;align-items:center;border-radius:14px;overflow:hidden}
    #lab .c-grid {width:100%;min-width:0;height:auto;display:block;aspect-ratio:16/10;touch-action:manipulation}
    #lab .c-grid:focus-visible {outline:3px solid #fff;outline-offset:-4px}
    #lab .c-panel strong {color:#fff;display:block;font:600 clamp(17px,2vw,23px)/1.25 'Segoe UI',sans-serif}
    #lab .c-meter {padding:18px 7% 18px 4%;font-size:14px;color:#c0d6ff}
    #lab .c-row {display:flex;gap:6px;justify-content:space-between;align-items:center;margin-top:18px}
    #lab .c-value {font:bold 17px/1.2 Consolas,monospace;color:#95d3ff}
    #lab .c-rail {margin-top:5px;height:6px;background:#2b4979;border-radius:8px;overflow:hidden}
    #lab .c-fill {display:block;height:100%;background:#95d3ff;border-radius:8px}
    #lab .c-yellow {color:#ffb664}
    #lab .c-fill.c-yellow {background:#ffb664}
    #lab .c-equation {margin-top:18px;color:#dfebff;font:15px/1.4 Consolas,monospace}
    #lab [hidden] {display:none!important}
    #lab .c-time {display:flex;align-items:center;gap:12px;max-width:100%;font-size:14px;font-weight:600;flex:1 1 160px}
    #lab .c-time input {width:100%;min-width:36px;min-height:34px;accent-color:#2366de;cursor:pointer;padding:0;margin:0}
    #lab .c-actions {margin-top:14px}
    #lab .c-hint {margin-top:10px;line-height:1.55}
    #lab .c-mode button, #lab .c-actions button {min-height:40px}
    #lab .c-pad {display:flex;gap:6px}
    #lab .c-search .c-pad button {width:44px;min-height:44px;padding:0;font-size:21px;line-height:1}
    #lab .c-search [aria-disabled=true] {background:#eff4fc;color:#496186;border-color:#c3d3ec;cursor:default}
    @media(max-width:720px) {
      #lab .c-panel {grid-template-columns:minmax(0,1fr)}
      #lab .c-meter {padding:6px 20px 18px}
      #lab .c-row {margin-top:10px}
      #lab .c-equation {margin-top:12px}
      #lab .c-mode, #lab .c-actions {gap:6px}
      #lab .c-mode button, #lab .c-actions button {font-size:13px;padding-inline:10px}
    }
  </style>
  <div class="lab-controls c-mode" role="group" aria-label="Choose a game mechanic">
    <button type="button" data-game="0" aria-pressed="true">Sweeping Time · Speed</button>
    <button type="button" data-game="1" aria-pressed="false">ACS · Scan</button>
  </div>
  <div class="lab-stage c-panel">
    <canvas class="c-grid" width="960" height="600" role="img"></canvas>
    <div class="c-meter">
      <div class="c-race">
        <strong>Distance in tiles</strong>
        <div class="c-row"><span>→ Straight</span><span class="c-value"></span></div>
        <div class="c-rail"><i class="c-fill"></i></div>
        <div class="c-row"><span>↗ Diagonal</span><span class="c-value c-yellow"></span></div>
        <div class="c-rail"><i class="c-fill c-yellow"></i></div>
        <div class="c-equation"></div>
      </div>
      <div class="c-map" hidden>
        <strong>Find the hidden clues</strong>
        <div class="c-row"><span>Found</span><span class="c-value c-found"></span></div>
        <div class="c-row"><span>Scans left</span><span class="c-value c-left"></span></div>
        <div class="c-row" role="status" aria-atomic="true"><span>Scanner</span><span class="c-value c-ready"></span></div>
        <div class="c-hint">Tap a free tile or use the arrows. On the map, press Enter to scan the blue area.</div>
      </div>
    </div>
  </div>
  <div class="lab-controls c-actions c-speed" role="group" aria-label="Movement comparison">
    <button type="button" data-normal="0" aria-pressed="true">Raw input</button>
    <button type="button" data-normal="1" aria-pressed="false">Normalize</button>
    <button type="button" class="c-play">Replay</button>
    <label class="c-time">Time <input type="range" min="0" max="100" value="100"></label>
  </div>
  <div class="lab-controls c-actions c-search" hidden>
    <div class="c-pad" role="group" aria-label="Move one tile">
      <button type="button" data-move="ArrowLeft" aria-label="Move left">←</button>
      <button type="button" data-move="ArrowUp" aria-label="Move up">↑</button>
      <button type="button" data-move="ArrowDown" aria-label="Move down">↓</button>
      <button type="button" data-move="ArrowRight" aria-label="Move right">→</button>
    </div>
    <button type="button" class="c-scan">Scan 5 × 5</button>
    <button type="button" class="c-reset">Reset map</button>
  </div>
  <div class="lab-feedback c-result" role="status" aria-live="polite"></div>
  `;
  const one = s => root.querySelector(s);
  const all = s => Array.from(root.querySelectorAll(s));
  const stage = one('canvas'), g = stage.getContext('2d');
  if (!g) return;
  const values = all('.c-race .c-value'), bars = all('.c-fill');
  const time = one('input'), run = one('.c-play'), scan = one('.c-scan'), note = one('.c-result');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sky='#95d3ff', amber='#ffb664', white='#fff', ink='#081b3b', tile=60;
  const cols=16, rows=10, center=n=>n*tile+tile/2;
  let game=0, normalized=false, fraction=1, raf=0, last, timer=0;
  function rect(x,y,w,h,c){
    g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function line(x,y,X,Y,c,z=4){
    g.strokeStyle=c; g.lineWidth=z; g.beginPath(); g.moveTo(x,y); g.lineTo(X,Y); g.stroke();
  }
  function robot(x,y,accent,walk){
    const b=(a,f,w,h,c)=>rect(x+4*a,y+4*f,w*4,h*4,c);
    b(-7,5,14,2,ink);
    b(-4,3,3,3+walk,white); b(1,3,3,3-walk,white);
    b(-4,-1,8,5,accent); b(-6,0,2,3,white); b(4,0,2,3,white);
    b(-5,-7,10,6,white); b(-4,-6,8,4,ink);
    b(-2,-5,1,2,sky); b(2,-5,1,2,sky); b(-1,-9,2,2,accent);
  }
  function board(){
    g.clearRect(0,0,stage.width,stage.height);
    for(let x=0;x<cols;x++)for(let y=0;y<rows;y++)
      rect(tile*x+2,tile*y+2,56,56,(x+y)%2?'#1e3d6c':'#1b3764');
  }
  function plot(){
    board();
    const x=center(2), y=center(8), a=7*fraction, b=a/(normalized?Math.SQRT2:1);
    const straight=x+a*tile, diag=x+b*tile, high=y-b*tile;
    g.setLineDash([10,10]); g.strokeStyle='#7192c9'; g.lineWidth=3;
    g.beginPath(); g.arc(x,y,7*tile,-Math.PI/2,0); g.stroke();
    line(x,y,x+7*tile,y-7*tile,'#8da7d2',3); line(x,y,x+7*tile,y,'#8da7d2',3);
    if(!normalized)line(diag,high,diag,y,'#8da7d2',3);
    g.setLineDash([]);
    line(x,y,straight,y,sky,7); line(x,y,diag,high,amber,7);
    rect(x-7,y-7,14,14,white);
    const gait=fraction<1?Math.round(Math.sin(fraction*45)):0;
    robot(straight,y,sky,gait); robot(diag,high,amber,-gait);
    [a,b*Math.SQRT2].forEach((n,i)=>{
      values[i].textContent=n.toFixed(2);
      bars[i].style.width=(100*n/(7*Math.SQRT2))+'%';
    });
    time.value=Math.round(fraction*100);
    const message='Straight movement covers '+values[0].textContent+' tiles. Diagonal movement covers '+values[1].textContent+' tiles.';
    time.setAttribute('aria-valuetext',time.value+'% of the interval. '+message);
    stage.setAttribute('aria-label',message);
  }
  function stop(){
    cancelAnimationFrame(raf); raf=0; last=null;
    run.textContent=fraction>=1?'Replay':'Play';
  }
  function tick(now){
    if(last!=null)fraction=Math.min(1,fraction+Math.min(80,now-last)/2200);
    last=now; plot();
    if(fraction>=1)stop();else raf=requestAnimationFrame(tick);
  }
  function play(){
    if(fraction>=1)fraction=0;
    run.textContent='Pause'; raf=requestAnimationFrame(tick);
  }
  function compare(auto=false){
    fraction=1; stop();
    one('.c-equation').textContent=normalized?'(1, 1) / √2  →  1.00×':'(1, 1)  →  1.41×';
    note.textContent=normalized
      ? 'Dividing both components by √2 keeps the speed constant. Both robots reach the dashed arc in the same time.'
      : 'Press Normalize to remove the 41% speed advantage. With raw input, a diagonal step moves one tile on each axis.';
    all('[data-normal]').forEach((el,i)=>el.setAttribute('aria-pressed',String(Boolean(i)===normalized)));
    if(auto&&!reduced.matches)play();
    plot();
  }
  // A small test map illustrates the rules. Its layout and limits are examples.
  const walls=new Set([17,18,19,35,51,40,41,42,43,59,75,92,93,94,102,118,134,129,130,113,87,88,89,121,122,123,139]);
  const clues=[84,45,119], found=new Set();
  const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const pad=all('[data-move]'), status=one('.c-ready');
  let px=3,py=4,left=5,ready=true;
  const finished=()=>!left||found.size===clues.length;
  function map(){
    board();
    const x0=Math.max(px-2,0),y0=Math.max(py-2,0);
    const w=Math.min(px+3,cols)-x0,h=Math.min(py+3,rows)-y0;
    for(let x=x0;x<x0+w;x++)for(let y=y0;y<y0+h;y++)rect(x*tile+2,y*tile+2,56,56,'#2c5bab');
    for(const n of walls){
      const x=(n%cols)*tile, y=Math.floor(n/cols)*tile;
      rect(x+2,y+3,56,55,'#4a6796'); rect(x+2,y+3,56,42,'#7292bf');rect(x+2,y+3,56,5,'#a9cafa');
    }
    g.strokeStyle=ready?sky:amber;g.lineWidth=5;g.strokeRect(x0*tile+3,y0*tile+3,w*tile-6,h*tile-6);
    for(const n of found){
      const x=center(n%cols),y=center(Math.floor(n/cols));
      g.save(); g.translate(x,y); g.rotate(Math.PI/4);
      rect(-15,-15,30,30,amber);rect(-11,-11,13,13,'#ffe7b7');g.restore();
    }
    robot(center(px),center(py),amber,0);
    one('.c-found').textContent=found.size+' / '+clues.length;
    one('.c-left').textContent=left;
    const state=found.size===clues.length?'Done':!left?'Empty':ready?'Ready':'Cooling';
    if(status.textContent!==state)status.textContent=state;
    // Keep focus on Scan during the brief cooldown and on the last move.
    scan.setAttribute('aria-disabled',String(!ready||finished()));
    pad.forEach(btn=>btn.setAttribute('aria-disabled',String(finished())));
    stage.setAttribute('aria-label','Search grid, 16 columns by 10 rows. Column '+(px+1)+', row '+(py+1)+'. '+found.size+' of 3 clues found. '+left+' scans left. '+(finished()?'Reset to try again.':'Use arrow keys to move and Enter to scan.'));
  }
  function startMap(){
    clearTimeout(timer); px=3;py=4;left=5;ready=true;found.clear();
    note.textContent='Start with a scan, then explore the upper right and lower center. This example gives you five scans to find three clues.';
    map();
  }
  function move(x,y){
    if(!game||finished())return;
    if(x<0||y<0||x>=cols||y>=rows){note.textContent='Edge of the map. Try a different direction.';return}
    if(walls.has(y*cols+x)){note.textContent='A wall blocks that tile. Try a different direction.';return}
    px=x;py=y;map();
    note.textContent='Column '+(x+1)+', row '+(y+1)+'. The scanner reaches up to two tiles in each direction.';
  }
  scan.onclick=()=>{
    if(!game||!ready||finished())return;
    const before=found.size;
    for(const n of clues)if(Math.abs(n%cols-px)<=2&&Math.abs(Math.floor(n/cols)-py)<=2)found.add(n);
    left--; ready=false;map();
    note.textContent=found.size===clues.length?'All three clues found. The scanner only revealed clues inside its 5 × 5 area.'
      :!left?'No scans left. Reset to try another route.'
      :(found.size>before?'Clue found. The gold diamond marks its location. ':'No new clues here. Try another area. ')+left+(left===1?' scan left.':' scans left.');
    if(!finished())timer=setTimeout(()=>{ready=true;if(game)map()},1100);
  };
  one('.c-reset').onclick=startMap;
  stage.onclick=e=>{
    const r=stage.getBoundingClientRect();
    move(Math.floor((e.clientX-r.left)*cols/r.width),Math.floor((e.clientY-r.top)*rows/r.height));
  };
  function step(key){
    const [x,y]=arrows[key];move(px+x,py+y);
  }
  pad.forEach(btn=>btn.onclick=()=>step(btn.dataset.move));
  stage.onkeydown=e=>{
    if(!game||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)scan.click()}
    else if(arrows[e.key]){e.preventDefault();step(e.key)}
  };
  const question=document.getElementById('challenge'), guide=document.querySelector('#interactive .guide');
  const original=[question.textContent,guide.textContent];
  function switchGame(index){
    if(index===game)return;
    game=index;stop();clearTimeout(timer);
    question.textContent=game?'Which clues are within reach?':original[0];
    guide.textContent=game?'Scan the highlighted area, then move to a new tile and wait for the scanner to recharge. Can you find all three clues before the scans run out?':original[1];
    all('[data-game]').forEach((el,i)=>el.setAttribute('aria-pressed',String(game===i)));
    one('.c-race').hidden=one('.c-speed').hidden=!!game;
    one('.c-map').hidden=one('.c-search').hidden=!game;
    stage.tabIndex=game?0:-1;stage.style.cursor=game?'crosshair':'default';
    stage.setAttribute('role',game?'application':'img');
    if(game)startMap();else compare();
  }
  all('[data-game]').forEach((el,i)=>el.onclick=()=>switchGame(i));
  all('[data-normal]').forEach((el,i)=>el.onclick=()=>{normalized=Boolean(i);compare(true)});
  run.onclick=()=>raf?stop():play();
  time.oninput=()=>{fraction=Number(time.value)/100;stop();plot()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(stage);
  reduced.addEventListener?.('change',()=>{if(reduced.matches&&raf)stop()});
  function fromAnchor(){
    if(location.hash==='#acs')switchGame(1);
    if(location.hash==='#sweeping-time')switchGame(0);
  }
  window.addEventListener('hashchange',fromAnchor);
  compare();fromAnchor();
})();
