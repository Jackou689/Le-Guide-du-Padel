(() => {
  const main=document.querySelector('main.article-content');
  if(!main) return;
  const plan=main.querySelector('.lecture-plan'), nav=plan.parentElement, side=document.querySelector('.layout-grid > .sidebar');
  const slot=document.createComment('sommaire');
  nav.before(slot);
  const links=[...nav.querySelectorAll('a[href^="#"]')], sections=links.map(a=>document.getElementById(a.hash.slice(1)));
  const wide=matchMedia('(min-width: 63rem)');
  const panel=document.createElement('div');
  panel.className='rv-panel';
  side.prepend(panel);
  const quick=document.createElement('button');
  quick.type='button'; quick.className='rv-quick'; quick.textContent='☰  Sommaire'; quick.hidden=true;
  const popup=document.createElement('dialog');
  popup.className='rv-dialog'; popup.setAttribute('aria-label','Dans cet article');
  const close=document.createElement('button'); close.type='button'; close.className='rv-close'; close.textContent='Fermer ×';
  const progress=document.createElement('progress'); progress.max=100; progress.setAttribute('aria-label','Progression dans le guide');
  const list=nav.querySelector('div').cloneNode(true);
  const heading=document.createElement('span'); heading.textContent='Dans cet article';heading.className='rv-heading';
  popup.append(heading,close,progress,list);
  document.body.append(quick,popup);
  const items=[...list.querySelectorAll('a')];
  function place(){
    if(wide.matches) { if(popup.open) popup.close(); panel.prepend(nav); plan.open=true; }
    else slot.after(nav);
  }
  if(main.dataset.guide!=='comptage-points-padel'){
    const score=document.querySelector('.lgp-header a[href*="#compteur"]');
    if(score){
      const action=document.createElement('a'); action.className='rv-score'; action.href=score.getAttribute('href');
      action.textContent='Compter les points  →'; panel.append(action);
    }
  }
  const directory=side.querySelector('.desktop-quick-nav');
  if(directory){
    const group=document.createElement('details'),label=document.createElement('summary');
    label.textContent='Navigation rapide';
    group.className='rv-directory'; group.open=true;
    group.append(label,directory); panel.append(group);
  }
  place();
  quick.addEventListener('click',()=>popup.showModal());
  close.addEventListener('click',()=>popup.close());
  popup.addEventListener('click',e=>{
    if(e.target.closest('a')) popup.close();
    if(e.target===popup && e.clientY<popup.getBoundingClientRect().top) popup.close();
  });
  let active=-1,frame=0;
  function refresh(){
    frame=0;
    const rect=main.getBoundingClientRect();
    const pct=Math.min(100,Math.max(0,Math.round(-100*rect.top/Math.max(1,rect.height-innerHeight))));
    progress.value=pct;
    quick.hidden=wide.matches || nav.getBoundingClientRect().bottom>90 || rect.bottom<innerHeight*0.65 ||
      !!document.querySelector('.lgp-menu.is-open') ||
      !![...main.querySelectorAll('#compteur')].find(el=>el.getBoundingClientRect().bottom>0&&el.getBoundingClientRect().top<innerHeight);
    let next=0;
    sections.forEach((s,i)=>{if(s && s.getBoundingClientRect().top<=Math.min(240,innerHeight*.32))next=i});
    if(active===next)return;
    active=next;
    for(const group of [links,items])group.forEach((a,i)=>{
      if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    });
    const current=links[active],box=current.parentElement;
    if(wide.matches && box.scrollHeight>box.clientHeight){
      const offset=current.getBoundingClientRect().top-box.getBoundingClientRect().top;
      if(offset<0 || offset+current.offsetHeight>box.clientHeight) box.scrollTop+=offset-25;
    }
  }
  function queue(){ if(!frame)frame=requestAnimationFrame(refresh); }
  wide.addEventListener('change',()=>{place();queue()});
  // Le raccourci s’efface pendant la lecture. Remonter le fait réapparaître.
  let previous=scrollY,delay;
  addEventListener('scroll',()=>{
    quick.classList.toggle('rv-rest',scrollY>previous);previous=scrollY;
    clearTimeout(delay);delay=setTimeout(()=>quick.classList.add('rv-rest'),2600);
    queue();
  },{passive:true});
  addEventListener('resize',queue); addEventListener('load',queue);
  plan.addEventListener('toggle',queue);
  refresh();
})();
