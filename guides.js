/* Tout le guide reste lisible quand les outils ou le stockage sont indisponibles. */
(() => {
 'use strict';
 const catalog={"louer-ou-acheter-raquette-padel": ["Louer ou acheter sa raquette ?", "raquette"], "surgrip-padel": ["Choisir et poser un surgrip", "formes"], "tactique-filet": ["Monter au filet à deux", "duo"], "chaussures-padel": ["Choisir ses chaussures de padel", "chaussures"], "techniques-padel": ["Les coups du padel en images", "volee"], "comptage-points-padel": ["Compter les points au padel", "score"], "regles-padel": ["Les règles du premier match", "piste"], "balles-padel": ["Choisir et changer ses balles", "balles"], "service-padel": ["Servir au padel sans faire faute", "service"], "echauffement-padel": ["S’échauffer en 10 minutes", "echauffement"], "raquette-debutant": ["Choisir sa première raquette", "raquette"], "padel-ou-tennis": ["Padel ou tennis ?", "tennis"], "formes-raquette-padel": ["Comparer les formes de raquette", "formes"], "raquette-tendinite": ["Raquette et douleur au coude", "coude"], "sac-padel-debutant": ["Préparer son sac de padel", "sac"]};
 const $=(s,el=document)=>el.querySelector(s), all=(s,el=document)=>Array.from(el.querySelectorAll(s));
 const main=$('main'), slug=main.dataset.guide;
 const offline=!!document.querySelector('a[href="index.html"]') || location.pathname.endsWith('.html');
 const url=id=>offline?id+'.html':'/'+id;
 const svgNS='http://www.w3.org/2000/svg';
 function el(tag,cls='',text=''){
   const n=document.createElement(tag); if(cls)n.className=cls; if(text)n.textContent=text; return n;
 }
 function btn(text,fn,cls='at-btn'){
   const n=el('button',cls,text);n.type='button';n.addEventListener('click',fn);return n;
 }
 function link(label,href){const n=el('a','at-link',label);n.href=href;return n}
 function status(){const n=el('div','at-status');n.setAttribute('role','status');return n}
 const fallback=new Map();
 function read(key,empty){
   try{return JSON.parse(localStorage.getItem('lgp.'+key) || 'null')??empty}
   catch{return fallback.get(key)??empty}
 }
 function write(key,val){
   fallback.set(key,val);
   try{if(val===null)localStorage.removeItem('lgp.'+key);else localStorage.setItem('lgp.'+key,JSON.stringify(val));return true}
   catch{return false}
 }
 function feature(id,title,target,after=false){
   const box=el('section','at-box');box.id=id;box.setAttribute('aria-label',title);
   box.append(el('div','at-kicker','À vous de jouer'),el(after && target.startsWith('#')?'h3':'h2','at-title',title));
   const anchor=$(target);if(anchor.id===id)anchor.removeAttribute('id');if(after)anchor.after(box);else anchor.before(box);
   const actions=$('.at-actions');
   if(actions && anchor.id!=='compteur')actions.prepend(link('Essayer l’outil ↓','#'+id));
   return box;
 }
 function selectRow(box,labels,choose){
   const controls=el('div','at-row');box.append(controls);
   const buttons=labels.map((label,i)=>btn(label,()=>set(i)));
   function set(i){
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
     choose(i);
   }
   controls.append(...buttons);set(0);return set;
 }
 // Marque-pages explicites. Le repère de reprise est une section, stable après redimensionnement.
 function bookmarks(){
   const bar=el('div','at-actions'),info=status(),panel=el('dialog','at-library');
   panel.setAttribute('aria-label','Mes favoris');
   document.body.append(panel);
   function saved(){
     const raw=read('guides.v1',{});
     return Object.fromEntries(Object.keys(catalog).filter(k=>raw?.[k] && typeof raw[k]==='object')
       .map(k=>[k,raw[k]]));
   }
   function refresh(){
     const map=saved();
     if(save){save.textContent=map[slug]?'✓ Dans mes favoris':'Ajouter aux favoris';save.setAttribute('aria-pressed',String(!!map[slug]))}
     open.textContent='Mes favoris ('+Object.keys(map).length+')';
   }
   function show(){
     const map=saved();
     const close=btn('Fermer ×',()=>panel.close());
     panel.replaceChildren(close,el('h2','at-title','Mes favoris'),el('p','','Sur ce navigateur uniquement. La reprise se fait au début de la dernière section consultée.'));
     if(!Object.keys(map).length)panel.append(el('p','','Utilisez « Ajouter aux favoris » au début d’un article pour le retrouver ici.'));
     for(const [id,rec] of Object.entries(map)){
       const [title,pic]=catalog[id],row=el('div','at-saved');
       const img=el('img');img.src=(offline?'':'/')+'images/azur/'+pic+'-240.avif';img.alt='';
       const hash=/^[a-z0-9-]+$/.test(rec.section||'')?'#'+rec.section:'';
       const body=el('div');body.append(el('strong','',title),link(hash?'Reprendre la lecture →':'Lire le guide →',url(id)+hash));
       const remove=btn('Retirer',()=>{const current=saved();delete current[id];write('guides.v1',current);refresh();show()});
       remove.setAttribute('aria-label','Retirer '+title);
       row.append(img,body,remove);panel.append(row);
     }
     if(!panel.open)panel.showModal();close.focus();
   }
   const open=btn('Mes favoris',show);
   let save=null;
   if(slug){
     $('.article-byline-spaced').after(bar,info);
     save=btn('Ajouter aux favoris',()=>{
       const map=saved();
       if(map[slug])delete map[slug];else map[slug]={section:''};
       const ok=write('guides.v1',map);refresh();
       info.textContent=ok?(map[slug]?'Ajouté aux favoris. La dernière section lue sera mémorisée dans ce navigateur.':'Guide retiré.'):'Stockage indisponible. Repère temporaire sur cette page.';
     });
     const shareInfo=status();
     const share=btn(navigator.share?'Partager':'Copier le lien',async()=>{
       const href='https://leguidedupadel.fr/'+slug;
       try{
         if(navigator.share){await navigator.share({title:catalog[slug][0],url:href});return}
         if(!navigator.clipboard)throw Error();
         await navigator.clipboard.writeText(href);shareInfo.textContent='Lien public copié.';
       }catch(e){if(e.name!=='AbortError')shareInfo.textContent='Lien à copier — '+href}
     });
     const whats=link('WhatsApp','https://wa.me/?text='+encodeURIComponent('https://leguidedupadel.fr/'+slug));
     whats.target='_blank';whats.rel='noopener noreferrer';
     bar.append(save,open);
     const sharing=el('div','at-actions at-share');
     sharing.append(el('strong','','Partager ce guide'),share,whats);
     $('.lgp-signature').before(sharing,shareInfo);
     function remember(){
       const map=saved();
       if(!map[slug])return;
       const section=$('.lecture-plan a[aria-current]')?.hash.slice(1);
       if(section && map[slug].section!==section && scrollY>160){map[slug].section=section;write('guides.v1',map)}
     }
     let timeout;addEventListener('scroll',()=>{clearTimeout(timeout);timeout=setTimeout(remember,350)},{passive:true});
     addEventListener('pagehide',remember);
     addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
     open.addEventListener('pointerdown',remember);
   }else{
     bar.append(open);$('#guides .az-heading').after(bar);
   }
   refresh();addEventListener('pageshow',refresh);addEventListener('storage',refresh);
 }
 bookmarks();
})();
