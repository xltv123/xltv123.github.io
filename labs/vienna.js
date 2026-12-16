// Original pixel-art scene. Each layer is drawn in its own coordinate space.
(() => {
  'use strict';
  const root=document.getElementById('lab');
  if(!root)return;
  root.innerHTML=`
  <style>
    #lab .v-window {overflow:hidden;position:relative;border-radius:12px;background:#bfdcff}
    #lab .v-window canvas {width:100%;height:auto;display:block;image-rendering:pixelated}
    #lab .v-stack {display:flex;justify-content:space-between;align-items:center;gap:9px 18px;flex-wrap:wrap;margin-top:14px}
    #lab .v-stack .lab-controls {gap:6px;margin:0;padding:0}
    #lab .v-stack button {min-height:40px;font-size:14px;padding-inline:12px}
    #lab .v-stack [data-plane]::before {content:"";display:inline-block;width:8px;height:8px;border:1px solid currentColor;margin-right:7px;border-radius:2px}
    #lab .v-stack [aria-pressed=true][data-plane]::before {background:currentColor}
    #lab .v-stack .v-play {min-width:72px}
    #lab .v-slider {display:flex;align-items:center;font-size:14px;font-weight:600;gap:14px;flex-wrap:wrap;margin-top:10px;color:#223f6c}
    #lab .v-slider input {flex:1 1 108px;height:36px;min-width:60px;accent-color:#2366de;padding:0;margin:0;cursor:pointer}
    #lab .v-offsets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:10px;background:#eff5ff;color:#38537d;font-size:14px;border-radius:10px;overflow:hidden}
    #lab .v-offsets span{text-align:center;min-width:0;padding:11px 3px}
    #lab .v-offsets span+span{border-left:1px solid #cfdef7}
    #lab .v-offsets b{display:block;font-variant-numeric:tabular-nums;font-size:18px;color:#154da3}
    #lab .v-tests{margin-top:6px}
    @media(max-width:440px){#lab .v-offsets{font-size:12px}#lab .v-offsets b{font-size:15px}}
    @media(max-width:580px) {
      #lab .v-stack button {font-size:13px;padding-inline:10px}
      #lab .v-window canvas {width:100%;aspect-ratio:456/271;object-fit:cover}
    }
  </style>
  <div class="lab-stage v-window"><canvas width="456" height="174" role="img" aria-label="A Vienna street in pixel art"></canvas></div>
  <div class="v-stack">
    <div class="lab-controls" role="group" aria-label="Scene layers">
      <button type="button" data-plane="sky" aria-pressed="true">Skyline</button>
      <button type="button" data-plane="street" aria-pressed="true">Buildings</button>
      <button type="button" data-plane="tram" aria-pressed="true">Tram</button>
      <button type="button" data-plane="lights" aria-pressed="true">Lamps</button>
    </div>
    <div class="lab-controls" role="group" aria-label="Lighting and animation">
      <button type="button" class="v-dusk" aria-pressed="false">Dusk</button>
      <button type="button" class="v-play">Pause</button>
    </div>
  </div>
  <label class="v-slider">Camera position <input type="range" min="-95" max="95" value="0" aria-valuetext="Centered"></label>
  <div class="v-stack v-tests">
    <div class="lab-controls" role="group" aria-label="Camera presets">
      <button type="button" class="v-step">Set to +60 px</button>
      <button type="button" class="v-reset">Center</button>
    </div>
    <div class="lab-controls" role="group" aria-label="Layer motion">
      <button type="button" class="v-depth" aria-pressed="true">Parallax</button>
      <button type="button" class="v-flat" aria-pressed="false">Flat</button>
    </div>
  </div>
  <div class="v-offsets" role="group" aria-label="Layer displacement from center in artwork pixels">
    <span>Far skyline<b class="v-far"></b></span>
    <span>Buildings<b class="v-middle"></b></span>
    <span>Lamps<b class="v-near"></b></span>
  </div>
  <div class="lab-feedback v-result" role="status" aria-live="polite"></div>
  <div class="lab-note">Offsets use pixels in the original 456-pixel-wide illustration. Negative values indicate motion to the left. This browser example uses new artwork and illustrative layer speeds.</div>
  `;
  const one=s=>root.querySelector(s), canvas=one('canvas'), g=canvas.getContext('2d');
  if(!g)return;
  g.imageSmoothingEnabled=false;
  const W=canvas.width,H=canvas.height;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const layers={sky:true,street:true,tram:true,lights:true};
  const duskButton=one('.v-dusk'), playButton=one('.v-play'), note=one('.v-result');
  let dusk=false,pan=0,t=0,moving=!reduced.matches,view=true,id=0,last=null,depth=true;
  // Use the same rounded displacement for the art and its three readouts.
  const farRate=.27,nearRate=1.72;
  const shift=rate=>Math.round(-pan*(depth?rate:1));
  const dark='#11254c', ink='#24365d', gold='#ffd16c', red='#c94243', ivory='#fff1d0';
  function box(x,y,w,h,color){
    g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function stroke(x,y,X,Y,c){
    const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
    for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,c);
  }
  function disk(x,y,r,color){
    for(let i=-r;i<=r;i++){const a=Math.round(Math.sqrt(r*r-i*i));box(x-a,y+i,2*a+1,1,color)}
  }
  const pick=n=>Math.abs(Math.sin(n*17.97+5.2)*379.1)%1;
  function sky(){
    const gradient=g.createLinearGradient(0,0,0,125);
    gradient.addColorStop(0,dusk?'#152a5c':'#75b5fc');
    gradient.addColorStop(.66,dusk?'#876799':'#d9edff');
    gradient.addColorStop(1,dusk?'#f09b77':'#ffe2b3');
    g.fillStyle=gradient;g.fillRect(0,0,W,H);
    const sun=321+shift(.16);
    disk(sun,36,18,dusk?'#ffe6bd':'#fff4bb');
    if(dusk){
      disk(sun-6,32,15,'#465080');
      for(let i=0;i<70;i++)box(pick(i)*W,3+pick(i+45)*58,i%11===0?2:1,1,'#ffeacc');
    }
    for(let i=0;i<7;i++){
      const x=(i*93+50+t*2.1+shift(.12)+560)%560-65,y=15+Math.round(29*pick(i));
      const c=dusk?'#9a85af':'#fff9e9';
      box(x,y,28,2,c);box(x+9,y-3,13,3,c);box(x+16,y-5,10,4,c);box(x+17,y,33,2,c);
    }
    if(!dusk)for(let i=0;i<4;i++){
      const x=110+(t*7)%340+i*9+shift(.2),y=26+i*3+Math.round(3*Math.sin(t+i/2));
      box(x,y,2,1,ink);box(x+2,y+1,2,1,ink);box(x+4,y,2,1,ink);
    }
  }
  function skyline(){
    for(let j=0;j<2;j++){
      const c=dusk?['#4f4e81','#2e3b68'][j]:['#9fbde5','#738fbe'][j];
      for(let i=-6;i<36;i++){
        const x=i*17+shift(farRate+j*.16), y=98-j*4-Math.round(pick(i+j*5)*36);
        box(x,y,17,134-y,c);
        if(i%5===1){
          box(x+4,y-12,8,13,c);box(x+5,y-16,6,4,c);
          stroke(x+4,y-16,x+8,y-26,c);stroke(x+11,y-16,x+8,y-26,c);
          for(let k=0;k<7;k++)box(x+5+Math.floor(k/3),y-17-k,6-2*Math.floor(k/3),1,c);
          box(x+8,y-30,1,14,c);
        }else for(let k=0;k<5;k++)box(x+k,y-k,17-2*k,1,c);
        if(dusk)for(let k=0;k<4;k++)if(pick(k+i)>.55)box(x+k*4,y+4,1,2,'#ffa771');
      }
    }
  }
  function rowHouse(x,i){
    const h=38+Math.round(pick(i)*23),y=132-h;
    const front=(dusk?['#b77670','#de966b','#8e79a1','#a07283']:['#edac83','#ffd799','#d5bfba','#f4caab'])[Math.abs(i)%4];
    const roof=(dusk?['#66374e','#38446b','#863f57']:['#be4f45','#586489','#a9474b'])[Math.abs(i)%3];
    const trim=dusk?'#efb290':ivory;
    box(x,y,40,h,front);box(x+36,y,4,h,dusk?'#724667':'#ab7865');
    box(x+5,y-18,4,12,front);box(x+4,y-19,6,2,roof);
    for(let j=0;j<12;j++)box(x-1+j*.58,y-j,42-1.16*j,1,j===2||j===9?'#843f52':roof);
    box(x-1,y+1,42,2,trim);box(x,y+4,38,1,'#b1785b');
    for(let a=0;a<4;a++){
      const u=x+3+9*a;
      for(let b=0;b<Math.floor((h-14)/12);b++){
        const v=y+7+b*12;
        box(u,v,5,8,ink);box(u+1,v+1,3,6,(pick(i+a+b*5)>.43)?(dusk?'#ffc365':'#7e9dbe'):(dusk?dark:'#b1d6ed'));
        box(u-1,v-1,7,1,trim);box(u-1,v+8,7,1,trim);
      }
    }
    box(x,118,40,2,trim);box(x+2,121,33,11,ink);
    for(let k=0;k<4;k++)box(x+4+k*8,123,6,7,dusk?gold:'#83b5d5');
    for(let k=0;k<9;k++)box(x+1+k*4,119,4,4,k%2?trim:roof);
    box(x+14,123,7,9,dark);box(x+15,124,5,6,dusk?'#ffce79':'#a1c5df');
  }
  function dome(x){
    const stone=dusk?'#d79e85':'#ffddaa',trim=dusk?'#ffc88f':'#fff0cc',shade=dusk?'#864a60':'#b77c66';
    box(x-37,82,74,50,stone);box(x-31,75,62,10,shade);
    box(x-25,63,50,14,stone);box(x-24,65,48,2,shade);
    for(let i=-4;i<=4;i++){
      box(x+i*5-1,68,3,6,ink);box(x+i*5,69,1,4,gold);
    }
    // Copper-blue dome, gold ribs, lantern and finial.
    for(let j=0;j<24;j++){
      const w=Math.round(24*Math.sqrt(1-(23-j)**2/576));
      box(x-w,40+j,2*w+1,1,'#253964');
      box(x-w+1,40+j,w*1.5,1,dusk?'#42568a':'#4876b3');
      box(x-w*.85,40+j,w*.46,1,dusk?'#556ba0':'#7da5dd');
      for(const f of [-.77,-.35,0,.35,.77])box(x+w*f,40+j,1,1,dusk?'#c19b88':'#fbd190');
    }
    box(x-26,64,53,2,gold);box(x-5,34,11,7,shade);box(x-4,34,9,6,trim);
    box(x-2,35,5,4,ink);box(x-5,32,11,2,ink);box(x-3,30,7,2,ink);box(x,19,1,11,gold);box(x-3,23,7,2,gold);
    for(let i=0;i<12;i++)box(x-38+3*i,86-i,77-6*i,1,shade);
    for(let i=0;i<9;i++)box(x-32+3*i,85-i,65-6*i,1,trim);
    disk(x,82,4,ink);box(x,79,1,4,trim);box(x,82,3,1,trim);
    box(x-39,87,79,3,trim);box(x-39,90,79,2,shade);
    for(let i=-3;i<=3;i++){
      const a=x+10*i;
      box(a-2,97,5,8,ink);box(a-1,98,3,6,dusk?gold:'#80a5d3');
      box(a-3,116,7,15,ink);box(a-2,114,5,3,ink);box(a-1,113,3,1,ink);
      box(a-2,117,5,12,dusk?'#e28b4a':'#546f9c');
    }
    box(x-37,109,74,2,shade);
    for(let i=-4;i<=3;i++){
      const a=x+10*i+5;
      box(a-2,93,5,37,trim);box(a+2,93,1,37,shade);box(a-3,92,7,3,trim);box(a-3,128,7,2,trim);
    }
    for(const a of [x-28,x+25]){
      box(a,93,4,16,red);box(a,98,4,5,ivory);
    }
    box(x-38,130,77,2,trim);
  }
  function tracks(){
    box(0,132,W,7,dusk?'#aa8294':'#e5c5a5');
    box(0,139,W,35,dusk?'#343e60':'#687d9f');
    for(let x=-30;x<W+40;x+=22)box(x+shift(1.3)%22,168,12,2,dusk?'#88708c':'#b0c3d9');
    for(const y of [148,154]){box(0,y,W,2,dark);box(0,y+2,W,1,'#c9cce6')}
  }
  function tram(){
    const x=Math.round((t*29+173)%590-28+shift(1.2));
    box(0,99,W,1,ink);
    for(let i=-2;i<8;i++){
      const a=i*94+shift(1.1);
      box(a,93,2,45,ink);box(a-6,97,14,2,ink);
    }
    for(const a of [x-590,x,x+590]){
      if(a>W+5||a<-110)continue;
      stroke(a+21,117,a+39,99,dark);stroke(a+39,99,a+54,117,dark);
      box(a+32,99,16,2,dark);box(a+18,114,43,3,dark);
      box(a+4,151,97,3,dark);
      for(const k of [12,23,75,87]){disk(a+k,148,5,dark);disk(a+k,148,2,'#889cb6')}
      box(a+1,118,99,29,red);box(a,120,101,24,red);
      box(a+1,117,98,3,ink);box(a+4,116,89,1,ivory);box(a,121,101,17,ivory);
      for(let k=0;k<10;k++){
        const u=a+2+k*10;
        box(u,123,8,12,ink);box(u+1,124,6,9,dusk?'#ffae67':'#668ec6');
        box(u+2,124,2,7,dusk?'#ffdc8e':'#b3d8f5');
        if(k%3===0){box(u+3,129,3,3,dark);box(u+2,132,5,2,dark)}
      }
      for(const k of [12,72]){
        box(a+k,122,10,24,dark);box(a+k+1,124,3,20,'#6d88ad');box(a+k+6,124,3,20,'#6d88ad');
      }
      box(a+96,140,5,3,'#fff29a');box(a+35,141,17,2,ivory);
      box(a-1,146,104,3,ink);box(a-1,146,104,1,'#efc59f');
    }
  }
  function lamps(){
    for(let i=-2;i<9;i++){
      const x=i*101+26+shift(nearRate);
      if(dusk){disk(x,99,13,'#ffbe5630');disk(x,99,9,'#ffe5ac44')}
      box(x-1,103,3,59,dark);box(x-3,158,7,7,dark);box(x-5,164,11,2,dark);
      box(x-4,94,9,12,dark);box(x-3,95,7,8,dusk?'#fff4bb':'#ffdb86');
      box(x-5,93,11,2,dark);box(x-2,91,5,2,dark);box(x,88,1,4,dark);
    }
  }
  function render(){
    sky();
    if(layers.sky)skyline();
    if(layers.street){
      for(let i=-4;i<17;i++)rowHouse(40*i-12+shift(1),i+20);
      dome(228+shift(1));
    }
    tracks();
    if(layers.tram)tram();
    if(layers.lights)lamps();
  }
  function frame(now){
    if(last===null||now-last>=1000/25){
      t+=last===null?0:Math.min(now-last,100)/1000;
      render();last=now;
    }
    id=requestAnimationFrame(frame);
  }
  function sync(){
    const live=moving&&view&&!document.hidden;
    if(live&&!id)id=requestAnimationFrame(frame);
    if(!live){cancelAnimationFrame(id);id=0;last=null}
    playButton.textContent=moving?'Pause':'Play';
    const active=Array.from(root.querySelectorAll('[data-plane][aria-pressed="true"]'),el=>el.textContent.toLowerCase());
    canvas.setAttribute('aria-label','Vienna pixel art at '+(dusk?'dusk':'midday')+'. Visible layers include the sky, rails'+(active.length?' and '+active.join(', '):'')+'. '+(depth?'Parallax':'Flat scrolling')+'.');
    for(const [sel,key,rate] of [['.v-far','sky',farRate],['.v-middle','street',1],['.v-near','lights',nearRate]]){
      const px=shift(rate);
      one(sel).textContent=layers[key]?(px>0?'+':'')+px+' px':'Hidden';
    }
  }
  const hints={
    sky:'In Parallax mode the skyline moves more slowly than the street. Drag the camera slider to see the change in depth.',
    street:'The domed landmark sits in front of a repeating row of buildings. Both move with the street.',
    tram:'The tram moves independently of the camera. Its wheels and overhead contact follow two fixed heights.',
    lights:'The lamps pass in front of the tram. In Parallax mode they also move faster than the buildings.'
  };
  root.querySelectorAll('[data-plane]').forEach(el=>el.onclick=()=>{
    const k=el.dataset.plane;
    layers[k]=!layers[k];el.setAttribute('aria-pressed',String(layers[k]));
    note.textContent=el.textContent+(layers[k]?' shown. ':' hidden. ')+hints[k];
    render();sync();
  });
  duskButton.onclick=()=>{
    dusk=!dusk;duskButton.setAttribute('aria-pressed',String(dusk));
    note.textContent=dusk?'A warmer window palette and brighter lamps create an evening scene using the same geometry.':'The daylight palette restores the blue roofs and pale stonework.';
    render();sync();
  };
  playButton.onclick=()=>{moving=!moving;sync()};
  const camera=one('input'),parallax=one('.v-depth'),flat=one('.v-flat');
  function setCamera(){
    pan=Number(camera.value);
    const offset=Math.round(Math.abs(pan)*100/Number(camera.max));
    camera.setAttribute('aria-valuetext',pan===0?'Centered':Math.abs(pan)+' pixels '+(pan>0?'right':'left')+' of center, '+offset+'% of travel');
    parallax.setAttribute('aria-pressed',String(depth));
    flat.setAttribute('aria-pressed',String(!depth));
    note.textContent=!pan?'Both modes align at the center. Set the camera to +60 px and switch between Parallax and Flat.':
      !depth?'The layers shift together. The skyline and the lamps keep their relative positions.':
      'One camera move, different offsets. The nearby lamps travel farther across the scene than the distant skyline.';
    render();sync();
  }
  camera.oninput=setCamera;
  one('.v-step').onclick=()=>{camera.value=60;setCamera()};
  one('.v-reset').onclick=()=>{camera.value=0;setCamera()};
  parallax.onclick=()=>{depth=true;setCamera()};
  flat.onclick=()=>{depth=false;setCamera()};
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{view=entry.isIntersecting;sync()}).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener?.('change',e=>{if(e.matches){moving=false;sync()}});
  note.textContent='Pan the camera to compare the skyline, street and lamps. Toggle a layer to see what it contributes.';
  render();sync();
})();
