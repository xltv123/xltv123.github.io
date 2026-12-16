// An original perspective scene. All coordinates are local and unitless.
(() => {
  'use strict';
  const el = document.getElementById('swarm');
  if (!el || !el.getContext('2d')) return;
  const sky = el.getContext('2d');
  const earth = document.createElement('canvas');
  const W=720, H=410, tau=Math.PI*2, {cos,sin,exp,sqrt,abs}=Math;
  const navy='#102e5c', ink='#0b2146', edge='#244e8d', blue='#1f66dd', azure='#428cff';
  let ctx, density, overhead=false;
  const plan=document.createElement('canvas');
  function path(points, fill, stroke, width=1, alpha=1, close=!!fill) {
    ctx.globalAlpha=alpha;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i=1;i<points.length;i++) ctx.lineTo(...points[i]);
    if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  function dot(p,r,color,opacity=1) {
    ctx.beginPath();ctx.arc(p[0],p[1],r,0,tau);
    ctx.globalAlpha=opacity;ctx.fillStyle=color;ctx.fill();
  }
  const line=(pts,color,w,a=1)=>path(pts,null,color,w,a);
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const pMix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
  const front=.46, up=sqrt(1-front*front), focal=1340;
  function project([x,y,z]) {
    const s=focal/(focal-y*up-z*front);
    return [360+x*s,230+(y*front-z*up)*s];
  }
  function place(u,v,z) {
    const y=((v-230)*(focal-z*front)+focal*z*up)/(focal*front+(v-230)*up);
    return [(u-360)*(focal-y*up-z*front)/focal,y,z];
  }
  function ring(center,r,fn,fill,stroke,w,a=1,ry=r,n=32) {
    const [x,y,z]=center;
    path(seq(n,i=>fn([x+r*cos(i*tau/n),y+ry*sin(i*tau/n),z])),fill,stroke,w,a,true);
  }
  // Procedural terrain is rendered once per resize. Its geometry also supplies
  // the height under the aircraft, the camera footprints and ground markers.
  const bell=(x,y)=>exp(-(x*x+y*y));
  function altitude(x,y) {
    const h=57*bell((x+242)/106,(y+4)/91)
      +41*bell((x+50)/104,(y+152)/79)
      +88*bell((x-269)/125,(y+75)/112)
      +31*bell((x-113)/81,(y-148)/90);
    return h*(.98+.036*cos(x*.042+y*.03)+.045*sin(y*.065))+.95*sin(x*.051+y*.05);
  }
  const ground=(x,y)=>project([x,y,altitude(x,y)]);
  function terrain() {
    const cloud=Array.from({length:10},()=>[]);
    for(let i=-76;i<=41;i++) {
      let row=[];
      for(let j=-58;j<=58;j++){
        const x=j*7.3+i*1.9,y=i*7.5-j*1.12;
        const h=altitude(x,y),p=project([x,y,h]);
        if(p[0]<6||p[0]>714||p[1]>403)continue;
        const d=((p[0]-360)/355)**2+((p[1]-248)/157)**2;
        if(d>=1)continue;
        const k=Math.min(9,Math.floor(Math.min(1,(1-d)*2.6)*(.36+h/128)*9));
        if(k>0)cloud[k].push(p);
        row.push(p);
      }
      if(row.length>1 && i%4===0){
        for(let k=1;k<row.length;k++){
          const p=row[k],a=Math.min(1,(p[0]-14)/100,(706-p[0])/100,(390-p[1])/65,(p[1]-107)/32);
          if(a>0)line([row[k-1],p],'#8eb9f5',.64,a*.36*Math.min(1,(i+76)/27));
        }
      }
    }
    for(let k=1;k<10;k++)for(const p of cloud[k])
      dot(p,.65+k*.066,'#3d81de',k*.081);
  }
  // Robot dimensions are in body space. +y is the camera-facing end.
  // One set of hardpoints drives both the aircraft and their map silhouettes.
  const nacelles=[[-103,0],[103,0]];
  const six=seq(6,i=>[95*cos(i*tau/6),95*sin(i*tau/6)]);
  const ducts=[[-48,-48],[48,-48],[-48,48],[48,48]];
  const quad=[[-72,-62],[72,-62],[-72,62],[72,62]];
  const stations=[[0,40,-25],[0,21,-30],[0,32,-32],[0,40,-25]];
  const fleet=[
    [place(126,77,86),.56,-.41,.4,nacelles],
    [place(504,78,130),.56,.17,1.8,six],
    [place(597,214,91),.49,-.39,3.5,ducts],
    [place(304,178,127),.92,.40,4.7,quad]
  ];
  function dronePose(index,t) {
    const [home,size,heading,phase,hubs]=fleet[index];
    const x=home[0]+9*cos(t*.56+phase);
    const y=home[1]+8*sin(t*.64+phase);
    const z=home[2]+6*sin(t*1.17+phase)+2*cos(t*.42+phase);
    const yaw=heading+.095*sin(t*.53+phase);
    const bank=.047*cos(phase+t*.56), pitch=.048*sin(phase+t*.64)-(index===2 ? .15 : 0);
    const c=cos(yaw),s=sin(yaw),cb=cos(bank),sb=sin(bank),cp=cos(pitch),sp=sin(pitch);
    function orient([i,j,k]) {
      const a=cb*i+sb*k, b=cp*j+sp*(sb*i-cb*k), d=sp*j+cp*(cb*k-sb*i);
      return [x+size*(c*a-s*b), y+size*(s*a+c*b), z+size*d];
    }
    const origin=[x,y,z], pos=project(origin);
    return {index,origin,size,pos,yaw,hubs,view:p=>project(orient(p)),phase};
  }
  function shadowAndScan(drone,t) {
    const {origin:[x,y],size,view,index,phase}=drone;
    const big=index===3;
    for(let i=4;i>0;i--) ring([x+9,y-7,altitude(x+9,y-7)+1],(24+9*i)*size,project,navy,null,0,.035,35*size*i/4);
    const cx=x+size*(index===0?42:index===3?-65:-25)+13*sin(.73*t+phase);
    const cy=y+size*61+8*sin(t*.8+phase);
    const u=37*size;
    const cam=view(stations[index]);
    const point=(a,b)=>ground(cx+u*a+u*b*.35,cy+u*b-u*a*.35);
    let corners=[point(-1,-1),point(1,-1),point(1,1),point(-1,1)];
    for(let i=0;i<4;i++){
      const p=corners[i],q=corners[(i+1)%4];
      path([cam,p,q],blue,null,0,big?.059:.035);
      line([cam,p],azure,big?1:.7,big?.46:.36);
      line([p,q],blue,big?1.2:.9,.73);
      line([pMix(p,q,.22),p,pMix(p,corners[(i+3)%4],.26)],blue,1.8);
    }
    const step=sin(t*1.5+phase);
    line([point(-1,step),point(1,step)],azure,big?2:1.25);
    const center=ground(cx,cy);
    dot(center,4.5*size,'white');dot(center,3.3*size,blue);
  }
  function radio(a,b,t,h) {
    let p=a.pos,q=b.pos;
    const at=i=>[lerp(p[0],q[0],i),lerp(p[1],q[1],i)-4*i*(1-i)*h];
    const curve=seq(49,i=>at(i/48));
    line(curve,'#5994eb',1,.42);
    for(let k=0;k<48;k+=2) line([curve[k],curve[k+1]],'#457ddb',1.25,.92);
    const r=(t*.21+a.phase*.31+b.phase*.19)%1;
    const pulse=at(r);
    dot(pulse,8,azure,.14);dot(pulse,4.5,'#fff',.98);dot(pulse,3.3,blue);
  }
  function craft(d,t) {
    const {view:V,size,index,phase,hubs}=d;
    const big=index===3;
    const w=big?1.1:.73;
    const mesh=(pts,fill,stroke=edge,width=w,alpha=1)=>path(pts.map(V),fill,stroke,width,alpha);
    const wire=(pts,color,width,alpha=1)=>line(pts.map(V),color,width,alpha);
    function circle(p,r,fill,stroke=null,width=w,alpha=1) {
      ring(p,r,V,fill,stroke,width,alpha,r,big?32:19);
    }
    function strut(a,b,width) {
      wire([a,b],ink,width*size+1.6);
      wire([a,b],'#466696',width*size);
      wire([a,b],'#a5c3ed',1.15*size);
    }
    function arm([x,y]) {
      const i=Math.sign(x),j=Math.sign(y);
      const a=[i*12,j*13,-6],b=[x,y,1];
      strut(a,b,10);
      wire([[i*16,j*17,-2],[x,y,6]],'#b9d2f1',6*size);
      wire([[i*16,j*17,-1.35],[x,y,6.65]],'#f7fbff',2.5*size);
      wire([[x*.58,y*.58,.7],[x*.72,y*.72,1.4]],blue,8*size);
      const peg=[x*.94,y*.95,-19];
      strut([x*.95,y*.96,0],peg,4.1);
      wire([[peg[0]-2,peg[1]+2,-19],[peg[0]+3,peg[1]-2,-19]],ink,4.6*size);
      for(const [z,r,c] of [[-5,10,navy],[-2,11,edge],[1,11,blue],[3,11,'#a5c2ea'],[7,11,'#edf5ff'],[10,8,navy],[13,7,'#486a9e']])circle([x,y,z],r,c);
      circle([x,y,15],6,'#799cd1',ink,w*.65);
    }
    function rotor([x,y],r=50,z=17,dir=Math.sign(x*y),blades=2) {
      const angle=dir*(t*8.5+phase)+Math.sign(y)*1.4;
      const rim=[x,y,z];
      circle(rim,r,'#dceaff','#618fcf',w,.54);
      const spin=(a,s)=>[x+cos(a)*s*r,y+sin(a)*s*r,z];
      for(let i=0;i<blades;i++) {
        const a=angle+i*tau/blades;
        const swept=seq(10,i=>spin(a-dir*i*.095,1));
        mesh([rim,...swept],'#5995ea',null,0,.16);
        wire(swept,'#457dce',w*1.7,.8);
        mesh([spin(a,.06),spin(a+dir*.16,.42),spin(a+dir*.09,.92),spin(a,1),spin(a-dir*.105,.74),spin(a-dir*.14,.46)],navy,null,0,.78);
        wire([spin(a,.86),spin(a,.96)],azure,size*3.3);
      }
      circle([x,y,z+1],5,navy);
      circle([x,y,z+2.4],3.8,'#cce0ff',ink,w*.6);
      dot(V([x,y,z+3]),size*1.5,blue);
    }
    function hull() {
      const base=[[-14,-34],[14,-34],[24,-17],[22,23],[13,36],[-13,36],[-22,23],[-24,-17]];
      const layer=(s,z)=>base.map(([a,b])=>[a*s,b*s,z]);
      let old=layer(.76,-16);
      for(const [scale,z,colors] of [
        [1,-7,[ink,navy,ink,navy,ink,navy,ink,navy]],
        [1.025,1,[edge,navy,edge,navy,blue,edge,navy,edge]],
        [.87,10,['#a2bfe9','#a7bbe0','#6994d0','#7aabeb','#bdd6f6','#d6e9ff','#a7caff','#e4f0ff']]
      ]){
        const cur=layer(scale,z);
        for(let i=0;i<8;i++) {
          const j=(i+1)%8;
          mesh([old[i],old[j],cur[j],cur[i]],colors[i],navy,w*.72);
        }
        mesh(cur,'#f3f9ff',navy,w);
        old=cur;
      }
      mesh([[-10,-21,11],[10,-21,11],[15,-5,11],[10,17,11],[0,26,11],[-10,17,11],[-15,-5,11]],'#cfdef1','#95b1da',.85);
      mesh([[-9,-20,12],[9,-20,12],[12,-5,12],[8,15,12],[0,21,12],[-8,15,12],[-12,-5,12]],'#fff',null);
      mesh([[-6,3,12],[0,8,12],[6,3,12],[5,10,12],[0,15,12],[-5,10,12]],blue,null);
      for(let i=0;i<3;i++)wire([[-6,-15+i*4,12],[6,-15+i*4,12]],edge,1.5*size);
      for(const side of [-1,1]){
        wire([[side*19.5,-9,11],[side*18.6,10,11]],blue,size*3.8);
        dot(V([side*13,32,3]),size*2.5,ink);
        dot(V([side*13,32,3]),size*1.35,'#bbe8ff');
      }
    }
    function camera() {
      const [,mount,base]=stations[index];
      const box=(y,s)=>[[-12,y,9],[-9,y,12],[9,y,12],[12,y,9],[12,y,-9],[9,y,-12],[-9,y,-12],[-12,y,-9]].map(([x,y,z])=>[x*s,mount+y-40,z*s+base+12]);
      const a=box(23,.8),b=box(41,1);
      for(let i=0;i<8;i++)mesh([a[i],a[(i+1)%8],b[(i+1)%8],b[i]],i===1?'#6f94c7':navy,ink,.6);
      mesh(b,'#193b70',ink,w);
      function lens(y,r,c){
        mesh(seq(20,i=>[r*cos(i*tau/20),mount+y-40,r*sin(i*tau/20)+base+12]),c,null);
      }
      lens(42,9.7,'#c3dbfc');lens(43,8,ink);lens(44,5.8,'#14478e');lens(44.5,3.5,ink);
      dot(V([-2,mount+5,base+15]),size*1.9,'#fff');
      dot(V(stations[index]),size*1.6,'#8cc4ff');
    }
    // Survey aircraft in hover. The two rotors clear the wing tips and
    // counter-rotate. A tapered fuselage carries the nose camera and twin fins.
    if(index===0){
      for(const s of [-1,1]){
        const skin=(points,fill,outline=navy)=>mesh(points.map(([x,y,z])=>[s*x,y,z]),fill,outline);
        skin([[0,-83,3],[49,-81,5],[51,-68,5],[0,-58,3]],'#d9e9fb');
        skin([[23,-67,5],[38,-86,34],[57,-84,35],[40,-64,5]],blue);
        skin([[26,-67,5],[36,-81,26],[51,-79,26],[39,-64,5]],'#f0f8ff',null);
        skin([[0,24,0],[105,9,0],[105,9,-6],[0,24,-8]],edge);
        skin([[0,-22,0],[104,-13,0],[105,9,0],[0,24,0]],'#f6fbff');
        skin([[16,-21,1],[95,-13,1],[95,-6,1],[20,-10,1]],'#a5c7f5',null);
        skin([[67,-15,1],[79,-14,1],[79,12,1],[67,14,1]],blue,null);
        wire([[s*26,16,1],[s*59,11,1]],'#76a0cd',w);
        const x=s*103;
        strut([x,-18,1],[x,15,1],15);
        for(const [z,r,c] of [[-5,12,ink],[2,13,blue],[7,13,'#dbeaff'],[14,10,navy],[21,7,'#a9ccff']])circle([x,0,z],r,c);
        rotor([x,0],47,25,s,3);
      }
      const body=[[-7,-81],[-21,-4],[-19,30],[-10,48],[10,48],[19,30],[21,-4],[7,-81]];
      for(const [scale,z,c] of [[.93,-10,navy],[1,0,blue],[.94,6,'#d6e8fa'],[.72,12,'#fff']])
        mesh(body.map(([x,y])=>[x*scale,y*scale,z]),c);
      mesh([[-10,5,13],[0,-13,15],[10,5,13],[10,25,11],[0,36,8],[-10,25,11]],navy);
      mesh([[-8,4,13],[0,-8,16],[5,4,13],[-5,24,13]],azure,null);
      camera();
      return;
    }
    // Six arms support the larger mapping payload. Skids extend below the
    // scanner so the optical window stays clear of the ground on landing.
    if(index===1){
      for(const s of [-1,1]){
        for(const k of [-1,1])strut([s*19,k*14,-5],[s*35,k*21,-39],4);
        wire([[s*35,-39,-39],[s*35,33,-39],[s*35,39,-34]],ink,4);
        wire([[s*35,-39,-37],[s*35,33,-37],[s*35,39,-32]],'#8cb5ea',1.6);
      }
      for(const [x,y] of hubs){
        strut([x*.19,y*.19,-6],[x,y,1],8);
        wire([[x*.57,y*.57,-1],[x*.77,y*.77,0]],blue,size*8);
        for(const [z,r,c] of [[-8,10,ink],[-3,11,blue],[2,11,'#aac8f0'],[6,10,'#fff'],[11,7,navy]])circle([x,y,z],r,c);
      }
      for(const [z,r,c] of [[-31,16,ink],[-26,19,blue],[-21,19,'#ebf6ff'],[-15,17,navy]])
        circle([0,16,z],r,c);
      dot(V(stations[index]),2.6,azure);
      for(const [z,r,c] of [[-15,.30,ink],[-6,.35,navy],[1,.35,blue],[7,.32,'#eaf5ff'],[11,.24,edge]])
        mesh(hubs.map(([x,y])=>[x*r,y*r,z]),c);
      strut([0,0,10],[0,0,26],4);
      circle([0,0,25],15,blue);
      circle([0,0,30],15,'#edf8ff',navy);
      circle([0,0,31],9,'#a6ccff');
      hubs.forEach((p,i)=>rotor(p,40,15,i%2?1:-1));
      return;
    }
    // Close inspection quad. Annular guards sit outside each rotor disk.
    if(index===2){
      for(const [x,y] of hubs){
        strut([0,0,0],[x,y,0],10);
        for(const s of [-1,1])wire([[x-s*31,y-31,0],[x+s*31,y+31,0]],edge,1.3);
        circle([x,y,0],10,navy);
        circle([x,y,6],9,blue);
        rotor([x,y],40,9);
        for(const [z,c,b] of [[-4,ink,4.6],[1,blue,4],[6,'#d7ecff',3],[10,navy,1.2]])
          circle([x,y,z],45,null,c,b);
      }
      for(const [z,r,c] of [[-8,26,ink],[2,28,blue],[10,24,'#ddedff'],[15,19,'#fff']])
        circle([0,0,z],r,c,navy);
      circle([0,0,16],10,blue);
      camera();
      return;
    }
    const rear=hubs.slice(0,2),near=hubs.slice(2);
    rear.forEach(arm);
    rear.forEach(p=>rotor(p));
    near.forEach(arm);
    hull();camera();
    near.forEach(p=>rotor(p));
  }
  function prepare(c) {
    c.setTransform(density,0,0,density,0,0);
    c.lineJoin='round';c.lineCap='round';
  }
  // Top view uses the same poses, terrain and projected camera centers as the 3D scene.
  const xy=(x,y)=>[380+x*.94,201+y*.76];
  function mapBase(){
    ctx=plan.getContext('2d');prepare(ctx);
    ctx.clearRect(0,0,W,H);
    const grid=8;
    for(let j=-32;j<=32;j++)for(let i=-50;i<=44;i++){
      const x=i*grid,y=j*grid;
      const pt=xy(x,y),r=((pt[0]-360)/361)**2+((pt[1]-205)/207)**2;
      if(r>=1)continue;
      const z=altitude(x,y),alpha=Math.min(1,(1-r)*3);
      dot(pt,Math.max(1,1.2+z/60),blue,(.16+z/120)*alpha);
      // Connect equal-height crossings in neighboring grid cells.
      const cell=[[x,y],[x+grid,y],[x+grid,y+grid],[x,y+grid]];
      const heights=cell.map(([u,v])=>altitude(u,v));
      for(let contour=10;contour<=80;contour+=10){
        const linePts=[];
        for(let n=0;n<4;n++){
          const m=(n+1)%4;
          if((heights[n]<contour)!==(heights[m]<contour)){
            const f=(contour-heights[n])/(heights[m]-heights[n]);
            linePts.push(xy(...pMix(cell[n],cell[m],f)));
          }
        }
        if(linePts.length===2)line(linePts,'#426ec0',1.3,.35*alpha);
      }
    }
  }
  function mapDraw(flight,t){
    const units=flight.map(item=>({...item,pos:xy(...item.origin)}));
    if(linked)for(const [a,b] of [[0,1],[0,3],[1,3],[1,2],[2,3]])radio(units[a],units[b],t,0);
    for(const {pos:[x,y],size,index,origin:[ox,oy],phase,yaw,hubs} of units){
      const px=ox+size*(index===0?42:index===3?-65:-25)+13*sin(.73*t+phase);
      const py=oy+size*61+8*sin(t*.8+phase);
      const u=37*size;
      const point=(a,b)=>xy(px+u*a+u*b*.35,py+u*b-u*a*.35);
      const area=[point(-1,-1),point(1,-1),point(1,1),point(-1,1)];
      path(area,blue,blue,3,.18);
      path(area,null,blue,1.5,.88,true);
      const v=sin(t*1.5+phase);
      line([point(-1,v),point(1,v)],blue,2);
      line([[x,y],xy(px,py)],blue,1.7,.7);
      dot(xy(px,py),4.3,blue);
      const marker=(a,b)=>[x+a*cos(yaw)-b*sin(yaw),y+a*sin(yaw)+b*cos(yaw)];
      if(index===0){
        line([marker(0,-20),marker(0,16)],navy,7);
        line([marker(-12,-19),marker(12,-19)],blue,4);
      }
      for(const [a,b] of hubs){
        const gain=index===2 ? .32 : .24;
        const p=marker(a*gain,b*gain);
        line([[x,y],p],navy,index===0?9:4);
        if(index===2)dot(p,11,blue);
        dot(p,9,'#d7e8ff');dot(p,5,edge);dot(p,2,'white');
      }
      dot([x,y],14,ink);
      ctx.fillStyle='#fff';ctx.font='bold 15px Segoe UI, sans-serif';ctx.textAlign='center';ctx.fillText(String(index+1),x,y+5);
    }
    ctx.textAlign='left';ctx.globalAlpha=1;ctx.fillStyle=navy;ctx.font='600 17px Segoe UI, sans-serif';
    ctx.fillText(linked?'Shared observations':'Independent scans',32,380);
  }
  function draw(t) {
    ctx=sky;prepare(sky);
    ctx.clearRect(0,0,W,H);ctx.globalAlpha=1;
    ctx.drawImage(overhead?plan:earth,0,0,W,H);
    const d=fleet.map((_,i)=>dronePose(i,t));
    if(overhead){mapDraw(d,t);return}
    d.forEach(v=>shadowAndScan(v,t));
    if(linked){
    radio(d[0],d[1],t,47);
    radio(d[0],d[3],t,26);
    radio(d[1],d[3],t,25);
    radio(d[1],d[2],t,10);
    radio(d[2],d[3],t,6);
    }
    d.forEach(v=>craft(v,t));
  }
  let tick=0,last=0,time=0,inFrame=true,linked=true;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing=!motion.matches;
  function frame(now) {
    if(!last || now-last>=1000/30-.5){
      if(last)time+=Math.min(.08,(now-last)/1000);
      last=now;draw(time);
    }
    tick=requestAnimationFrame(frame);
  }
  function sync(){
    if(playing && inFrame && !document.hidden){
      if(!tick)tick=requestAnimationFrame(frame);
    }else{
      cancelAnimationFrame(tick);tick=0;last=0;
    }
  }
  function setPlaying(value) {
    playing=value;sync();return playing;
  }
  window.swarmControl={
    get playing(){return playing},
    changeView(){
      if(!overhead && plan.width!==el.width){plan.width=el.width;plan.height=el.height;mapBase()}
      overhead=!overhead;draw(time);return overhead;
    },
    changeLinks(){linked=!linked;draw(time);return linked;},
    play:()=>setPlaying(true),pause:()=>setPlaying(false),toggle:()=>setPlaying(!playing)
  };
  function resize() {
    const px=Math.max(720,Math.min(1800,Math.round(el.clientWidth*(window.devicePixelRatio||1))));
    const height=Math.round(px*H/W);
    if(el.width===px && el.height===height && density)return;
    density=px/W;el.width=earth.width=px;el.height=earth.height=height;
    ctx=earth.getContext('2d');prepare(ctx);terrain();
    if(overhead){plan.width=px;plan.height=height;mapBase()}
    draw(time);
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(items=>{inFrame=items[0].isIntersecting;sync()});
    observer.observe(el);
  }
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(el);
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener?.('change',e=>setPlaying(!e.matches));
  resize();sync();
})();
