(() => {
  'use strict';
  const panel=document.querySelector('#comparaison-seance');
  const box=panel.querySelector('#resultat-seance');
  const fields=[...panel.querySelectorAll('input')];
  const format=panel.querySelector('select');
  const price=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
  // Conserver les quarts de centime du partage jusqu’à l’affichage.
  const cents=(amount,divisor)=>Math.floor((amount+divisor/2)/divisor);
  const euros=amount=>price.format(amount/100);
  const make=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;return e};
  function read(field){
    const value=field.value.trim(), minutes=field.inputMode==='numeric';
    if(minutes)return /^\d{1,4}$/.test(value)&&Number(value)>0?Number(value):null;
    if(!/^\d{1,6}([.,]\d{1,2})?$/.test(value))return null;
    const [whole,fraction='']=value.split(/[.,]/);
    return Number(whole)*100+Number(fraction.padEnd(2,'0'));
  }
  function update(original){
    panel.querySelector('[data-mode]').textContent=original?'Exemple fictif':'Votre comparaison';
    const inputs=fields.map(read);
    const bad=inputs.indexOf(null);
    fields.forEach((f,i)=>{
      if(inputs[i]===null){
        f.setAttribute('aria-invalid','true');
        f.setAttribute('aria-describedby','resultat-seance');
      }else{
        f.removeAttribute('aria-invalid');
        f.removeAttribute('aria-describedby');
      }
    });
    box.replaceChildren();
    if(bad!==-1){
      const f=fields[bad],sport=f.closest('fieldset').querySelector('legend').textContent;
      const hint=f.inputMode==='numeric'?'Indiquez une durée de 1 à 9 999 minutes, sans décimales.':'Utilisez de 1 à 6 chiffres avant la virgule, sans signe, et jusqu’à 2 décimales.';
      box.append(make('strong',sport+' · '+f.labels[0].textContent),make('p',hint));return;
    }
    const [cp,mp,lp,ct,mt,lt]=inputs,n=Number(format.value);
    const p=cp+4*lp,t=ct+n*lt;
    const costP=cents(p,4),costT=cents(t,n),hourP=cents(p*60,4*mp),hourT=cents(t*60,n*mt);
    const result=(a,b,unit)=>a===b?'Même coût '+unit+' au centime près.':(a<b?'Padel':'Tennis')+' · '+euros(Math.abs(a-b))+' de moins '+unit+'.';
    box.append(make('strong',result(costP,costT,'par séance')));
    const table=document.createElement('table');
    table.setAttribute('aria-label','Coût par personne, location comprise');
    const header=table.createTHead().insertRow();
    for(const text of ['Par joueur','Padel','Tennis']){
      const th=make('th',text);th.scope='col';header.append(th);
    }
    const body=table.createTBody();
    for(const [text,a,b] of [['Terrain',cents(cp,4),cents(ct,n)],['Location',lp,lt],['Séance',costP,costT],['Par heure',hourP,hourT]]){
      const row=body.insertRow(),th=make('th',text);th.scope='row';row.append(th);
      row.insertCell().textContent=euros(a);row.insertCell().textContent=euros(b);
    }
    box.append(table);
    if(mp!==mt)box.append(make('p',result(hourP,hourT,'par heure')));
    if((costP-costT)*(hourP-hourT)<0)box.append(make('p','Le créneau le moins cher est aussi le plus court. Pour jouer aussi longtemps, comparez la dernière ligne.'));
    else if(cents(cp,4)===cents(ct,n)&&lp!==lt)box.append(make('p','La part de terrain est la même. La différence vient de la location de la raquette.'));
    else if(mp===mt)box.append(make('p','Les deux séances durent '+mp+' minutes. Le prix du terrain est partagé entre quatre au padel et '+(n===2?'deux':'quatre')+' au tennis.'));
  }
  panel.addEventListener('input',()=>update(false));
  panel.querySelector('[data-example]').onclick=()=>{
    for(const f of fields)f.value=f.defaultValue;
    format.selectedIndex=0;
    update(true);
  };
  panel.querySelector('[data-clear]').onclick=()=>{
    for(const f of fields)if(f.id.endsWith('-terrain'))f.value='';else if(f.id.endsWith('-loc'))f.value='0';
    update(false);fields[0].focus();
  };
  const method=document.querySelector('.prep-calcul');
  if(method)method.open=false;
  panel.hidden=false;update(fields.every(f=>f.value===f.defaultValue)&&format.value==='2');
})();
