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
 const meter=make('progress','court-progress');
 meter.max=100;meter.setAttribute('aria-label','Progression dans le guide');
 const index=toc(),mobile=toc();
 const directory=side.querySelector('.desktop-quick-nav');
 const quick=button('rv-quick','Sommaire');
 const now=make('span','');quick.append(now);quick.hidden=true;
 quick.setAttribute('aria-haspopup','dialog');
 const popup=make('dialog','rv-dialog court-sheet');
 popup.id='lecture-mobile';quick.setAttribute('aria-controls',popup.id);
 popup.setAttribute('aria-label','Navigation du guide');
 const close=button('rv-close','×');
 close.setAttribute('aria-label','Fermer la navigation');
 // Un même sélecteur pour les deux formats, avec des cibles et des identifiants distincts.
 function navigation(container,list,dir,id){
   const head=make('div','court-head');
   head.setAttribute('role','group');head.setAttribute('aria-label','Afficher');
   const summary=button('court-toc','Sommaire');
   const count=make('span','court-count');summary.append(count);
   const more=button('court-more',dir.querySelectorAll('.lgp-gl').length+' guides');
   list.id='chapitres-'+id;summary.setAttribute('aria-controls',list.id);
   dir.id='guides-'+id;more.setAttribute('aria-controls',dir.id);
   dir.setAttribute('role','navigation');dir.setAttribute('aria-label','Tous les guides');
   head.append(summary,more);
   container.append(head);
   if(container===panel)container.append(meter);
   else head.append(close);
   container.append(list,dir);
   function select(other){
     dir.hidden=!other;list.hidden=other;
     more.setAttribute('aria-pressed',String(other));
     summary.setAttribute('aria-pressed',String(!other));
     container.classList.toggle('show-guides',other);
     reveal(other?dir:list);
   }
   more.addEventListener('click',()=>select(true));
   summary.addEventListener('click',()=>select(false));
   container.addEventListener('keydown',e=>{
     if(e.key==='Escape'&&!dir.hidden){e.preventDefault();select(false);summary.focus()}
   });
   select(false);
   return {count,select};
 }
 // Les catégories restent au même niveau que les autres rubriques du guide.
 for(const group of directory.querySelectorAll('.lgp-side-group')){
   group.replaceWith(make('h2','lgp-side-group',group.textContent));
 }
 const other=make('nav','mobile-guides');
 for(const row of directory.children){if(!row.matches('.lgp-side-title'))other.append(row.cloneNode(true))}
 const desktopUI=navigation(panel,index,directory,'large');
 const mobileUI=navigation(popup,mobile,other,'mobile');
 const opinion=button('court-feedback','Donner mon avis');
 opinion.dataset.avis='';panel.append(opinion);
 side.prepend(panel);
 document.body.append(quick,popup);
 const sets=[inline,index,mobile].map(links);
 let active=-2,frame=0;
 function reveal(list){
   const a=list.querySelector('[aria-current]');
   if(!a||!list.clientHeight)return;
   const box=list.getBoundingClientRect(),r=a.getBoundingClientRect();
   if(r.top<box.top||r.bottom>box.bottom)list.scrollTop+=r.top-box.top-(list.clientHeight-r.height)/2;
 }
 quick.addEventListener('click',()=>{mobileUI.select(false);popup.showModal();reveal(mobile)});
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
   let next=-1;
   sections.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<=Math.max(155,limit))next=i});
   quick.hidden=quick.hidden||next<0;
   if(next!==active){
     active=next;
     now.textContent=active<0?'':sets[1][active].textContent;
     desktopUI.count.textContent=mobileUI.count.textContent=active<0?String(sections.length):(active+1)+'/'+sections.length;
     for(const ui of [desktopUI,mobileUI])ui.count.parentElement.setAttribute('aria-label','Sommaire, '+(active<0?sections.length+' sections':'section '+(active+1)+' sur '+sections.length));
     for(const group of sets)group.forEach((a,i)=>{
       if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
     });
     if(active<0)index.scrollTop=0;else if(wide.matches)reveal(index);else if(popup.open)reveal(mobile);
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
