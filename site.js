'use strict';
function revealProject(){
 if(!location.hash)return;
 const el=document.getElementById(location.hash.slice(1));
 const group=el?.closest('.older');
 if(group&&!group.open){group.open=true;el.scrollIntoView()}
}
window.addEventListener('hashchange',revealProject);
revealProject();
const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
function toggle(state){menu.setAttribute('aria-expanded',String(state));nav.classList.toggle('show',state)}
menu.onclick=()=>toggle(!nav.classList.contains('show'));
nav.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){toggle(false);menu.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)});
const crumb=document.querySelector('.crumb'),detail=document.querySelector('.detail h1');
if(crumb&&detail&&'IntersectionObserver' in window){
 new IntersectionObserver(([entry])=>{
   crumb.hidden=entry.isIntersecting||entry.boundingClientRect.top>90;
 },{rootMargin:'-74px 0px 0px 0px'}).observe(detail);
}
const motion=document.getElementById('motion'),swarm=window.swarmControl;
if(motion && swarm){
 const sharing=document.getElementById('sharing'),canvas=document.getElementById('swarm');
 const view=document.getElementById('view');
 let mapped=false;
 const describe=()=>{
   const connected=sharing?.getAttribute('aria-pressed')==='true';
   canvas.setAttribute('aria-label',(mapped?'Overhead view. ':'3D view. ')+'A tiltrotor, a hexacopter and two quadcopters scan separate areas '+(connected?'and share their observations.':'independently.'));
 };
 if(view){
   view.hidden=false;
   view.onclick=()=>{mapped=swarm.changeView();view.textContent=mapped?'3D view':'Map view';describe()};
 }
 if(sharing){
   sharing.hidden=false;
   sharing.onclick=()=>{
     const enabled=swarm.changeLinks();
     sharing.setAttribute('aria-pressed',String(enabled));
     sharing.textContent='Data links '+(enabled?'on':'off');
     describe();
   };
 }
 const updateMotion=()=>{
   motion.hidden=false;
   motion.textContent=swarm.playing?'Pause':'Play';
   motion.setAttribute('aria-label',motion.textContent+' swarm animation');
 };
 motion.onclick=()=>{swarm.toggle();updateMotion()};
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',updateMotion);
 updateMotion();
}
for(const a of document.querySelectorAll('[data-video]')){
 const d=document.getElementById(a.dataset.video);
 if(!d?.showModal)continue;
 a.setAttribute('aria-haspopup','dialog');
 a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();d.showModal();
   const v=d.querySelector('video');
   if(!d.querySelector('.player'))setupPlayer(d,v);
   if(v._pendingSeek)v.removeEventListener('loadedmetadata',v._pendingSeek);
   if(a.dataset.time!==undefined){
     const seek=()=>{v.currentTime=Number(a.dataset.time)};
     v._pendingSeek=seek;
     if(v.readyState)seek();else v.addEventListener('loadedmetadata',seek,{once:true});
   }else if(v.ended||d.dataset.jumped==='yes')v.currentTime=0;
   d.dataset.jumped=a.dataset.time!==undefined?'yes':'no';
   v.play().catch(()=>{});
 }
}
for(const d of document.querySelectorAll('dialog')){
 d.onclose=()=>d.querySelector('video').pause();
 d.onclick=e=>{if(e.target===d)d.close()};
}
// The films contain open captions. Keep the playback controls below the picture.
function setupPlayer(d,v){
 const bar=document.createElement('div');
 bar.className='player';
 bar.innerHTML='<button type="button" class="run">Play</button><span class="clock"></span>'+
   '<input aria-label="Video position" type="range" value="0" min="0" max="1" step=".1">'+
   '<button type="button" class="sound">Mute</button><button class="expand" type="button" aria-label="Full screen" title="Full screen"><svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 8V2H8 M12 2H18V8 M18 12V18H12 M8 18H2V12"/></svg></button>';
 const play=bar.querySelector('.run'),seek=bar.querySelector('input'),clock=bar.querySelector('.clock');
 const mute=bar.querySelector('.sound'),full=bar.querySelector('.expand');
 const stamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const paint=()=>{
   play.textContent=v.ended?'Replay':v.paused?'Play':'Pause';
   mute.textContent=v.muted?'Unmute':'Mute';
   if(!Number.isFinite(v.duration))return;
   seek.max=v.duration;seek.value=v.currentTime;
   clock.textContent=stamp(v.currentTime)+' / '+stamp(Math.round(v.duration));
   seek.setAttribute('aria-valuetext',clock.textContent);
 };
 play.onclick=v.onclick=()=>{if(!v.controls)v.paused?v.play().catch(()=>{}):v.pause()};
 seek.oninput=()=>{v.currentTime=Number(seek.value)};
 mute.onclick=()=>{v.muted=!v.muted};
 if(document.fullscreenEnabled && v.requestFullscreen){
   full.onclick=()=>v.requestFullscreen().catch(()=>{});
   v.addEventListener('fullscreenchange',()=>{v.controls=document.fullscreenElement===v});
 }else if(v.webkitEnterFullscreen)full.onclick=()=>v.webkitEnterFullscreen();
 else full.hidden=true;
 for(const event of ['loadedmetadata','timeupdate','play','pause','ended','volumechange'])v.addEventListener(event,paint);
 const cue=document.createElement('div'),track=v.textTracks[0];
 cue.className='mobile-cue';
 if(track){
   track.mode='hidden';
   track.addEventListener('cuechange',()=>{cue.textContent=track.activeCues?.[0]?.text || ''});
   v.after(cue,bar);
 }else v.after(bar);
 for(const button of d.querySelectorAll('[data-jump]')){
   button.onclick=()=>{
     if(v._pendingSeek)v.removeEventListener('loadedmetadata',v._pendingSeek);
     const jump=()=>{v.currentTime=Number(button.dataset.jump)};
     v._pendingSeek=jump;
     if(v.readyState)jump();else v.addEventListener('loadedmetadata',jump,{once:true});
     v.play().catch(()=>{});
   };
 }
 v.controls=false;paint();
}
function projectTerm(raw,word){
  const exact={'c++':'c++','cpp':'c++','js':'javascript','c#':'c#','csharp':'c#','py':'python','pytorch':'pytorch','java':'java','matlab':'matlab','ros':'ros','git':'git','c':'c','sql':'sql','ai':'ai','ml':'ml','rl':'rl'};
  if(!word)return true;
  if(Object.hasOwn(exact,word)){
    const terms=raw.match(/[a-z0-9]+(?:\+\+|#)?/g)||[];
    if(word==='ml'&&raw.includes('machine learning'))return true;
    if(word==='rl'&&raw.includes('reinforcement learning'))return true;
    return terms.includes(exact[word]);
  }
  return raw.includes(word);
}
const search=document.querySelector('input[type=search]');
if(search){
 const items=[...document.querySelectorAll('.entry')],filters=[...document.querySelectorAll('[data-tag]')];
 let tag='';
 function apply(){
   let n=0;
   const query=search.value.trim().toLowerCase().split(/\s+/);
   try{history.replaceState({tag,term:search.value},'')}catch{}
   for(const a of items){
     a.hidden=!((!tag||a.dataset.tags.split('|').includes(tag))&&query.every(word=>projectTerm(a.dataset.keywords.toLowerCase(),word)||(/[\u3400-\u9fff]/.test(word)&&a.textContent.toLowerCase().includes(word))));
     if(!a.hidden)n++;
   }
   for(const b of filters)b.setAttribute('aria-pressed',String(tag===b.dataset.tag));
   document.querySelector('#count').textContent=n+(n===1?' project page':' project pages');
   document.querySelector('#reset').hidden=!(tag||search.value.trim());
   document.querySelector('#empty').hidden=n>0;
 }
 for(const b of filters)b.onclick=()=>{tag=tag===b.dataset.tag?'':b.dataset.tag;apply()};
 search.oninput=apply;
 document.querySelector('#reset').onclick=()=>{tag='';search.value='';apply();search.focus()};
 function restore(){
   const state=history.state;
   if(state&&typeof state.term==='string'){
     search.value=state.term;
     tag=filters.some(b=>b.dataset.tag===state.tag)?state.tag:'';
   }
   apply();
 }
 window.addEventListener('pageshow',restore);restore();
}

for(const box of document.querySelectorAll('.metric')){
 const row=box.querySelector('.metric-tabs');
 const buttons=[...row.querySelectorAll('button')];
 const select=active=>buttons.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===active));
   document.getElementById(b.getAttribute('aria-controls')).hidden=i!==active;
 });
 buttons.forEach((b,i)=>b.onclick=()=>select(i));
 select(0);row.hidden=false;
}

const trail=document.querySelector('.trail');
if(trail){
 const anchors=[...trail.querySelectorAll('aside a')];
 const sections=anchors.map(a=>document.getElementById(a.hash.slice(1)));
 let queued=false;
 const markSection=()=>{
   const line=Math.min(240,innerHeight*.33);
   const active=sections.reduce((cur,el,i)=>el.getBoundingClientRect().top<=line?i:cur,0);
   for(const [i,a] of anchors.entries()){
     if(i===active)a.setAttribute('aria-current','location');
     else a.removeAttribute('aria-current');
   }
   queued=false;
 };
 const queue=()=>{if(!queued){queued=true;requestAnimationFrame(markSection)}};
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',queue);markSection();
}
