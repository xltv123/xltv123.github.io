// A linked pair, immediately after a proposed transfer. All clocks are post-action.
(() => {
  'use strict';
  const root = document.getElementById('lab');
  if (!root) return;
  root.innerHTML = `
  <style>
    #lab .rr-scene{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(255px,1fr);align-items:center;gap:10px;padding:18px;background:linear-gradient(130deg,#f8fbff,#eaf2ff);color:#102854}
    #lab .rr-scene svg{display:block;width:100%;height:auto;max-width:none}
    #lab .rr-panel{display:flex;flex-direction:column;gap:11px;padding:17px 19px;background:white;border:1px solid #d2e0f4;border-radius:14px;min-width:0}
    #lab .rr-field{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:3px 8px;font:600 14px/1.45 'Segoe UI',sans-serif}
    #lab .rr-panel input[type=range]{width:100%;grid-column:1/-1;margin:0;height:32px;padding:0;border:0;min-width:0;accent-color:#2366de;cursor:pointer}
    #lab .rr-field span{font-weight:700;font-size:18px;color:#1757c5}
    #lab .rr-panel .lab-controls{gap:6px;display:flex;flex-wrap:wrap;padding:0;border:0;margin:0}
    #lab .rr-panel .lab-controls button{font:600 13px/1.3 'Segoe UI',sans-serif;flex:1;white-space:nowrap;border:1px solid #bfd3ee;border-radius:7px;padding:10px 7px;color:#194d9c;background:white}
    #lab .rr-panel .lab-controls button[aria-pressed=true]{color:white;background:#184fa9;border-color:#184fa9}
    #lab .rr-panel button:hover{box-shadow:0 0 0 2px #93baf6;text-decoration:none}
    #lab .rr-decision{font-size:19px;font-weight:700;line-height:1.3}
    #lab .rr-equation{color:#445c80;font-size:14px;line-height:1.5;margin-top:4px}
    #lab .rr-track{display:flex;gap:4px;align-items:center;margin-top:11px}
    #lab .rr-track span{flex:1;min-width:0;border-radius:5px;text-align:center;background:#dfe9f9;color:#496387;font:600 13px/28px Consolas,monospace}
    #lab .rr-track .rr-move{background:#2864c6;color:white}
    #lab .rr-track .rr-dock{background:#102854;color:white}
    #lab .rr-track .rr-late{background:#fff1df;color:#9f4700;box-shadow:inset 0 0 0 1px #e88a37}
    #lab .rr-track .rr-now{outline:2px solid #84b3ff;outline-offset:2px}
    #lab .rr-replay{font-weight:600;font-size:14px;padding:9px 5px;color:#1451ae;background:#ecf4ff;border-radius:7px;border:1px solid #d2e0f4}
    #lab .rr-line{line-height:1.5;font-size:13px;color:#4e6587;text-align:center;min-height:1.5em}
    @media(max-width:780px){#lab .rr-scene{grid-template-columns:100%;padding:10px;gap:14px}#lab .rr-scene svg{max-width:470px;margin:auto}#lab .rr-panel{padding:13px;gap:11px}}
    @media(max-width:400px){#lab .rr-panel .lab-controls button{padding:9px 5px}}
  </style>
  <div class="lab-stage rr-scene">
    <div>
      <svg viewBox="0 0 560 387" role="img" aria-label="An illustrative ten-by-ten grid. The blue route leads from the receiver’s starting cell to base in five moves. Its orange teammate offers one packet at the start.">
        <defs>
          <linearGradient id="rr-plane" x2="0.2" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d4e6ff"/></linearGradient>
          <linearGradient id="rr-block" x2=".8" y2="1"><stop stop-color="#b5c9e7"/><stop offset="1" stop-color="#819cc4"/></linearGradient>
          <radialGradient id="rr-glass" cx=".27" cy=".12" r=".86"><stop stop-color="#c2f0ff"/><stop offset=".32" stop-color="#52baff"/><stop offset="1" stop-color="#11408b"/></radialGradient>
          <filter id="rr-shadow" x="-30%" y="-50%" width="160%" height="210%"><feGaussianBlur stdDeviation="6"/></filter>
        </defs>
        <g id="rr-map"></g><g id="rr-link"></g><g id="rr-rover"></g><g id="rr-signs"></g>
      </svg>
      <div class="rr-line" id="rr-progress">Blue route · 5 moves to base</div>
    </div>
    <div class="rr-panel">
      <div class="lab-controls" role="group" aria-label="Return rule">
        <button type="button" data-mask="1" aria-pressed="true">Full check</button>
        <button type="button" data-mask="0" aria-pressed="false">Return only</button>
      </div>
      <div class="rr-field">
        <label for="rr-t">Steps left after transfer</label><span id="rr-time" aria-hidden="true"></span>
        <input type="range" id="rr-t" name="remaining-steps" min="4" max="10" step="1" value="6">
      </div>
      <div class="rr-field">
        <label for="rr-q">Packets after transfer</label><span id="rr-load" aria-hidden="true"></span>
        <input type="range" id="rr-q" name="receiver-load" min="1" max="4" step="1" value="2">
      </div>
      <div class="rr-field">
        <label for="rr-e">Energy units after transfer</label><span id="rr-energy" aria-hidden="true"></span>
        <input type="range" id="rr-e" name="remaining-energy" min="4" max="10" step="1" value="6">
      </div>
      <div><div class="rr-decision" id="rr-decision"></div>
      <div class="rr-equation" id="rr-equation"></div>
      <div id="rr-track" class="rr-track" aria-hidden="true"></div></div>
      <button type="button" class="rr-replay" id="rr-start">Play forecast</button>
    </div>
  </div>
  <div class="lab-feedback" id="rr-result" role="status" aria-atomic="true"></div>
  <div class="lab-note">A handoff requires radio contact and agreement from both robots. This example checks the receiver only. The forecast shows what would happen if it took one more packet. Each move costs one step and one energy unit. Docking recharges the robot and uploads one packet per step. Amber steps are past the deadline.</div>`;

  const $ = id => root.querySelector('#rr-'+id);
  const blue='#2366de', amber='#e88a37', ink='#102854';
  const p=(x,y,z=0)=>[280+26*(x-y),55+15*(x+y)-z];
  const points=a=>a.map(q=>q.join(',')).join(' ');
  const poly=(a,c,stroke='none',w=1)=>`<polygon points="${points(a)}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const line=(a,c,w,extra='')=>`<polyline points="${points(a)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const dot=([x,y],r,c,border='none',s=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${border}" stroke-width="${s}"/>`;
  function box(x,y,z,dx,dy,dz,top,side,face){
    const a=[[x-dx,y-dy],[x+dx,y-dy],[x+dx,y+dy],[x-dx,y+dy]];
    const hi=a.map(q=>p(...q,z+dz)),lo=a.map(q=>p(...q,z));
    return poly([hi[1],lo[1],lo[2],hi[2]],side)+poly([hi[2],lo[2],lo[3],hi[3]],face)+poly(hi,top);
  }
  function robot(x,y,c){
    let g=poly([[x-.35,y-.5],[x+.57,y-.5],[x+.57,y+.4],[x-.35,y+.4]].map(q=>p(...q)),'#21478236');
    for(const k of [-.28,.28])g+=box(x,y+k,1,.38,.11,6,'#465f87',ink,'#23436e');
    g+=box(x,y,6,.42,.38,11,c,c,ink)+box(x,y,17,.33,.29,3,'white','#b1cbef','#e1f0ff');
    g+=box(x,y,20,.2,.15,5,c,'#163663',c)+dot(p(x+.41,y,12),3,'url(#rr-glass)','white',1.2);
    g+=line([p(x-.27,y+.04,20),p(x-.27,y+.04,33)],ink,2)+dot(p(x-.27,y+.04,33),3,c,'white',1.5);
    return g;
  }
  function sign(x,y,w,label,target,c){
    const near=[Math.max(x+8,Math.min(x+w-8,target[0])),target[1]>y?y+29:y];
    return line([near,target],c,1.6)+dot(target,3,c)+
      `<rect x="${x}" y="${y}" width="${w}" height="29" rx="7" fill="white" stroke="${c}"/>
      <text x="${x+w/2}" y="${y+20}" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="17" font-weight="650" fill="${c}">${label}</text>`;
  }

  // A shortest path around fixed obstacles, mirroring the distance check in the paper.
  const walls=new Set(['1,1','1,2','3,1','4,3','3,7','5,7','9,4','8,7','6,8','2,6','7,1','8,2']);
  const home=[2,4],receiver=[6,3],sender=[7,5];
  function shortest(start){
    const seen=new Set([String(start)]),queue=[[start]];
    for(const route of queue){
      const [x,y]=route.at(-1);
      if(x===home[0]&&y===home[1])return route;
      for(const [i,j] of [[x-1,y],[x,y+1],[x+1,y],[x,y-1]]){
        const key=[i,j].join(',');
        if(i>=0&&i<10&&j>=0&&j<10&&!walls.has(key)&&!seen.has(key)){
          seen.add(key);queue.push([...route,[i,j]]);
        }
      }
    }
    throw Error('No path to base');
  }
  const route=shortest(receiver),moves=route.length-1;
  let terrain=`<polygon points="280,59 540,209 280,359 20,209" fill="#99b5e0" opacity=".5" filter="url(#rr-shadow)"/>`;
  terrain+=box(4.5,4.5,-10,5,5,10,'url(#rr-plane)','#8caddb','#b7d1f4');
  for(let j=-.5;j<10;j++){
    for(const a of [[[j,-.5],[j,9.5]],[[-.5,j],[9.5,j]]])terrain+=line(a.map(q=>p(...q)),'#a7c2e5',1);
  }
  for(const key of walls){
    const [x,y]=key.split(',').map(Number);
    terrain+=box(x,y,0,.47,.47,19,'url(#rr-block)','#58749e','#6d8ab5');
  }
  const path=route.map(q=>p(...q,1));
  terrain+=line(path,'white',10)+line(path,blue,5);
  path.slice(1,-1).forEach(q=>{terrain+=dot(q,4,'white',blue,2.4)});
  terrain+=box(...home,0,.49,.49,4,'#153771','#4477c7','#16366c');
  terrain+=poly([[1.63,4],[2,3.63],[2.37,4],[2,4.37]].map(q=>p(...q,4.5)),'none','#aed6ff',2);
  terrain+=line([p(1.7,4,5),p(1.7,4,33)],ink,3)+dot(p(1.7,4,33),5,blue,'white',2);
  for(const r of [10,16])terrain+=`<path d="M${220-r*.8} ${107-r*.6}q${r*.8} ${-r*.88} ${r*1.6} 0" fill="none" stroke="${blue}" stroke-width="2.4" stroke-linecap="round"/>`;
  const link=line([p(...receiver,12),p(...sender,12)],'#b45408',2.8,'stroke-dasharray="4 6"');
  terrain+=robot(...sender,amber);
  $('map').innerHTML=terrain;
  const signs=sign(70,68,72,'Base',p(1.7,4,33),ink)+sign(411,236,93,'Sender',p(7.34,5,16),'#a24706');
  const receiverSign=sign(393,74,107,'Receiver',p(...receiver,28),blue);
  let full=true,frame=0,playing=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function stop(){
    cancelAnimationFrame(frame);playing=false;
    $('start').textContent='Play forecast';
  }
  function status(message){
    const text=$('decision').textContent+'. '+message;
    if($('result').textContent!==text)$('result').textContent=text;
  }
  function pose(time){
    const step=Math.min(moves,Math.floor(time)),a=route[step],b=route[Math.min(step+1,moves)];
    const f=(1-Math.cos(Math.PI*(time-step)))/2;
    $('rover').innerHTML=robot(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,blue);
    if(time===0||$('link').innerHTML)$('link').innerHTML=time===0?link:'';
    $('signs').innerHTML=signs+(time===0?receiverSign:'');
    const k=Math.ceil(time);
    [...$('track').children].forEach((el,i)=>el.classList.toggle('rr-now',k===i+1));
    const sent=Math.max(0,Math.floor(time)-moves);
    $('progress').textContent=time===0?'Blue route · 5 moves to base':
      time<moves?'Moving to base · Step '+k:time===moves?'At base · 0 packets uploaded':
      'At base · '+sent+' of '+$('q').value+' uploaded';
  }
  function update(){
    stop();
    const t=+$('t').value,q=+$('q').value,needed=moves+q;
    const e=+$('e').value,allow=e>=moves&&t>=(full?needed:moves);
    $('time').textContent=t;$('load').textContent=q;$('energy').textContent=e;
    $('decision').textContent=allow?'Receiver check passed':'Receiver check failed';
    $('decision').style.color=allow?'#1451ae':'#9b4806';
    $('equation').textContent=moves+' moves + '+q+' upload'+(q===1?'':'s')+' = '+needed+' steps';
    $('track').innerHTML=Array.from({length:Math.max(t,needed)},(_,j)=>
      '<span class="'+(j>=t?'rr-late':j<moves?'rr-move':j<needed?'rr-dock':'')+'">'+(j+1)+'</span>').join('');
    const lost=needed-t;
    status(e<moves?'The receiver can travel only '+e+' cells. It takes '+moves+' moves to reach the charger.':
      t<moves?'The receiver would still be away from base at the deadline.':
      lost>0?(full?'The full check counts upload time. ':'The return-only rule checks just the drive back. ')+
      'With '+t+' steps left, '+lost+' packet'+(lost===1?' would remain':'s would remain')+' on board and earn no points.':
      'The receiver can return and upload every packet'+(lost===0?' exactly at the deadline.':' with '+-lost+' step'+(lost===-1?'':'s')+' to spare.'));
    root.querySelectorAll('[data-mask]').forEach(b=>b.setAttribute('aria-pressed',String(full===(b.dataset.mask==='1'))));
    pose(0);
    if(reduced.matches)$('start').textContent='Show final position';
  }
  for(const key of ['q','t','e'])$(key).addEventListener('input',update);
  root.querySelectorAll('[data-mask]').forEach(b=>b.onclick=()=>{full=b.dataset.mask==='1';update()});
  $('start').onclick=()=>{
    if(playing||$('start').textContent==='Reset forecast'){update();return}
    const energy=+$('e').value;
    const start=performance.now(),limit=Math.min(+$('t').value,energy<moves?energy:moves+ +$('q').value);
    playing=true;$('start').textContent='Reset forecast';
    function tick(now){
      const t=reduced.matches?limit:Math.min(limit,Math.max(0,(now-start)/540));
      pose(t);
      if(t<limit)frame=requestAnimationFrame(tick);
      else{
        playing=false;
        const load=+$('q').value,uploaded=Math.max(0,t-moves);
        $('progress').textContent+=(energy<moves&&t===energy?' · Battery empty':uploaded<load?' · Time up':' · Complete');
        const outcome=t<moves?'The receiver stopped one move short of base '+(energy<moves?'when the battery ran out.':'at the deadline.'):
          'The receiver reached base and uploaded '+uploaded+' of '+load+' packet'+(load===1?'':'s')+
          (uploaded<load?' before time ran out.':' within the time limit.');
        status('Forecast complete. '+outcome);
      }
    }
    frame=requestAnimationFrame(tick);
  };
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{if(!e.isIntersecting&&playing)update()}).observe(root);
  reduced.addEventListener?.('change',update);
  update();
})();
