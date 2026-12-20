(() => {
 'use strict';
 const calc=document.getElementById('calcul-location');
 if(calc){
   const fields=Array.from(calc.querySelectorAll('input'));
   const out=calc.querySelector('.v35-result');
   const currency=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
   const euros=x=>currency.format(x/100);
   const preset=calc.querySelector('#tarif-exemple');
   const copy=calc.querySelector('#copier-bilan');
   const status=calc.querySelector('#etat-copie');
   const fallback=calc.querySelector('#texte-bilan');
   const next=calc.querySelector('#suite-calcul');
   let summary='';
   function update(){
     status.textContent='';fallback.hidden=true;fallback.value='';
     copy.disabled=true;next.hidden=true;summary='';
     if(fields.some(i=>!i.value||!i.validity.valid)){
       out.textContent='Saisissez trois montants positifs ou nuls et au moins une partie entière (maximum 10 000).';return;
     }
     const [fee,price,care,n]=fields.map((i,k)=>Math.round(i.valueAsNumber*(k===3?1:100)));
     const buy=price+care,rent=n*fee,diff=Math.abs(rent-buy);
     const title=document.createElement('strong');
     title.textContent=buy===rent?'Même coût sur la période':(buy<rent?'Achat':'Location')+' · '+euros(diff)+' de moins';
     const cost=document.createElement('p');
     cost.textContent='Location '+euros(rent)+' contre '+euros(buy)+' à l’achat, entretien inclus. Par partie, cela donne '+euros(fee)+' contre '+euros(buy/n)+'.';
     const threshold=document.createElement('span');
     const at=fee?Math.floor(buy/fee)+1:0;
     threshold.textContent=fee===0?(buy===0?'Les deux options sont gratuites.':'Le prêt gratuit reste moins cher.'):(buy>0&&buy%fee===0?'Égalité après '+buy/fee+' partie'+(buy===fee?'':'s')+'. ':'')+'L’achat coûte moins cher dès la '+(at===1?'première':at+'ᵉ')+' partie.';
     out.replaceChildren(title,cost,threshold);
     const action=next.querySelector('a');
     const ready=buy<rent;
     action.hash=ready?'choisir-raquette':'essai';
     action.textContent=ready?'Choisir deux modèles à essayer →':'Comparer deux raquettes prêtées →';
     next.hidden=false;copy.disabled=false;
     summary='Padel · '+n+(n===1?' partie':' parties')+' à '+euros(fee)+' de location. '+cost.textContent+' '+threshold.textContent+' https://leguidedupadel.fr/louer-ou-acheter-raquette-padel#guide-section-1';
   }
   fields.forEach((field,index)=>field.addEventListener('input',()=>{
     if(index===0)preset.value='';
     update();
   }));
   preset.onchange=()=>{
     if(preset.value)fields[0].value=preset.value;
     else fields[0].focus();
     update();
   };
   calc.querySelector('button').onclick=()=>{
     preset.value='';fields.forEach(i=>i.value=i.defaultValue);update();
   };
   copy.onclick=async()=>{
     const current=summary;
     if(!current)return;
     try{
       await navigator.clipboard.writeText(current);
       if(summary===current){status.textContent='Calcul copié.';fallback.hidden=true}
     }catch{
       if(summary!==current)return;
       status.textContent='Copiez le texte sélectionné.';
       fallback.value=current;fallback.hidden=false;fallback.focus();fallback.select();
     }
   };
   calc.hidden=false;update();
 }
 const wrap=document.getElementById('pose-surgrip');
 if(wrap){
   const steps=['Le bouchon','La spirale','La finition'];
   const captions=['Ancrez le départ de la bande au bout du manche, en laissant la dragonne dégagée.','Remontez vers le cadre. Chaque tour recouvre légèrement le bord du précédent.','Bloquez le dernier tour avec le ruban de finition, juste sous le cadre.'];
   wrap.innerHTML='<div class="v35-steps" role="group" aria-label="Étapes de la pose"></div><svg aria-hidden="true" viewBox="0 0 360 128"><defs><linearGradient id="ruban" x2="0" y2="1"><stop stop-color="#f6ffbc"/><stop offset="1" stop-color="#abd425"/></linearGradient><clipPath id="poignee"><rect x="74" y="40" width="207" height="48" rx="4"/></clipPath></defs><rect width="360" height="128" rx="15" fill="#082750"/><path d="M66 64C13 0 5 120 66 66" stroke="#90cdfb" fill="none" stroke-width="4"/><path d="M279 48L357 -8M279 80L357 136" stroke="#56a8f4" stroke-width="20"/><rect x="71" y="40" width="215" height="48" rx="6" fill="#657f9c"/><path d="M74 46H282M74 80H282" stroke="#92aff1" stroke-width="4"/><g clip-path="url(#poignee)" class="v35-turns"></g><rect x="60" y="33" width="16" height="62" rx="5" fill="#f3faff"/><rect class="v35-tape" x="266" y="37" width="18" height="54" rx="4" fill="#f3faff"/></svg><p role="status"></p>';
   const row=wrap.querySelector('.v35-steps'),band=wrap.querySelector('.v35-turns');
   for(let i=0;i<10;i++){
     const strip=document.createElementNS('http://www.w3.org/2000/svg','path');
     strip.setAttribute('d',i===0?'M74 39h28v51H74z':'M'+(75+(i-1)*23)+' 39h26l14 50h-26z');
     strip.setAttribute('fill','url(#ruban)');strip.setAttribute('stroke','#739612');band.append(strip);
   }
   function choose(n){
     Array.from(row.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n)));
     Array.from(band.children).forEach((turn,i)=>{
       const show=i<=[0,6,9][n];
       turn.style.transitionDelay=(show?i*45:0)+'ms';turn.style.opacity=show?1:0;
     });
     wrap.querySelector('.v35-tape').style.opacity=n===2?1:0;
     wrap.querySelector('p').textContent=captions[n];
   }
   steps.forEach((text,i)=>{const b=document.createElement('button');b.type='button';b.className='at-btn';b.textContent=(i+1)+' · '+text;b.onclick=()=>choose(i);row.append(b)});
   choose(0);wrap.hidden=false;
 }
})();
