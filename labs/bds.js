(() => {
  'use strict';
  const recording = new URL('../media/bds-demo.mp4', document.currentScript.src).href;
  const root=document.getElementById('lab');
  if(!root)return;
  const rows=[['A17',5],['B08',3],['C26',4],['D03',2],['E15',6]];
  const routes=[
    ['Plan','Two linked tasks','M4 4h6v6H4z M14 14h6v6h-6z M4 14h6v6H4z M7 10v4 M7 12h10v2'],
    ['Retrieve','Code 3','M3 4q5-2 9 1q4-3 9-1v15q-5-2-9 1q-4-3-9-1z M12 5v15 M6 8h3 M15 8h3'],
    ['Query','Matching rows','M4 5a8 3 0 1 0 16 0a8 3 0 1 0-16 0v14a8 3 0 0 0 16 0V5 M4 12a8 3 0 0 0 16 0'],
    ['Report','Cited answer','M5 2h10l4 4v16H5z M14 2v5h5 M8 11h8 M8 15h8 M8 19h5']
  ];
  const photoRoute=[
    ['Plan','Photo input',routes[0][2]],
    ['Detect','3 regions','M4 10V4h6 M14 4h6v6 M20 14v6h-6 M10 20H4v-6 M9 9h6v6H9z'],
    ['Review','61.1% score','M2 12q10-16 20 0Q12 28 2 12z M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0'],
    ['Report','Finding',routes[3][2]]
  ];
  function pathMarkup(route){return route.map(([label,note,path],i)=>'<button type="button" data-step="'+i+'"><svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'+label+'<small>'+note+'</small></button>' ).join('<i aria-hidden="true"></i>')}
  root.innerHTML='<style>'+
    '#lab .bd{container-type:inline-size;background:linear-gradient(122deg,#ecf3ff,#f9fbff);border:1px solid #cfddf3;color:#102854;border-radius:16px;padding:clamp(13px,2.3vw,24px)}'+
    '#lab .bd-ask{display:flex;align-items:center;flex-wrap:wrap;gap:10px 18px;justify-content:space-between;font-size:16px;line-height:1.4}'+
    '#lab .bd-ask button{color:#174fae;font-weight:650;font-size:14px;min-height:40px}'+
    '#lab .bd-path{display:grid;grid-template-columns:repeat(3,minmax(0,1fr) clamp(10px,4cqi,38px)) minmax(0,1fr);margin:20px 0}'+
    '#lab .bd-path button{position:relative;display:grid;justify-items:center;padding:14px 2px;border:1px solid #c2d3ef;color:#50678a;background:white;border-radius:10px;font-size:16px;line-height:1.35;font-weight:650}'+
    '#lab .bd-path button svg{margin-bottom:6px}#lab .bd-path button small{font:13px/1.5 var(--mono);margin-top:5px}'+
    '#lab .bd-path button[data-passed]{border-color:#7398d6;color:#154d9c;background:#dfebff}'+
    '#lab .bd-path button[aria-current]{color:white;background:#174fae;border-color:#174fae;box-shadow:0 5px 12px #15448822}'+
    '#lab .bd-path i{position:relative;align-self:center;height:2px;background:#bdcee9}'+
    '#lab .bd-path button[data-passed]+i{background:#396bd3}'+
    '#lab .bd-path button[data-send]+i:before{content:"";position:absolute;left:0;top:-3px;height:8px;width:8px;background:#1a59de;border-radius:100%;z-index:1;animation:handoff .72s both ease-in-out}'+
    '@keyframes handoff{0%{opacity:0;transform:translateX(-3px)}20%,80%{opacity:1}100%{opacity:0;transform:translateX(calc(clamp(10px,4cqi,38px) - 3px))}}'+
    '@media(prefers-reduced-motion:reduce){#lab .bd-path button[data-send]+i:before{animation:none;display:none}}'+
    '#lab .bd-work{display:grid;grid-template-columns:1.08fr 1fr;gap:24px;align-items:center;background:white;border:1px solid #d4e0f4;border-radius:11px;padding:clamp(16px,3cqi,28px);min-height:230px;font-size:15px;line-height:1.52;color:#324b71}'+
    '#lab .bd-title{font:600 21px/1.25 Segoe UI,sans-serif;color:#102854;margin:6px 0 10px}'+
    '#lab .bd-work small{display:block;font:600 12px var(--mono);color:#1856bc;letter-spacing:.08em;text-transform:uppercase}'+
    '#lab .bd-work code{display:block;background:#102854;color:#e7f2ff;border-radius:8px;padding:10px;margin-top:12px;white-space:pre-wrap;font:13px/1.6 var(--mono)}'+
    '#lab .bd-paper{border-left:3px solid #467ede;background:#f2f6fe;padding:12px 16px;font-size:14px}'+
    '#lab .bd-paper b{display:block;color:#114493;margin-bottom:4px}#lab .bd-paper+.bd-paper{margin-top:8px}'+
    '#lab .bd-table{width:100%;border-spacing:0 3px;text-align:center;font:14px/1.85 var(--mono)}'+
    '#lab .bd-table th{font-size:13px}#lab .bd-table .hit{background:#dfeaff;color:#133f96;font-weight:650}'+
    '#lab .bd-source{color:#1356ba;font-weight:650;text-decoration:underline;text-underline-offset:3px;min-height:38px;margin-right:14px}'+
    '#lab .bd-foot{margin-top:15px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}'+
    '#lab .bd-next{font-weight:600;font-size:14px;padding:10px 18px;color:white;background:#174fae;border-radius:8px}'+
    '#lab .bd-foot span{color:#40597e;font-size:13px}'+
    '@container(max-width:620px){#lab .bd-work{grid-template-columns:1fr;gap:16px}#lab .bd-path button small{display:none}#lab .bd-path button{font-size:clamp(11px,3.5cqi,15px);padding:12px 0}#lab .bd-path{margin:12px 0}#lab .bd-ask{gap:4px}}'+
    '#lab .bd-frame{position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:8px;background:#f2f6fe;margin-bottom:6px;display:grid;place-items:center}'+
    '#lab .bd-frame video{pointer-events:none;position:absolute;width:157.64%;height:auto;max-width:none;top:-27%;left:-6.9%}'+
    '#lab .bd-frame.closeup video{width:304.76%;top:-98.2%;left:-13.33%}'+
    '#lab .bd-frame span{max-width:86%;text-align:center;color:#304a75;font-size:14px}'+
    '#lab .bd-caption{font-size:13px;color:#3b5276}'+
    '#lab .bd-path button{min-width:0}#lab .bd-work>div{min-width:0}'+
    '@media(min-width:850px) and (max-height:740px){#lab .bd{padding:14px}#lab .bd-path{margin:10px 0}#lab .bd-path button{padding:7px 2px}#lab .bd-work{padding:16px;min-height:175px}#lab .bd-foot{margin-top:10px}}'+
    '@container(max-width:300px){#lab .bd-path button{font-size:10.5px}}'+
    '</style><div class="lab-controls bd-select" role="group" aria-label="Choose an example"><button type="button" data-bd-mode="records" aria-pressed="true">Bridge records</button><button type="button" data-bd-mode="photo" aria-pressed="false">Inspection photo</button></div><div class="bd"><div class="bd-ask"><strong>Which bridges have a substructure rated serious or worse?</strong><button type="button" class="bd-auto">▶ Play workflow</button></div>'+
    '<div class="bd-path" role="group" aria-label="Trace the evidence in four steps">'+pathMarkup(routes)+'</div>'+
    '<div class="bd-work" aria-live="polite"></div><div class="bd-foot"><span>Fictional rows · No image or scoring task needed</span><button type="button" class="bd-next"></button></div></div>';
  const find=s=>root.querySelector(s),play=find('.bd-auto'),next=find('.bd-next');
  let step=0,timer,photo=false,steps=[...root.querySelectorAll('[data-step]')];
  const code=3;
  const matches=rows.filter(row=>row[1]<=code);
  const table='<table class="bd-table" aria-label="Sample rows for query Q1"><thead><tr><th scope="col">Bridge</th><th scope="col">Code</th><th scope="col">Result</th></tr></thead><tbody>'+rows.map(([id,n])=>'<tr class="'+(n<=code?'hit':'')+'"><td>'+id+'</td><td>'+n+'</td><td>'+(n<=code?'Include':'Skip')+'</td></tr>').join('')+'</tbody></table>';
  const pane=(a,b)=>'<div class="bd-paper"><b>'+a+'</b>'+b+'</div>';
  const stages=[
    ['Planning agent','Resolve the term first','The planner creates two tasks at once. The database query must wait until the retrieval agent finds the rating threshold.',
      pane('Task 1  ·  Ready','Find the definition of “serious” in the coding guide.')+pane('Task 2  ·  Waiting for task 1','Select substructures at or below the returned code.')],
    ['Knowledge retrieval agent','Turn a word into a filter','The agent finds the condition rating in the manual. Lower numbers indicate worse conditions. The SQL agent now has the cutoff and its source.',
      pane('K1  ·  Coding Guide','Substructure condition rating<br><strong>3 &nbsp; Serious</strong>')+pane('Passed to the SQL agent','Substructure rating ≤ '+code)],
    ['SQL agent','Read the matching records','The table shows five input rows. The SQL agent sends just the highlighted matches to the report agent as Q1.<code>SELECT bridge_id, rating\nFROM substructures\nWHERE rating &lt;= '+code+'</code>',table],
    ['Report agent','Two sources support the answer','The report combines the definition with the returned records. Select a citation to inspect its source, then return to Report.',
      pane('L2 report  ·  Sample records','<strong>'+matches.length+' bridges</strong> meet the condition. '+matches.map(([id,n])=>id+' has a rating of '+n).join(' and ')+'.<br><button class="bd-source" data-cite="1">[K1] Definition</button><button class="bd-source" data-cite="2">[Q1] Rows</button>')]
  ];
  // Reuse still frames in the local walkthrough. Never play audio or simulate an inference call.
  function frame(time,caption,zoom=false){
    return '<div class="bd-frame'+(zoom?' closeup':'')+'" role="img" aria-label="'+caption+'"><span>Loading the inspection frame…</span>'+
      '<video aria-hidden="true" playsinline muted disablepictureinpicture preload="auto" tabindex="-1" data-still="'+time+'"></video></div>'+
      '<div class="bd-caption">'+caption+'</div>';
  }
  const photoStages=[
    ['Planning agent','Route the photo','The question asks what is visible on the concrete. The planner sends the photograph to the inspection agent. A database count would not answer this question.',
      pane('Input','A photo of a concrete surface')+pane('Planned task','Find possible cracks and flag uncertain detections for review.')],
    ['Inspection agent · YOLO','Three regions, how many cracks?','The two boxes in the middle may show parts of one crack. The narrow box on the right scored 61.1%, below the 70% threshold for automatic acceptance. The inspection agent passes that crop to a vision-language model.',
      frame(14.25,'Three detections. The amber box on the right marks region 03.')],
    ['Inspection agent · Visual review','A closer look at region 03','The model found a dark, irregular line consistent with a crack. The report agent receives the finding together with the underlying detection and review.',
      frame(20.5,'Region 03 enlarged for review. The line runs through the highlighted area.',true)],
    ['Report agent','What can the image establish?','The report separates what is visible from what still needs measurement. Use the links to check the image and the review.',
      pane('Illustrative inspection note','<strong>Surface cracking is visible.</strong> Three boxes do not establish three separate cracks. Depth and severity remain unknown.<br><button class="bd-source" data-cite="1">Detections</button><button class="bd-source" data-cite="2">Visual review</button>')]
  ];
  function stop(){clearInterval(timer);timer=0;play.textContent='▶ Play workflow'}
  function show(i){
    step=i;
    if(step===3)stop();
    steps.forEach((button,j)=>{
      button.toggleAttribute('data-passed',j<step);
      button.toggleAttribute('data-send',j===step-1);
      if(j===step)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    const [label,title,text,card]=(photo?photoStages:stages)[step];
    find('.bd-work').innerHTML='<div><small>0'+(step+1)+' / '+label+'</small><div class="bd-title">'+title+'</div>'+text+'</div><div>'+card+'</div>';
    const still=find('[data-still]');
    if(still){
      still.style.visibility='hidden';
      still.muted=true;
      still.addEventListener('loadedmetadata',()=>{still.currentTime=Number(still.dataset.still)},{once:true});
      still.addEventListener('seeked',()=>{still.style.visibility='visible';still.previousElementSibling.hidden=true},{once:true});
      still.addEventListener('error',()=>{still.previousElementSibling.textContent='Watch the photo review in Full videos below.'},{once:true});
      still.src=recording;
    }
    next.textContent=[photo?'Run detector →':'Find the definition →',photo?'Review region 03 →':'Run the query →','Generate report →','↺ Start again'][step];
  }
  next.onclick=()=>{stop();show((step+1)%4)};
  find('.bd-path').onclick=e=>{
    const btn=e.target.closest('[data-step]');
    if(btn){stop();show(+btn.dataset.step)}
  };
  for(const button of root.querySelectorAll('[data-bd-mode]')){
    button.onclick=()=>{
      stop();
      photo=button.dataset.bdMode==='photo';
      root.querySelectorAll('[data-bd-mode]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
      find('.bd-ask strong').textContent=photo?'What does the inspection photo show?':'Which bridges have a substructure rated serious or worse?';
      find('.bd-foot span').textContent=photo?'Frames from the inspection video · Illustrative report':'Fictional rows · No image or scoring task needed';
      find('.bd-path').innerHTML=pathMarkup(photo?photoRoute:routes);
      steps=[...root.querySelectorAll('[data-step]')];
      show(0);
    };
  }
  find('.bd-work').onclick=e=>{
    const btn=e.target.closest('[data-cite]');
    if(btn){stop();show(+btn.dataset.cite);steps[step].focus()}
  };
  play.onclick=()=>{
    if(timer){stop();return}
    if(step===3)show(0);
    // Give visitors time to read the plan before advancing.
    play.textContent='Ⅱ Pause workflow';
    timer=setInterval(()=>show(step+1),5400);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);
  show(0);
})();
