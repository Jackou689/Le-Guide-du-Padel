/* Le sommaire de départ reste toujours dans l'article, même sans JavaScript. */
(() => {
 'use strict';
 const main=document.querySelector('main.article-content');
 if(!main)return;
 const plan=main.querySelector('.lecture-plan'), side=document.querySelector('.layout-grid > .sidebar');
 if(!plan||!side)return;
 const inline=plan.querySelector('div');
 const links=el=>Array.from(el.querySelectorAll('a[href^="#"]'));
 const sections=links(inline).map(a=>document.getElementById(a.hash.slice(1)));
 const wide=matchMedia('(min-width:63rem)');
 const make=(tag,cls,label)=>{
   const el=document.createElement(tag);el.className=cls;if(label)el.textContent=label;return el;
 };
 const button=(cls,label)=>{const b=make('button',cls,label);b.type='button';return b};
 function toc(){
   const nav=make('nav','court-list');
   nav.setAttribute('aria-label','Sections de ce guide');
   for(const a of links(inline)){const item=a.cloneNode(true);item.textContent=a.dataset.short;nav.append(item)}
   return nav;
 }
 const panel=make('div','rv-panel court-panel');
 const head=make('div','court-head');
 const current=make('span','court-count');
 head.append(make('strong','','Sommaire'),current);
 const meter=make('progress','court-progress');
 meter.max=100;meter.setAttribute('aria-label','Progression dans le guide');
 const index=toc();
 const directory=side.querySelector('.desktop-quick-nav');
 const all=button('court-more','Autres guides');
 all.setAttribute('aria-expanded','false');
 panel.append(head,meter,index);
 if(directory){
   directory.id='court-directory';directory.hidden=true;
   all.setAttribute('aria-controls',directory.id);
   panel.append(all,directory);
   all.addEventListener('click',()=>{
     const show=directory.hidden;
     directory.hidden=!show;index.hidden=show;
     all.setAttribute('aria-expanded',String(show));
     all.textContent=show?'Revenir au sommaire':'Autres guides';
     head.firstChild.textContent=show?'Autres guides':'Sommaire';
     current.hidden=show;
     if(!show)reveal(index);
   });
   panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&!directory.hidden){all.click();all.focus()}});
 }
 const opinion=button('court-feedback','Une idée ou un souci ?');
 opinion.dataset.avis='';panel.append(opinion);
 side.prepend(panel);
 const quick=button('rv-quick','Sommaire');
 const now=make('span','');quick.append(now);quick.hidden=true;quick.setAttribute('aria-haspopup','dialog');
 const popup=make('dialog','rv-dialog court-sheet');
 popup.setAttribute('aria-label','Sommaire de l’article');
 const close=button('rv-close','Fermer ×');
 const mobile=toc();
 popup.append(make('strong','rv-heading','Sommaire'),close,mobile);
 document.body.append(quick,popup);
 const sets=[inline,index,mobile].map(links);
 let active=-1,frame=0;
 function reveal(list){
   const a=list.querySelector('[aria-current]');
   if(!a||!list.clientHeight)return;
   const box=list.getBoundingClientRect(),r=a.getBoundingClientRect();
   if(r.top<box.top||r.bottom>box.bottom)list.scrollTop+=r.top-box.top-(list.clientHeight-r.height)/2;
 }
 quick.addEventListener('click',()=>{popup.showModal();reveal(mobile)});
 close.addEventListener('click',()=>popup.close());
 popup.addEventListener('click',e=>{if(e.target.closest('a')||(e.target===popup&&e.clientY<popup.getBoundingClientRect().top))popup.close()});
 function refresh(){
   frame=0;
   const rect=main.getBoundingClientRect();
   meter.value=Math.max(0,Math.min(100,-100*rect.top/Math.max(1,rect.height-innerHeight)));
   const score=main.querySelector('#compteur')?.getBoundingClientRect();
   const compact=score&&innerHeight<=680&&score.top<innerHeight&&score.bottom>110;
   quick.hidden=wide.matches||compact||plan.getBoundingClientRect().bottom>132||rect.bottom<innerHeight*.45;
   const limit=Math.min(innerHeight*.44,200);
   let next=0;
   sections.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<=Math.max(155,limit))next=i});
   if(next!==active){
     active=next;
     now.textContent=sets[1][active].textContent+'  ›';
     current.textContent=(active+1)+' / '+sections.length;
     for(const group of sets)group.forEach((a,i)=>{
       if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
     });
     if(wide.matches)reveal(index);
   }
 }
 function queue(){if(!frame)frame=requestAnimationFrame(refresh)}
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',()=>{if(wide.matches&&popup.open)popup.close();queue();reveal(index)});
 addEventListener('load',queue);plan.addEventListener('toggle',queue);
 // Une ouverture de détails ou le chargement des polices peut déplacer une ancre initiale.
 const initial=location.hash;
 if(initial&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
   let moved=false;
   const cancel=()=>{moved=true};
   const events=['wheel','touchstart','keydown','pointerdown'];
   events.forEach(name=>addEventListener(name,cancel,{once:true,passive:true}));
   addEventListener('load',async()=>{
     await document.fonts.ready;
     requestAnimationFrame(()=>{
       events.forEach(name=>removeEventListener(name,cancel));
       const target=document.getElementById(initial.slice(1));
       if(target&&main.contains(target)&&initial===location.hash&&!moved){
         target.scrollIntoView({block:'start',behavior:'instant'});
         refresh();
       }
     });
   },{once:true});
 }
 refresh();
})();
