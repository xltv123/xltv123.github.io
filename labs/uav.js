// Orthographic airframe and an illustrative single-sample controller.
(() => {
  'use strict';
  const root=document.getElementById('lab');
  if(!root)return;
  root.innerHTML=`
    <style>
      #lab .uv-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(255px,1fr);align-items:center;gap:10px;background:linear-gradient(130deg,#f9fbff,#eaf2ff);padding:18px;color:#102854}
      #lab .uv-grid svg{display:block;width:100%;height:auto;max-width:none}
      #lab .uv-card{min-width:0;border:1px solid #d2e0f4;background:white;border-radius:14px;display:grid;grid-template-columns:minmax(0,1fr);padding:17px 19px;gap:12px}
      #lab .uv-read{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;font:600 14px/1.45 'Segoe UI',sans-serif}
      #lab .uv-card .uv-value{font:700 18px/1.3 'Segoe UI',sans-serif;color:#1757c5;white-space:nowrap;font-variant-numeric:tabular-nums}
      #lab .uv-card input[type=range]{min-width:0;width:100%;height:32px;margin:-4px 0 0;padding:0;accent-color:#2366de;cursor:pointer}
      #lab #uv-status{position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden;white-space:nowrap}
      #lab .uv-card .lab-controls{display:flex;flex-wrap:wrap;padding:0;gap:7px;margin:0;border:0}
      #lab .uv-card .lab-controls button{flex:1;white-space:nowrap;font:600 13px/1.4 'Segoe UI',sans-serif;background:white;border:1px solid #bdd0ef;padding:9px 6px;border-radius:7px;color:#174d9e}
      #lab .uv-card .lab-controls button:first-child{background:#184fa9;color:white;border-color:#184fa9}
      #lab .uv-card button:hover{box-shadow:0 0 0 2px #93baf6;text-decoration:none}
      #lab .uv-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 24px;color:#41597d;font:500 13px/1.5 'Segoe UI',sans-serif}
      #lab .uv-legend b{margin-right:5px;color:#2366de;font-size:18px}
      #lab .uv-legend span+span b{color:#ad530e}
      #lab .uv-options{justify-content:center;margin:12px 0 0}
      #lab .uv-options button{font-size:14px;min-height:42px}
      #lab .uv-trace{border-top:1px solid #dbe6f6;padding-top:8px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));text-align:center;justify-items:center;font-size:13px;line-height:1.4}
      #lab .uv-trace svg{grid-column:1/-1;margin-bottom:6px;max-width:320px}
      #lab .uv-trace .uv-value{display:block;text-align:center}
      #lab .uv-trace>span{font-size:13px;color:#41597d}
      @media(max-width:780px){#lab .uv-grid{grid-template-columns:100%;padding:10px;gap:14px}#lab .uv-grid>div>svg{max-width:470px;margin:auto}#lab .uv-card{padding:13px;gap:10px}}
    </style>
    <div class="lab-stage uv-grid">
      <div>
        <svg id="uv-scene" viewBox="0 0 520 362" role="img" aria-label="A quadcopter measures the gap to the ground.">
          <defs>
            <linearGradient id="uv-metal"><stop stop-color="#1c3c68"/><stop offset=".25" stop-color="#759ac6"/><stop offset=".42" stop-color="#b4d1f6"/><stop offset=".8" stop-color="#37557c"/><stop offset="1" stop-color="#152b51"/></linearGradient>
            <linearGradient id="uv-shell" x2=".9" y2=".6"><stop stop-color="#ffffff"/><stop offset=".55" stop-color="#e8f1ff"/><stop offset="1" stop-color="#b2ceef"/></linearGradient>
            <linearGradient id="uv-beam" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#5ca0ff" stop-opacity=".38"/><stop offset="1" stop-color="#5ca0ff" stop-opacity=".03"/></linearGradient>
            <radialGradient id="uv-shade"><stop stop-color="#1b447e" stop-opacity=".25"/><stop offset="1" stop-color="#1b447e" stop-opacity="0"/></radialGradient>
          </defs>
          <g id="uv-ground"></g><g id="uv-path"></g><g id="uv-airframe"></g><g id="uv-pulse"></g>
        </svg>
        <div class="uv-legend"><span><b>↓</b>Outgoing pulse</span><span id="uv-return"></span></div>
        <div class="lab-controls uv-options" role="group" aria-label="Simulated echo">
          <button type="button" id="uv-valid" aria-pressed="true">Echo received</button>
          <button type="button" id="uv-missing" aria-pressed="false">No echo</button>
        </div>
      </div>
      <div class="uv-card">
        <div class="uv-read"><label for="uv-range">Ground distance</label><span id="uv-distance" class="uv-value" aria-hidden="true"></span></div>
        <input id="uv-range" name="ground-distance" type="range" min="50" max="150" value="85" step="5">
        <div class="uv-read">Echo time <span id="uv-time" class="uv-value"></span></div>
        <div class="uv-read">Error from 1 m <span id="uv-error" class="uv-value"></span></div>
        <div class="uv-trace">
          <svg viewBox="0 0 280 84" aria-hidden="true">
            <path d="M4 17H135 M4 41H135 M4 65H135 M26 6V76 M48 6V76 M70 6V76 M92 6V76 M114 6V76" fill="none" stroke="#d7e4f8"/>
            <path id="uv-width" fill="#dcecff" stroke="#2366de" stroke-width="3" stroke-linejoin="round"/>
            <path d="M160 60A50 50 0 0 1 260 60" fill="none" stroke="#cbdef9" stroke-width="6"/>
            <path d="M160 60H166 M210 10V16 M254 60H260" fill="none" stroke="#6d8bb6" stroke-width="2"/>
            <rect x="178" y="47" width="64" height="32" rx="6" fill="#102854"/>
            <g id="uv-arm"><path d="M210 60V20" stroke="#2366de" stroke-width="11" stroke-linecap="round"/><circle cx="210" cy="20" r="2.5" fill="white"/></g>
            <circle cx="210" cy="60" r="10" fill="white" stroke="#90b5ef" stroke-width="3"/><circle cx="210" cy="60" r="5" fill="#264875"/>
          </svg>
          <span><span id="uv-ms" class="uv-value"></span> Pulse width</span>
          <span><span id="uv-deg" class="uv-value"></span> Servo angle</span>
        </div>
        <div class="lab-controls">
          <button type="button" id="uv-fire">Replay signal</button>
          <button type="button" id="uv-center">Set to 1 m</button>
        </div>
      </div>
    </div>
    <div class="lab-feedback" id="uv-feedback"></div>
    <div id="uv-status" role="status" aria-atomic="true"></div>
    <div class="lab-note">The slider sets the simulated gap to the ground. The replay slows the signal down and assumes a sound speed of 343 m/s. Only the proportional term of PID is shown. The target, pulse widths, angles and missing echo are illustrative. This diagram contains no flight telemetry.</div>`;

  const $=id=>root.querySelector('#uv-'+id);
  const blue='#2366de',amber='#c46a17',ink='#102854';
  const ellipse=([x,y],rx,ry,c,s='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
  const poly=(a,c,s='none',w=1)=>`<polygon points="${a.join(' ')}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const line=(a,c,w=1,attr='')=>`<polyline points="${a.join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attr}/>`;
  // Camera pitched 20 degrees above the propellers. Positive depth points at the viewer.
  const yaw=.39,C=Math.cos(yaw),S=Math.sin(yaw),cx=231,floor=291;
  const p=(x,y,z=0)=>[+(cx+x*C-y*S).toFixed(2),+((x*S+y*C)*.342-z*.94).toFixed(2)];
  let grid='';
  for(let i=-150;i<=150;i+=30){
    grid+=line([p(-150,i),p(150,i)],'#c9ddf8')+line([p(i,-150),p(i,150)],'#c9ddf8');
  }
  $('ground').innerHTML=`<g transform="translate(0 ${floor})">${grid}</g>`+
    ellipse([cx,floor],129,35,'url(#uv-shade)')+
    [27,53,80].map(r=>ellipse([cx,floor],r,.342*r,'none','#7caaf0',1.3)).join('');

  function cylinder(x,y,z,r,h,c,t){
    const [a,b]=p(x,y,z),top=p(x,y,z+h);
    return ellipse([a,b],r,r*.342,c)+
      `<rect x="${a-r}" y="${top[1]}" width="${2*r}" height="${b-top[1]}" fill="${c}"/>`+ellipse(top,r,r*.342,t);
  }
  function motor(x,y,a,k){
    const at=z=>p(x,y,z);
    let g=line([p(x*.2,y*.2),at(0)],ink,15)+line([p(x*.2,y*.2,5),at(5)],'#52729b',7)
      +line([p(x*.4,y*.4,8),at(8)],'#b9d3f4',1.6);
    g+=cylinder(x,y,-8,15,14,ink,'#375780')+cylinder(x,y,4,13,12,'url(#uv-metal)','#d6e9ff')
      +cylinder(x,y,7,13,3,blue,blue)+ellipse(at(21),68,68*.342,'#5191f20a','#b3cbef',1.1);
    const blade=poly([[0,-3],[38,-8],[64,-4],[67,0],[43,5],[10,4]],'#233f68')+
      poly([[54,-5.5],[60,-4],[62,1],[56,2.3]],'#589cff')+
      line([[11,-3],[36,-6],[52,-5]],'#6286ab',1.2);
    g+=`<g transform="translate(${at(21)}) scale(1 .342) rotate(${(a+yaw)*180/Math.PI})">
          <g id="uv-prop-${k}">${blade}<g transform="rotate(180)">${blade}</g></g></g>`;
    return g+cylinder(x,y,16,7,9,ink,'#abc7ed')+ellipse(at(26),3.7,1.3,'white');
  }
  function airframe(){
    let g='';
    const motors=[[-94,-83,.3,0],[94,-83,2.07,1],[-94,83,1.95,2],[94,83,-.27,3]];
    for(const q of motors.slice(0,2))g+=motor(...q);
    for(const k of [-1,1]){
      g+=line([p(k*22,-13,-5),p(k*40,-10,-42),p(k*40,26,-42),p(k*20,17,-4)],'#233f68',5)
        +line([p(k*40,-19,-42),p(k*40,35,-42)],ink,6);
    }
    g+=line([p(0,0,-14),p(0,0,-29)],ink,20)+line([p(-14,0,-29),p(14,0,-29)],ink,12);
    for(const x of [-10,10])g+=cylinder(x,0,-46,8,16,'url(#uv-metal)',ink)+ellipse(p(x,0,-46),6.5,2.5,blue);
    for(const q of motors.slice(2))g+=motor(...q);
    // Nested chamfered shells, with independent shades for each visible face.
    const ring=(r,h)=>[[-36,-36],[36,-36],[49,-14],[43,25],[23,45],[-23,45],[-43,25],[-49,-14]].map(([x,y])=>p(x*r,y*r,h));
    const bands=[ring(.75,-18),ring(.98,-7),ring(1,4),ring(.79,18)];
    for(let k=0;k<3;k++){
      const a=bands[k],b=bands[k+1],palette=[
        ['#334f78','#17345c','#102854','#426188','#304d7a'],
        ['#6692ca','#315ea4','#194785','#2366de','#6395df'],
        ['#acc9eb','#7da1cb','#96b8df','#c1d9f6','#e9f3ff']
      ][k];
      for(let i=1;i<=5;i++)g+=poly([a[i],a[i+1],b[i+1],b[i]],palette[i-1]);
    }
    g+=poly(bands[3],'url(#uv-shell)','#a6c2e6',1)+poly(ring(.48,19),'#bdd4ef')
      +poly(ring(.41,20),'#274b7b')+poly(ring(.31,21),blue);
    for(const k of [-1,1])g+=line([p(21*k,-16,18.8),p(21*k,16,18.8)],'#6996d6',2.5);
    g+=line([p(-13,42,-1),p(13,42,-1)],'#8bccff',2.5);
    return g;
  }
  $('airframe').innerHTML=airframe();
  const props=[0,1,2,3].map(i=>$('prop-'+i));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,distance=85,sensor=0,pending=0,valid=true;
  // Keep the live region separate from the animated instrument readings.
  function announce(prefix=''){
    if(!valid){
      $('status').textContent=prefix+'No echo. The gap is unknown to the sensor. The model skips the command.';
      return;
    }
    $('status').textContent=prefix+'Echo time '+$('time').textContent.replace(' ms',' milliseconds')+
      '. Pulse width '+$('ms').textContent.replace(' µs',' microseconds')+
      '. Servo angle '+$('deg').textContent.replace('°',' degrees')+'.';
  }
  function showServo(f){
    const offset=(100-distance)*f;
    const pulse=1500+offset*10,angle=90+offset*1.8;
    const end=19+pulse*.05;
    $('width').setAttribute('d','M4 65H19V17H'+end+'V65H135');
    $('arm').setAttribute('transform','rotate('+(angle-90)+' 210 60)');
    $('ms').textContent=Math.round(pulse)+' µs';
    $('deg').textContent=Math.round(angle)+'°';
  }
  function render(){
    clearTimeout(pending);
    cancelAnimationFrame(frame);frame=0;
    distance=+$('range').value;
    $('range').setAttribute('aria-valuetext',distance+' centimeters');
    sensor=floor-distance*.94;
    $('airframe').setAttribute('transform','translate(0 '+(sensor-43)+')');
    props.forEach(el=>el.setAttribute('transform','rotate(0)'));
    $('pulse').innerHTML='';
    $('valid').setAttribute('aria-pressed',String(valid));
    $('missing').setAttribute('aria-pressed',String(!valid));
    $('scene').setAttribute('aria-label','An ultrasonic sensor sends a pulse toward the ground. '+
      (valid?'The amber echo returns to the sensor.':'No echo returns.'));
    $('return').innerHTML=valid?'<b>↑</b>Returning echo':'<b>×</b>No return';
    $('path').innerHTML=poly([[cx-14,sensor],[cx+14,sensor],[cx+74,floor],[cx-74,floor]],'url(#uv-beam)')+
      line([[cx-10,sensor],[cx-10,floor-6]],blue,2.6)+
      poly([[cx-16,floor-13],[cx-10,floor],[cx-4,floor-13]],blue)+
      (valid?line([[cx+10,sensor+10],[cx+10,floor]],amber,2.6,'stroke-dasharray="4 5"')+
        poly([[cx+4,sensor+13],[cx+10,sensor],[cx+16,sensor+13]],amber):'')+
      line([[cx+17,sensor],[cx+31,sensor+14],[379,sensor+14]],'#647fa6',1.4)+
      ellipse([cx+17,sensor],3,3,ink)+
      `<text x="388" y="${sensor+20}" font-family="Segoe UI,sans-serif" font-weight="600" font-size="19" fill="${ink}">Sensor</text>`;
    $('distance').textContent=distance+' cm';
    $('fire').textContent=reduced.matches?'Show pulse':'Replay signal';
    $('fire').dataset.echo='0';
    for(const el of [$('width'),$('arm')])el.setAttribute('visibility',valid?'visible':'hidden');
    if(!valid){
      for(const k of ['time','error','ms','deg'])$(k).textContent='—';
      $('feedback').textContent='The gap still exists, but the sensor has no reading. A missing echo does not mean zero distance. The model skips this sample and leaves the command blank.';
      return;
    }
    const error=100-distance;
    $('time').textContent=(20*distance/343).toFixed(2)+' ms';
    $('error').textContent=(error>0?'+':'')+error+' cm';
    $('feedback').textContent=error===0?'At the target, the error is zero. A 1,500 µs pulse holds the servo at 90°.':
      'The sensor is '+Math.abs(error)+' cm '+(error>0?'closer to the ground':'farther from the ground')+
      ' than the target. The controller '+(error>0?'lengthens':'shortens')+' the pulse by '+Math.abs(error)*10+
      ' µs, turning the servo '+Math.round(Math.abs(error)*1.8)+'° '+(error>0?'clockwise.':'counterclockwise.');
    showServo(1);
  }
  function replay(){
    const wasRunning=frame!==0;
    const echo=$('fire').dataset.echo!=='1';
    render();
    if(wasRunning){announce('Replay skipped. ');return}
    if(reduced.matches){
      $('fire').dataset.echo=echo?'1':'0';
      $('fire').textContent=echo?(valid?'Show echo':'Check return'):'Show pulse';
      $('pulse').innerHTML=echo||valid?ellipse([cx+(echo?-10:10),(sensor+floor)/2],7,7,echo?blue:amber,'white',2):'';
      announce(echo?'Pulse sent. ':valid?'Echo returned. ':'');
      return;
    }
    $('fire').textContent='Skip replay';
    const start=performance.now(),leg=distance*7;
    function tick(now){
      const elapsed=Math.max(0,now-start),u=elapsed/leg,outgoing=u<1;
      const progress=Math.min(1,elapsed/(2*leg+480));
      const turn=720*progress*progress*(3-2*progress);
      props.forEach((el,i)=>el.setAttribute('transform','rotate('+((i===0||i===3)?turn:-turn)+')'));
      const y=sensor+(floor-sensor)*(outgoing?u:2-u);
      $('pulse').innerHTML=u<2&&(outgoing||valid)?ellipse([cx+(outgoing?-10:10),y],7,7,outgoing?blue:amber,'white',2.5):'';
      const t=Math.min(1,Math.max(0,(elapsed-2*leg)/480));
      if(valid)showServo(t*t*(3-2*t));
      if(t<1)frame=requestAnimationFrame(tick);
      else{render();announce('Replay complete. ')}
    }
    frame=requestAnimationFrame(tick);
  }
  $('range').addEventListener('input',()=>{
    render();
    pending=setTimeout(announce,250);
  });
  $('center').onclick=()=>{$('range').value=100;render();announce('Gap set to one meter. ')};
  $('valid').onclick=()=>{valid=true;render();announce()};
  $('missing').onclick=()=>{valid=false;render();announce()};
  $('fire').onclick=replay;
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{if(!e.isIntersecting&&frame)render()}).observe(root);
  reduced.addEventListener?.('change',render);
  render();
})();
