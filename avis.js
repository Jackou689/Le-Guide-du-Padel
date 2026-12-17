(() => {
 'use strict';
 const footer=document.querySelector('.lgp-footer-in');
 if(!footer||!window.HTMLDialogElement)return;
 const button=document.createElement('button');
 button.type='button';button.className='avis-link';button.textContent='Proposer une idée ou signaler un problème';
 footer.after(button);
 const d=document.createElement('dialog');
 d.className='avis-box';d.setAttribute('aria-labelledby','avis-title');
 d.innerHTML=`<form>
 <button type="button" class="avis-close" aria-label="Fermer">×</button>
 <h2 id="avis-title">À vous la parole</h2>
 <label for="avis-type">Je souhaite</label>
 <select id="avis-type"><option>Proposer une idée</option><option>Signaler un problème</option><option>Corriger une information</option></select>
 <label for="avis-text">Votre message</label>
 <textarea id="avis-text" rows="4" maxlength="700" required placeholder="Que manque-t-il sur cette page ?"></textarea>
 <p>Votre messagerie s’ouvrira avec votre texte et le lien de la page. Vous pourrez les modifier avant l’envoi à <strong>contact@leguidedupadel.fr</strong>.</p>
 <div><button type="submit">Préparer l’e-mail</button><button type="button" class="avis-copy">Copier le texte</button></div>
 <output aria-live="polite"></output></form>`;
 document.body.append(d);
 const q=s=>d.querySelector(s),field=q('textarea'),status=q('output');
 const page=document.querySelector('link[rel=canonical]')?.href||'https://leguidedupadel.fr/';
 const message=()=>field.value.trim()+'\r\n\r\nPage consultée — '+page;
 const subject=()=>'[Le Guide du Padel] '+q('select').value;
 for(const b of [button,...document.querySelectorAll('[data-avis]')]){
   b.setAttribute('aria-haspopup','dialog');
   b.addEventListener('click',()=>{d.showModal();q('select').focus()});
 }
 q('.avis-close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d)d.close()};
 field.oninput=()=>{field.setCustomValidity('');status.textContent=''};
 function valid(){
   field.setCustomValidity(field.value.trim()?'':'Écrivez votre message avant de continuer.');
   return field.reportValidity();
 }
 q('form').onsubmit=e=>{
   e.preventDefault();if(!valid())return;
   status.textContent='Si rien ne s’ouvre, copiez le texte dans votre messagerie.';
   location.href='mailto:contact@leguidedupadel.fr?subject='+encodeURIComponent(subject())+'&body='+encodeURIComponent(message());
 };
 q('.avis-copy').onclick=async()=>{
   if(!valid())return;
   try{await navigator.clipboard.writeText(subject()+'\n'+message());status.textContent='Texte et lien copiés.'}
   catch{field.focus();field.select();status.textContent='Copiez le texte sélectionné et ajoutez le lien '+page}
 };
})();
