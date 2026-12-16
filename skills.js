// Keep all evidence available in HTML when JavaScript is disabled.
(() => {
  const catalog=document.getElementById('catalog');
  if(!catalog)return;
  const select=document.getElementById('skill-pick');
  const rail=[...catalog.querySelectorAll('a[data-skill]')];
  const groups=[...catalog.querySelectorAll('.discipline')];
  const items=new Map([...catalog.querySelectorAll('[data-case]')].map(el=>[el.dataset.case,el]));
  const list=document.getElementById('case-list');
  function render(slug) {
    const active=rail.find(a=>a.dataset.skill===slug)||rail[0];
    select.value=active.dataset.skill;
    for(const a of rail){
      if(a===active)a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
    const group=active.closest('.discipline');
    for(const g of groups)g.open=g===group;
    document.getElementById('selected-group').textContent=group.querySelector('summary').lastChild.textContent;
    document.getElementById('selected-skill').textContent=active.textContent;
    document.getElementById('selected-summary').textContent=active.dataset.intro;
    const keys=active.dataset.cases.split(' ');
    for(const [key,el] of items)el.hidden=!keys.includes(key);
    for(const key of keys)list.append(items.get(key));
  }
  function navigate(slug){
    if(location.hash!=='#'+slug){
      try{history.pushState(null,'','#'+slug)}catch{location.hash=slug}
    }
    render(slug);
    if(catalog.getBoundingClientRect().top<70)catalog.scrollIntoView({block:'start'});
  }
  for(const a of rail)a.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();navigate(a.dataset.skill);
  };
  for(const g of groups)g.querySelector('summary').onclick=e=>{
    if(!g.open){e.preventDefault();navigate(g.querySelector('a').dataset.skill)}
  };
  select.onchange=()=>navigate(select.value);
  function restore(){if(location.hash!=='#top'&&location.hash!=='#contact')render(location.hash.slice(1))}
  window.addEventListener('popstate',restore);
  window.addEventListener('hashchange',restore);
  render(location.hash.slice(1));
  catalog.classList.add('ready');
})();
