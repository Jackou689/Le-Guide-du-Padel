/* Tout le guide reste lisible quand les outils ou le stockage sont indisponibles. */
(() => {
 'use strict';
 const catalog={"louer-ou-acheter-raquette-padel": ["Budget du padel et location de raquette", "raquette"], "surgrip-padel": ["Choisir et poser un surgrip", "formes"], "tactique-filet": ["Monter au filet à deux", "duo"], "chaussures-padel": ["Choisir ses chaussures de padel", "chaussures"], "techniques-padel": ["Les coups du padel en images", "volee"], "comptage-points-padel": ["Compter les points au padel", "score"], "regles-padel": ["Les règles du premier match", "piste"], "balles-padel": ["Choisir et changer ses balles", "balles"], "service-padel": ["Servir au padel sans faire faute", "service"], "echauffement-padel": ["S’échauffer en 10 minutes", "echauffement"], "raquette-debutant": ["Choisir sa première raquette", "raquette"], "padel-ou-tennis": ["Padel ou tennis ?", "tennis"], "formes-raquette-padel": ["Comparer les formes de raquette", "formes"], "raquette-tendinite": ["Raquette et douleur au coude", "coude"], "sac-padel-debutant": ["Préparer son sac de padel", "sac"]};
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
   if(actions && anchor.id!=='compteur')actions.prepend(link(({
     'choisir-raquette':'Faire le quiz raquette',semelle:'Trouver ma semelle',minuteur:'Ouvrir le minuteur',gestes:'Voir les gestes en images',
     'terrain-interactif':slug==='tactique-filet'?'Simuler le placement':slug==='service-padel'?'Tester le service':'Tester les rebonds'
   }[id]||title)+' ↓','#'+id));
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
     open.hidden=!!slug && !Object.keys(map).length;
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
   panel.addEventListener('close',()=>{if(open.hidden && save)save.focus({preventScroll:true})});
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
 if(!slug)return;
 function disclosure(){
   return el('small','','En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises. Sélection sur fiches, sans essai sur piste. Vérifiez le modèle, le prix et la disponibilité sur Amazon.fr.');
 }
 function offer(model,why,keywords,source,spec){
   const card=el('div','at-offer');
   const dest=new URL('https://www.amazon.fr/s');
   dest.search=new URLSearchParams({k:keywords,i:'sports',tag:'leguidedupade-21'});
   const shop=link('Chercher sur Amazon.fr ↗',dest.href);
   shop.setAttribute('aria-label','Chercher sur Amazon.fr – '+model+' (lien affilié, nouvel onglet)');
   shop.target='_blank';shop.rel='sponsored nofollow noopener';
   card.append(el('strong','',model));
   if(spec)card.append(el('span','model-spec',spec));
   card.append(el('p','',why),shop);
   if(source){
     const label=source.includes('/collections/')?'Catalogue du fabricant':'Fiche du fabricant';
     const manufacturer=link(label+' ↗',source);
     manufacturer.setAttribute('aria-label',label+' – '+model+' (nouvel onglet)');
     manufacturer.target='_blank';manufacturer.rel='noopener';card.append(manufacturer);
   }
   return card;
 }
 function trial(){
   const block=$('#fiche-essai');
   if(!block)return ()=>{};
   const head=el('h4','','Votre essai en dix balles');
   const help=el('p','','Pour chaque raquette, notez combien de balles sur cinq ont atteint la cible. Vous pouvez changer les noms.');
   const rows=[],result=el('div','trial-result');
   result.setAttribute('role','status');
   const note=el('small','','Ces résultats disparaissent à la fermeture ou au rechargement de la page.');
   const controls=el('div','trial-actions');
   const clear=el('button','at-btn','Effacer les scores');clear.type='button';
   let pair=null;
   const use=btn('Utiliser les modèles du quiz',()=>{fill();update()});
   use.hidden=true;
   const repeat=btn('Rejouer en ordre inverse',()=>{
     rows.forEach(row=>row.extra.hidden=false);
     repeat.hidden=true;
     instructions.hidden=false;
     rows[1].scores[1].focus();
     update();
   });
   const instructions=el('p','','Pour la deuxième série, commencez par B et terminez par A.');
   instructions.hidden=true;
   function fill(){
     rows.forEach((row,i)=>row.name.value=pair[i]);
     use.hidden=true;
   }
   function update(){
     const values=rows.flatMap(row=>row.scores.map(s=>s.value));
     const empty=values.every(v=>v==='');
     clear.disabled=empty;
     use.disabled=!empty;
     const [a,c,b,d]=values;
     const first=a!==''&&b!=='';
     repeat.disabled=!first;
     let verdict='Indiquez les deux scores pour les comparer.';
     if(first){
       const diff=a-b;
       verdict=diff===0?'Égalité sur la cible. Comparez la facilité à préparer le coup suivant.':'La raquette '+(diff>0?'A':'B')+' a placé '+Math.abs(diff)+' balle'+(Math.abs(diff)>1?'s':'')+' de plus dans la cible. Vérifiez ce résultat en inversant l’ordre.';
       if(repeat.hidden){
         if(c===''||d==='')verdict='Deuxième série en cours. Jouez cinq balles avec B, puis cinq avec A.';
         else {
           const delta=c-d;
           const totals='A · '+(+a + +c)+'/10   /   B · '+(+b + +d)+'/10. ';
           verdict=totals+(diff*delta<0?'Le résultat s’inverse. Ces deux séries ne suffisent pas à départager les raquettes.':diff*delta===0?'Au moins une égalité. Comparez aussi le confort et la vitesse de préparation.':'La raquette '+(diff>0?'A':'B')+' a été plus précise sur les deux séries. Vérifiez que vous êtes aussi à l’aise à la volée.');
         }
       }
     }
     result.textContent=verdict;
   }
   function score(letter,n){
     const caption=n===1?'Cible sur 5':'2ᵉ série sur 5';
     const label=el('label','',caption);
     const select=el('select');
     select.setAttribute('aria-label',caption+', raquette '+letter+', série '+n+', balles dans la cible');
     select.append(new Option('—',''));
     for(let i=0;i<6;i++)select.append(new Option(i+' / 5',String(i)));
     select.onchange=update;
     label.append(select);
     return label;
   }
   block.append(head,help,instructions);
   for(const letter of ['A','B']){
     const field=el('div','trial-row');
     const title=el('label','','Raquette '+letter);
     const name=el('input');name.type='text';name.placeholder='Modèle '+letter;name.maxLength=55;name.autocomplete='off';
     title.append(name);
     const first=score(letter,1),extra=score(letter,2);
     extra.hidden=true;
     rows.push({name,extra,scores:[$('select',first),$('select',extra)]});
     name.oninput=()=>{use.hidden=!pair};
     field.append(title,first,extra);block.append(field);
   }
   clear.onclick=()=>{
     rows.forEach(row=>{row.scores.forEach(s=>s.value='');row.extra.hidden=true});
     repeat.hidden=false;instructions.hidden=true;update();rows[0].scores[0].focus();
   };
   controls.append(repeat,clear,use);block.append(result,controls,note);update();
   return names=>{
     const auto=rows.every((r,i)=>!r.name.value.trim()||r.name.value===pair?.[i])&&clear.disabled;
     pair=names;
     if(auto)fill();
     else use.hidden=rows.every((r,i)=>r.name.value===pair[i]);
     update();
   };
 }

 function racket(){
   const assignTrial=trial();
   const box=feature('choisir-raquette','Quelle raquette essayer ?', '.choix-guide',true);
   const questions=[
     ['À quelle fréquence jouez-vous ?','Une première séance','De temps en temps','Chaque semaine'],
     ['Que réussissez-vous en match ?','Je cherche encore à centrer la balle','Je tiens un échange régulier','Je centre mes volées même sous pression'],
     ['Que voulez-vous améliorer ?','La régularité','La polyvalence','Les frappes offensives'],
     ['Quel budget prévoyez-vous ?','Moins de 90 €','90 à 180 €','Plus de 180 €']];
   const form=el('form','at-form');box.append(form);
   const choice=[];let step=0;
   function draw(focus){
     form.replaceChildren();
     const heading=el('div','at-question');heading.tabIndex=-1;
     const back=btn('Retour',()=>{step--;draw(true)});
     if(step===questions.length){
       const [freq,skill,game,budget]=choice;
       const models={
  "drive": [
    "adidas Drive Blue 2026",
    "Ronde · 360 à 375 g · équilibre neutre",
    "Essayez cinq retours de suite. Si la tête arrive tard, pesez la raquette prêtée et comparez avec un exemplaire plus léger.",
    "https://allforpadel.com/en/padel-rackets/7490-padel-racket-adidas-drive-blue-2026-8435739406021.html"
  ],
  "rocket": [
    "Dunlop Rocket Ultra",
    "Ronde · 365 g · équilibre moyen",
    "Dunlop annonce une zone de frappe large. Sur les retours décentrés, vérifiez si vous gardez la direction voulue.",
    "https://za.dunlopsports.com/10325876.html"
  ],
  "counter": [
    "Babolat Counter Origin",
    "Ronde · 355 ± 10 g · équilibre en manche",
    "Pour travailler la régularité, visez le même carré en fond de piste. Observez la dispersion sur les frappes décentrées.",
    "https://www.babolat.com/fr/counter-origin/150154.html"
  ],
  "air": [
    "Babolat Air Origin",
    "Goutte d’eau · 345 ± 10 g · équilibre neutre",
    "Enchaînez un revers et une volée. Vérifiez si vous pouvez ramener le cadre devant vous à temps.",
    "https://www.babolat.com/fr/air-origin/150153.html"
  ],
  "veron": [
    "Babolat Air Veron 2.6",
    "Goutte d’eau · 355 ± 10 g · équilibre neutre",
    "Si vos attaques sont déjà régulières, comparez deux volées rapides avec l’Air Origin. Leurs plages de poids se recoupent.",
    "https://www.babolat.com/fr/air-veron-2.6/150180.html"
  ]
};
       const control=skill===0 || game===0;
       const attack=skill===2 && freq===2 && game===2 && budget===2;
       const pair=budget===0?(control?['drive','rocket']:['rocket','drive']):
         attack?['veron','air']:control?(freq===0?['drive','counter']:['counter','drive']):
         skill===1 && game===1?['counter','air']:['air','counter'];
       heading.textContent=control?'Ronde et tolérante':budget===0?'Deux pistes pour un petit budget':attack?'Vitesse en attaque':'Maniabilité et polyvalence';
       const feel=['Cherchez à remettre cinq retours de suite dans le terrain.','Alternez une défense basse et une volée pour comparer les deux modèles.','Au filet, vérifiez que vous préparez encore assez vite après une première attaque.'][game];
       const price=['Sous 90 €, vérifiez le prix final. Si les deux modèles dépassent votre budget, cherchez une ancienne collection ou empruntez au club.','Entre 90 et 180 €, gardez le modèle le plus facile à jouer, même s’il coûte moins cher.','Vous pouvez dépasser 180 €, mais montez en gamme seulement si le test est concluant.'][budget];
       const level=['Pour vos premiers matchs, privilégiez une zone de frappe large.','Pour jouer de temps en temps, visez une prise en main immédiate.','Pour votre séance hebdomadaire, comparez avec votre raquette habituelle.'][freq];
       heading.textContent='Votre sélection · '+heading.textContent;
       form.append(heading,el('p','',level+' '+(skill===0?'Vérifiez d’abord que les coups décentrés restent jouables. ':feel+' ')+price),disclosure());
       assignTrial(pair.map(key=>models[key][0]));
       const actions=el('div','quiz-next');
       actions.append(link('Voir 4 autres gammes','#comparatif-raquettes'),link('Tester les 2 raquettes','#essai'));
       heading.after(actions);
       pair.forEach((key,i)=>{
         const [name,spec,why,source]=models[key];
         form.append(el('div','at-kicker',i?'À comparer':'À essayer en premier'),offer(name,why,'raquette padel '+name,source,spec));
       });
       form.append(
          actions.cloneNode(true),back,btn('Recommencer',()=>{step=0;choice.length=0;draw(true)}));
     }else{
       const [title,...labels]=questions[step];
       const field=el('fieldset');const legend=el('legend','',title);field.append(legend);
       heading.textContent='Question '+(step+1)+' sur '+questions.length;form.append(heading,field);
       const progress=el('progress');progress.max=questions.length;progress.value=step+1;progress.setAttribute('aria-label',heading.textContent);heading.append(progress);
       labels.forEach((label,i)=>{
         const item=el('label'),radio=el('input');radio.type='radio';radio.name='choix';radio.value=i;radio.required=true;radio.checked=choice[step]===i;
         radio.onchange=()=>{choice[step]=i};item.append(radio,document.createTextNode(label));field.append(item);
       });
       const next=el('button','at-btn primary',step===questions.length-1?'Voir mes deux modèles':'Continuer →');next.type='submit';
       if(step)form.append(back);form.append(next);
     }
     if(focus){
       heading.focus({preventScroll:true});
       if(heading.getBoundingClientRect().top<125 || heading.getBoundingClientRect().top>innerHeight*.35 || step===questions.length){
         heading.scrollIntoView({block:'start',behavior:'instant'});
       }
     }
   }
   form.onsubmit=e=>{e.preventDefault();if(step<questions.length){step++;draw(true)}};draw(false);
 }
 function shoes(){
   const box=feature('semelle','Sur quelle piste jouez-vous ?', '.choix-guide');
   const result=status(),rows=all('.choix-guide tbody tr'),pick=el('div');
   const options=[
  [
    "ASICS GEL-DEDICATE 8 CLAY",
    "Version Clay · tennis sur terre battue · 1042A255-402",
    "Cette fiche présente la version femme. Si votre piste est sablée, vérifiez les chevrons sous la paire proposée et demandez au club si ce profil convient.",
    "https://outlet.asics.com/fr/fr-fr/gel-dedicate-8-clay/p/1042A255-402.html"
  ],
  [
    "K-Swiss Receiver V Omni",
    "Version Omni · semelle en caoutchouc · 07394-177-M",
    "La fiche renvoie au catalogue. Recherchez la référence complète. Vérifiez la photo du dessous et demandez au club quelle accroche convient à son gazon.",
    "https://kswiss.eu/collections/mens-footwear-tennis"
  ],
  [
    "Bullpadel Neuron 26I",
    "Version Lava · semelle hybride · chevrons multidirectionnels",
    "Bullpadel recommande notamment cette semelle sur les pistes peu sablées. Si vous changez de club, comparez le freinage avec votre paire actuelle sur chaque surface.",
    "https://www.bullpadel.com/fr/6700-zapatilla-bullpadel-neuron-26i-lava.html"
  ]
];
   selectRow(box,['Sable visible','Peu de sable','Pistes variées'],i=>{
     rows.forEach((r,j)=>r.classList.toggle('at-selected',i===j));
     const [model,spec,why,source]=options[i];
     pick.replaceChildren(offer(model,why,'chaussures '+model,source,spec));
     result.textContent=rows[i].cells[1].textContent+' — '+['Essayez les chevrons sur le sable.','Comparez les picots sur un gazon peu sablé.','Comparez le motif hybride à votre semelle actuelle.'][i];
   });
   box.append(result,disclosure(),pick,link('Vérifier ma pointure','#guide-section-fit'));
 }
 function bag(){
   const list=$('#checklist'),checks=all('input[type=checkbox]',list);
   const racquet=$('#sac-raquette'),balls=$('#sac-balles');
   if(!racquet||!balls)return;
   const count=$('.at-status',list),bar=$('progress',list),memo=$('[data-memo]',list);
   const essentials=all('[data-socle] input',list),extra=$('input[value="6"]',list);
   const labels={
     0:'Raquette et dragonne en bon état dans le sac',
     11:'Raquette réservée, lieu et heure de retrait confirmés',
     1:'Balles prévues ou fournies pour la partie',
     14:'Tube de balles prêt à emporter',
     12:'Un autre joueur a confirmé qu’il apporte le tube',
     13:'Balles disponibles au club à l’heure de la partie'
   };
   // Les valeurs 0 à 9 correspondent aux anciennes cases de la V47.
   const saved=read('sac.v1',[]),ids=Array.isArray(saved)?saved:[];
   // En V47, la case 1 couvrait aussi bien les balles fournies que celles du joueur.
   if(ids.includes(1))balls.add(new Option('Déjà prévu (ancienne liste)','1'));
   function prepare(select,check,initial){
     if(initial){
       const choice=Array.from(select.options).find(o=>ids.includes(Number(o.value)));
       if(choice)select.value=choice.value;
     }
     check.value=select.value;
     check.nextElementSibling.textContent=labels[select.value];
     check.checked=initial && ids.includes(Number(check.value));
   }
   function update(persist){
     const loan=racquet.value==='11',atClub=balls.value==='13';
     extra.closest('li').hidden=loan;
     if(loan)extra.checked=false;
     const tip=$('[data-conseil]',list);
     tip.textContent=loan||atClub
       ? 'Le code d’entrée donne accès à la piste. Si le comptoir est fermé, où récupérerez-vous le matériel ?'
       : balls.value==='12'?'Demandez une confirmation avant de laisser votre tube à la maison.':'Un tube suffit pour quatre. Si vous réutilisez les balles, comparez leurs rebonds avant de partir.';
     tip.hidden=false;
     const selected=checks.filter(c=>c.checked).map(c=>Number(c.value));
     const done=essentials.filter(c=>c.checked).length;
     const ok=!persist||write('sac.v1',selected.length?selected:null);
     bar.value=done;
     count.textContent=done===essentials.length?'6 sur 6 · L’essentiel est prêt.':done+' sur 6 · '+(done===5?'Encore une vérification':(6-done)+' points à vérifier');
     if(!ok)count.textContent+=' · Sauvegarde indisponible.';
     memo.hidden=!ok;
   }
   for(const c of checks)c.checked=ids.includes(Number(c.value));
   prepare(racquet,$('#sac-cadre'),true);
   prepare(balls,$('#sac-tube'),true);
   $('[data-options]',list).hidden=false;
   $('.at-bag',list).hidden=false;
   list.addEventListener('change',event=>{
     if(event.target===racquet)prepare(racquet,$('#sac-cadre'),false);
     if(event.target===balls){
       prepare(balls,$('#sac-tube'),false);
       if(balls.value!=='1')balls.querySelector('option[value="1"]')?.remove();
     }
     update(true);
   });
   update(false);
   const kit=el('aside','at-box');kit.id='sac-equipement';kit.setAttribute('aria-label','Choisir un sac de padel');
   kit.append(el('div','at-kicker','Avant de partir'),el('h3','at-title','Il vous manque un sac ?'),disclosure(),
     offer('HEAD Base Backpack 17 L','Pour emporter une raquette et quelques affaires, vérifiez les dimensions et la place disponible pour votre gourde. Si tout rentre déjà dans votre sac, gardez-le.','HEAD Base Backpack 17L padel'));
   $('main .affiliate-disclosure').after(kit);
 }
 function timer(){
   const box=feature('minuteur','Échauffement guidé · 10 min','#guide-section-2',true);
   const steps=[['Mise en mouvement',120,'Marche rapide, petit trot et pas latéraux.'],['Mobilité dynamique',120,'Chevilles, genoux et épaules sans forcer.'],['Appuis et freinage',180,'Petits pas puis déplacements avant-arrière.'],['Raquette et balle',180,'Mini-échanges, volées lentes et lobs.']];
   const display=el('div','at-clock'),phase=status(),bar=el('progress'),hint=el('p'),controls=el('div','at-row');
   const cheer=status(),burst=el('div','at-burst');burst.setAttribute('aria-hidden','true');
   bar.max=600;bar.setAttribute('aria-label','Progression de la routine');
   let elapsed=0,from=0,ticker=null,index=-1,cleanup;
   const seconds=()=>elapsed+(ticker===null?0:(Date.now()-from)/1000);
   function stop(){elapsed=Math.max(0,seconds());clearInterval(ticker);ticker=null}
   function celebrate(i){
     clearTimeout(cleanup);burst.replaceChildren();
     cheer.textContent=['','Bien joué, gardez le rythme !','Deux étapes terminées !','Encore une étape !','Bravo, bonne partie !'][i];
     if(!i || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
     for(let k=0;k<22;k++){
       const piece=el('i');
       piece.style.cssText='left:'+((k*37)%99)+'%;background:'+['#148cf5','#a5d322','#ff873d','#00beaa'][k%4]+';animation-delay:'+(k%7)*35+'ms';
       burst.append(piece);
     }
     cleanup=setTimeout(()=>burst.replaceChildren(),1250);
   }
   function tick(){
     const t=Math.min(600,Math.floor(Math.max(0,seconds())));bar.value=t;
     let i=0,remain=t;
     while(i<4 && remain>=steps[i][1])remain-=steps[i++][1];
     const left=i<4?steps[i][1]-remain:0;
     display.textContent=[Math.floor(left/60),left%60].map(v=>String(v).padStart(2,'0')).join(':');
     if(i!==index){
       index=i;phase.textContent=i<4?(i+1)+'/4 · '+steps[i][0]:'Routine terminée';
       hint.textContent=i<4?steps[i][2]:'Les quatre étapes sont terminées.';
       next.hidden=i===4;next.textContent=i===3?'Terminer':'Étape suivante';
       celebrate(i);
       if(i===4){stop();play.textContent='Recommencer'}
     }
   }
   const play=btn('Démarrer',()=>{
     if(ticker!==null){stop();play.textContent='Reprendre'}
     else{if(elapsed>=600)elapsed=0;from=Date.now();ticker=setInterval(tick,250);play.textContent='Pause'}
     tick();
   },'at-btn primary');
   const next=btn('Étape suivante',()=>{
     if(index>=4)return;
     elapsed=steps.slice(0,index+1).reduce((sum,item)=>sum+item[1],0);
     from=Date.now();tick();if(next.hidden)play.focus();
   });
   const reset=btn('Réinitialiser',()=>{stop();elapsed=0;play.textContent='Démarrer';tick()});
   controls.append(play,next,reset);box.append(phase,display,hint,bar,controls,cheer,burst,el('small','','Temps restant pour cette étape. Gardez cette page ouverte.'));
   document.addEventListener('visibilitychange',tick);tick();
 }
 function matches(){
   const root=$('#compteur'),part=name=>$('[data-score="'+name+'"]',root);
   const area=feature('mes-matchs','Mes matchs','#compteur',true);
   const details=el('details'),summary=el('summary'),list=el('div'),response=status();
   const record=btn('Enregistrer ce match',storeResult,'at-btn primary');
   const key='matchs.v1',memo='lgp.match.note';
   let savedScore='',lastScore='';
   try{savedScore=sessionStorage.getItem(memo)||''}catch{}
   function mark(score){
     savedScore=score;
     try{if(score)sessionStorage.setItem(memo,score);else sessionStorage.removeItem(memo)}catch{}
   }
   function snapshot(){
     const value=name=>part(name).textContent;
     const phase=value('phase'),history=value('history');
     if(!phase || part('undo').disabled && part('confirm').hidden)return '';
     if(phase.startsWith('Victoire'))return phase+' · '+history;
     const games=id=>value('detail-'+id).split(' ')[0];
     return ['En cours (A–B)',history,phase,'Jeux '+games('a')+'–'+games('b'),
       'Points '+value('value-a')+'–'+value('value-b'),part('format').selectedOptions[0].textContent].filter(Boolean).join(' · ');
   }
   function archive(){
     const data=read(key,[]);
     return Array.isArray(data)?data.filter(v=>v && typeof v.when==='string' && typeof v.score==='string').slice(0,30):[];
   }
   function sync(){
     if(!part('phase').textContent){record.hidden=true;return}
     const score=snapshot();
     record.hidden=!score;
     if(score!==lastScore){response.textContent='';lastScore=score}
     if(savedScore && (score!==savedScore || !archive().some(v=>v.score===score)))mark('');
     record.disabled=!!savedScore || !part('confirm').hidden;
     record.textContent=savedScore?'Enregistré ✓':score.startsWith('Victoire')?'Enregistrer ce match':'Enregistrer ce score';
   }
   function draw(){
     const data=archive();list.replaceChildren();summary.textContent='Historique ('+data.length+')';
     if(!data.length)list.append(el('p','','Aucun résultat enregistré sur cet appareil.'));
     data.forEach((v,i)=>{
       const row=el('div','at-game');
       const remove=btn('Retirer',()=>{
         const current=archive(),idx=current.findIndex(x=>x.when===v.when && x.score===v.score);
         if(idx<0){draw();return}
         current.splice(idx,1);
         if(!write(key,current.length?current:null)){response.textContent='Suppression indisponible.';return}
         if(v.score===savedScore)mark('');
         response.textContent='Résultat retiré.';
         draw();sync();summary.focus();
       });
       remove.setAttribute('aria-label','Retirer le match du '+v.when);
       row.append(el('strong','',v.when),el('p','',v.score),remove);list.append(row);
     });
   }
   function storeResult(){
     if(record.hidden||record.disabled)return;
     const when=new Date().toLocaleString('fr-FR');
     const score=snapshot();
     if(!score || score===savedScore)return;
     if(!write(key,[{when,score},...archive()].slice(0,30))){response.textContent='Impossible d’enregistrer sur cet appareil.';return}
     mark(score);
     response.textContent='Résultat enregistré sur cet appareil.';details.open=true;draw();sync();
   }
   details.append(summary,list);area.append(record,response,details,el('small','','Dès le premier point, gardez une copie du score sans interrompre le match. Les 30 dernières copies restent dans ce navigateur, sans noms. Elles ne permettent pas de reprendre le jeu.'));
   // Le libellé de la phase reste identique entre deux points du même jeu.
   const observer=new MutationObserver(sync);
   for(const name of ['phase','value-a','value-b','history']){
     observer.observe(part(name),{childList:true,subtree:true,characterData:true});
   }
   observer.observe(part('confirm'),{attributes:true,attributeFilter:['hidden']});
   draw();sync();addEventListener('storage',()=>{draw();sync()});
 }
 function svgNode(tag,attrs,parent){
   const node=document.createElementNS(svgNS,tag);
   Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,String(v)));parent.append(node);return node;
 }
 function court(kind){
   const tactical=kind==='tactique-filet', service=kind==='service-padel';
   const box=feature('terrain-interactif',tactical?'Se déplacer à deux':service?'Service valable ou faute ?':'Le rebond en trois situations',
                    tactical?'#section-3':service?'#guide-section-3':'#guide-section-3',true);
   const diagram=svgNode('svg',{viewBox:'-14 -14 428 228',role:'img',class:'at-court'},box);
   const desc=svgNode('title',{},diagram);
   svgNode('rect',{width:400,height:200,fill:'#086db1',stroke:'#c5efff','stroke-width':4},diagram);
   svgNode('path',{d:'M61 0V200 M339 0V200 M53 100H347',stroke:'white','stroke-width':2,fill:'none'},diagram);
   svgNode('path',{d:'M200 -5V205',stroke:'#04224a','stroke-width':7},diagram);
   svgNode('path',{d:'M200 -5V205 M80 0H320 M80 200H320',stroke:'#eef9ff','stroke-width':2,'stroke-dasharray':'3 4'},diagram);
   const layer=svgNode('g',{},diagram), result=status(), note=el('p');
   const dot=(x,y,r,fill)=>svgNode('circle',{cx:x,cy:y,r,fill,stroke:'#062449','stroke-width':1.8},layer);
   const caption=(x,y,t)=>{svgNode('text',{x,y,fill:'#031634','text-anchor':'middle','font-size':15,'font-weight':700},layer).textContent=t};
   box.append(el('small','','Vue de dessus · Le filet sépare les deux camps.'));
   if(tactical){
     const plays=[
       ['Défense',[[42,54],[42,146],[261,54],[261,146],[271,106]],'Restez derrière la ligne de service.','La paire A et B protège le fond ensemble pendant que C et D tiennent le filet.'],
       ['Montée',[[125,50],[125,143],[361,52],[356,152],[375,162]],'Avancez sur une balle profonde.','A et B montent ensemble. Stabilisez vos appuis au moment où l’adversaire frappe.'],
       ['À gauche',[[150,29],[150,109],[362,32],[352,127],[360,20]],'Couvrez la ligne et le centre.','A ferme le couloir côté balle. B se rapproche du milieu pour limiter l’espace entre les partenaires.'],
       ['À droite',[[150,90],[150,168],[351,70],[365,166],[367,182]],'Coulissez ensemble de l’autre côté.','B protège la ligne côté balle. A couvre le centre sans rester collé à sa vitre.'],
       ['Lob profond',[[38,55],[42,152],[252,59],[250,146],[18,57]],'Repliez-vous en paire.','A laisse rebondir la balle profonde. B accompagne son recul pour fermer le centre.']];
     const players=[];
     selectRow(box,plays.map(p=>p[0]),i=>{
       const [,coords,title,body]=plays[i];
       coords.forEach(([x,y],j)=>{
         if(!players[j]){
           const g=svgNode('g',{},layer);
           if(j===4)g.append(dot(0,0,6,'#ffe950'));
           else{g.append(dot(0,0,13,j<2?'#d1f35d':'#fff'));caption(0,5,'ABCD'[j]);g.append(layer.lastElementChild)}
           players.push(g);
         }
         players[j].style.transform='translate('+x+'px,'+y+'px)';
       });
       desc.textContent=title+' '+body;result.textContent=title;note.textContent=body;
     });
     box.append(result,note);return;
   }
   const plays=service?[
     ['Sur la ligne',[[40,152],[339,44]],'Service valable','Le premier rebond touche la ligne du bon carré. La ligne fait partie du carré.'],
     ['Vitre',[[40,152],[302,30],[366,0],[386,10]],'La balle reste en jeu','Après le rebond dans le bon carré, la balle touche la vitre latérale. Le retour reste possible avant le deuxième rebond.'],
     ['Grillage',[[40,152],[253,24],[293,0]],'Faute de service','Après le premier rebond dans le bon carré, la balle touche le grillage avant le deuxième rebond.'],
     ['Trop long',[[40,152],[370,39]],'Faute de service','Le premier rebond dépasse la ligne du carré de service.']
   ]:[
     ['Sol puis vitre',[[98,136],[315,64],[400,36],[333,14]],'Le jeu continue','Après un premier rebond dans le camp adverse, la balle peut toucher la vitre. Il faut la renvoyer avant le deuxième rebond.'],
     ['Vitre directe',[[98,136],[400,52]],'Faute','La balle frappe directement la vitre adverse sans rebondir au sol dans le camp adverse.'],
     ['Sol puis grille',[[98,136],[247,35],[298,0],[321,16]],'Le jeu continue dans l’échange','Le rebond au sol précède le contact avec la grille. Au service, ce contact avant le deuxième rebond serait une faute.']];
   let animation=0,trajectory,ball;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   function play(){
     cancelAnimationFrame(animation);
     const length=trajectory.getTotalLength(),start=performance.now();
     function step(now){
       const f=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/1800));
       const p=trajectory.getPointAtLength(f*length);
       ball.setAttribute('cx',p.x);ball.setAttribute('cy',p.y);
       if(f<1)animation=requestAnimationFrame(step);
     }
     step(start);
   }
   function show(i){
     layer.replaceChildren();
     const [label,points,title,body]=plays[i];
     if(service)svgNode('rect',{x:204,y:1,width:134,height:98,fill:'#86ffb4','fill-opacity':.26},layer);
     trajectory=svgNode('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#fff','stroke-width':3,'stroke-dasharray':'6 5'},layer);
     points.forEach(([x,y],k)=>{
       if(k===0 || k===3){dot(x,y,5,k?'#fdfcf7':'#012956');return}
       dot(x,y,11,'white');caption(x,y+5,k);
     });
     ball=dot(points[0][0],points[0][1],6.5,'#e1fc41');
     result.textContent=title;note.textContent=body;desc.textContent=label+'. '+body;
     if(reduced.matches)play();
   }
   selectRow(box,plays.map(p=>p[0]),i=>{cancelAnimationFrame(animation);show(i)});
   const replay=btn('Voir la trajectoire',play,'at-btn primary');if(!reduced.matches)box.append(replay);
   box.append(result,note,link(service?'Tester les cinq cas →':'Revoir les fautes →',service?'#arbitrage':'#guide-section-6'));
 }
 function techniques(){
   const box=feature('gestes','Décomposer un geste','.technique-section');
   const library=[
     ['Lob',3,'lob','Fléchissez les jambes. Descendez la tête de raquette sous le niveau de la balle.','Touchez la balle devant le genou, face ouverte. Poussez sur les jambes pour la faire monter.','Terminez haut. Si les deux adversaires reculent, avancez ensemble et ramenez la raquette devant vous.'],
     ['Volée',4,'volee','Gardez la tête de raquette au-dessus du poignet, devant la poitrine.','Bloquez devant vous avec un pas vers la balle. Évitez de prendre de l’élan derrière le dos.','Ramenez la raquette au centre et fléchissez les jambes avant la frappe suivante.'],
     ['Bandeja',5,'bandeja','Tournez les épaules. Suivez le lob de la main libre, coude de frappe haut.','Touchez la balle sur le côté, à hauteur des yeux. Cherchez une trajectoire profonde et contrôlée.','Revenez vers le filet avec votre partenaire. Stabilisez vos appuis quand l’adversaire frappe.'],
     ['Chiquita',8,'chiquita','Fléchissez les jambes et gardez la raquette proche du corps. Visez les pieds du volleyeur.','Touchez doucement la balle devant vous. Accompagnez-la vers l’avant pour la faire retomber juste derrière le filet.','Remontez la raquette. Avancez à deux si l’adversaire doit relever la balle, sinon restez au fond.']];
   const frame=el('div','at-motion'),out=status(),text=el('p'),ref=link('Lire la technique →','#');
   const image=el('img'),stage=el('div','at-row at-stages');
   image.width=2172;image.height=724;image.loading='lazy';frame.append(image);
   let current=0,step=0;
   // Les trois extraits CSS du geste chargeaient l’image avant la lecture.
   // Le texte et les boutons sont immédiatement disponibles.
   let near=!('IntersectionObserver' in window);
   if(!near){
     const observer=new IntersectionObserver(entries=>{
       if(entries.some(entry=>entry.isIntersecting)){
         observer.disconnect();near=true;render();
       }
     },{rootMargin:'650px 0px'});
     observer.observe(box);
   }
   const labels=['Préparer','Frapper','Se replacer'];
   function render(){
     const [label,id,key,...steps]=library[current];
     const src=(offline?'':'/')+'images/azur/geste-'+key+'.webp';
     if(image.getAttribute('src')!==src)image.src=src;
     image.alt=label+' · '+labels[step]+' — '+steps[step];
     image.style.transform='translateX('+(-100*step/3)+'%)';
     all('button',stage).forEach((b,i)=>{
       b.setAttribute('aria-pressed',String(i===step));
       if(near)b.firstChild.style.backgroundImage='url("'+src+'")';
     });
     out.textContent=label+' · '+labels[step]+' · '+(step+1)+'/3';text.textContent=steps[step];ref.href='#guide-section-'+id;
   }
   labels.forEach((label,i)=>{
     const button=btn(label,()=>{step=i;render()});
     const preview=el('span');preview.style.backgroundPosition=(i*50)+'% center';button.prepend(preview);stage.append(button);
   });
   selectRow(box,library.map(x=>x[0]),i=>{current=i;step=0;render()});
   box.append(frame,stage,out,text,ref);
 }
 const guides={'raquette-debutant':racket,'chaussures-padel':shoes,'sac-padel-debutant':bag,'echauffement-padel':timer,'comptage-points-padel':matches,'techniques-padel':techniques,
 'regles-padel':court,'service-padel':court,'tactique-filet':court};
 guides[slug]?.(slug);
})();
