// Local playback only. The compiled test records never execute inside the page.
(() => {
  const all=(root,q)=>[...root.querySelectorAll(q)];
  const press=(button,value)=>button.setAttribute('aria-pressed',String(value));
  function stop(root){
    for (const v of all(root,'video')) v.pause();
  }
  for(const holder of all(document,'[data-rx-steps]')){
    const controls=all(holder,'[data-rx-pick]'),steps=all(holder,'[data-rx-step]');
    controls.forEach((b,i)=>b.addEventListener('click',()=>{
      controls.forEach((c,j)=>press(c,j===i));
      steps.forEach((s,j)=>{if(j!==i)stop(s);s.hidden=j!==i});
    }));
  }
  for (const holder of all(document,'.rx-motion')){
    const video=holder.querySelector('video'),label=holder.querySelector('[data-rx-frame]');
    const buttons=all(holder,'[data-jump-frame]');
    const update=()=>{
      const tick=Math.min(89,Math.floor(video.currentTime*30+0.0001));
      label.textContent='Frame '+String(tick).padStart(2,'0')+' / 89';
      buttons.forEach(b=>press(b,+b.dataset.jumpFrame===tick&&video.paused));
    };
    for (const event of ['timeupdate','seeked','pause','play']) video.addEventListener(event,update);
    buttons.forEach(b=>b.addEventListener('click',()=>{
      video.pause();
      // Seek into the selected frame rather than the preceding sample boundary.
      video.currentTime=(+b.dataset.jumpFrame+0.25)/30;
      update();
    }));
  }
  const root=document.querySelector('#runs');
  if(root){
    const buttons=all(root,'[data-rx-case]');
    function show(key) {
      const target=buttons.find(b=>b.dataset.rxCase===key);
      if(!target)return;
      for(const b of buttons){
        const pane=document.getElementById(b.getAttribute('aria-controls'));
        press(b,b===target);
        if(b!==target)stop(pane);
        pane.hidden=b!==target;
      }
    }
    for(const b of buttons)b.addEventListener('click',()=>{
      show(b.dataset.rxCase);
      try{history.replaceState(null,'','#case-'+b.dataset.rxCase)}catch{}
    });
    function follow(){
      const match=location.hash.match(/^#case-(sweep|room|adventure|battle|tests|art)$/);
      if(!match&&location.hash!=='#runs')return;
      show(match?match[1]:'sweep');
      requestAnimationFrame(()=>root.scrollIntoView({block:'start'}));
    }
    window.addEventListener('hashchange',follow);
    window.addEventListener('load',follow,{once:true});follow();
  }
  window.addEventListener('pagehide',()=>all(document,'.rx-screen').forEach(stop));
})();
(() => {
  const root=document.querySelector('.archive-proof');
  if(!root)return;
  const status=root.querySelector('.e-caption');
  const choice=root.querySelector('#aid-label');
  if(choice){
    const draw=()=>{
      const selected=choice.selectedOptions[0];
      const [b,d]=selected.value.split(',').map(Number);
      const bars=root.querySelectorAll('.e-bars i span');
      const labels=root.querySelectorAll('.e-bars strong');
      [b,d].forEach((v,i)=>{bars[i].style.width=v*100+'%';labels[i].textContent=v.toFixed(3)});
      status.textContent=selected.text+' · '+(d>b?'DistilBERT':'BERT')+' led by '+Math.abs(d-b).toFixed(3)+' F1 on this category. The two models can rank differently on another label.';
    };
    choice.addEventListener('change',draw);
    draw();
  }
})();

// The Python test cases are rendered in the document. Work offline, without fetch.
(() => {
  const panel = document.getElementById('study-check');
  if (!panel) return;
  const choices = panel.querySelector('.sc-choices');
  const buttons = [...choices.querySelectorAll('[data-study-choice]')];
  const cases = [...panel.querySelectorAll('[data-study-case]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const selected = button.getAttribute('aria-controls');
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      for (const item of cases) item.hidden = item.id !== selected;
    });
  }
  choices.hidden = false;
})();


(() => {
  const photo=document.querySelector('.photo-comparison');
  if(photo){
    const labels=[...document.querySelectorAll('[data-pair-copy]')];
    const picks=[...document.querySelectorAll('[data-pair]')];
    function renderPair(i){
      labels.forEach((l,n)=>l.hidden=i!==n);
      picks.forEach((p,n)=>p.setAttribute('aria-pressed',String(i===n)));
    }
    picks.forEach((p,i)=>p.addEventListener('click',()=>{
      photo.pause();photo.currentTime=2*i+.25;renderPair(i);
    }));
    for(const name of ['timeupdate','seeked','pause','ended'])photo.addEventListener(name,()=>{
      renderPair(Math.min(7,Math.floor(photo.currentTime/2)));
    });
  }
  for(const root of document.querySelectorAll('.run-meter')){
    const btn=root.querySelector('[data-timing]');
    const rows=[...root.querySelectorAll('[data-count]')];
    let clock=null,started;
    function draw(elapsed){
      for(const row of rows){
        const i=Math.floor(elapsed/(+row.dataset.delay))%(+row.dataset.count);
        row.querySelector('p:last-child span').textContent='Frame '+(i+1);
        row.querySelectorAll('i').forEach((tick,n)=>{
          tick.classList.toggle('live',i===n);
          tick.classList.toggle('seen',n<i);
        });
      }
    }
    function stop(){
      clearInterval(clock);clock=null;
      btn.setAttribute('aria-pressed','false');btn.textContent='Compare loops';
    }
    draw(0);
    btn.addEventListener('click',()=>{
      if(clock!==null){stop();return}
      started=performance.now();draw(0);
      btn.setAttribute('aria-pressed','true');btn.textContent='Pause';
      clock=setInterval(()=>{
        if(root.closest('[hidden]')||document.hidden||performance.now()-started>=13200){stop();return}
        draw(performance.now()-started);
      },30);
    });
    window.addEventListener('pagehide',stop);
  }
})();
