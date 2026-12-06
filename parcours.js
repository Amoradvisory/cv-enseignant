'use strict';
(() => {
 const panel=document.querySelector('#filtres-parcours');
 const grid=document.querySelector('#liste-experiences');
 if(!panel||!grid) return;
 const original=Array.from(grid.querySelectorAll('[data-experience]'));
 const cards=new Map(original.map(card=>[card.dataset.experience,card]));
 const buttons=Array.from(panel.querySelectorAll('button[data-path]'));
 const note=document.querySelector('#parcours-note');
 const announce=document.querySelector('#parcours-annonce');
 const share=document.querySelector('#partage-parcours');
 const link=document.querySelector('#lien-parcours');
 const copy=document.querySelector('#copier-parcours');
 const copyStatus=document.querySelector('#statut-copie');
 const modes={
  tout:{label:'Tout le parcours', priority:[], message:'Parcourez les huit établissements et les responsabilités exercées.'},
  secondaire:{label:'Secondaire', priority:['lys','quievrain','icet'], message:'Voir d’abord les cours de sciences économiques au général, de comptabilité et gestion, et les matières commerciales.'},
  qualifiant:{label:'Alternance et qualifiant', priority:['cefa','icet','iet'], message:'Voir d’abord l’alternance, les situations de vente et les projets d’entreprise liés aux stages.'},
  adultes:{label:'Formation d’adultes', priority:['quievrain','iet','cefa'], message:'Compétences transférables depuis le secondaire : exercices de gestion, projets appliqués et lien avec le travail en entreprise. La formation d’adultes est une cible.'}
 };
 const isPublic=location.origin==='https://amoradvisory.github.io'&&/^\/cv-enseignant\/(?:index\.html)?$/.test(location.pathname);
 let mode='tout';
 const valid=value=>Object.hasOwn(modes,value)?value:'tout';
 const route=()=>valid(new URL(location.href).searchParams.get('parcours'));
 function apply(next,speak=false){
  mode=valid(next);
  const {label,priority,message}=modes[mode];
  const picks=new Set(priority);
  const ordered=[...priority.map(id=>cards.get(id)).filter(Boolean),...original.filter(card=>!picks.has(card.dataset.experience))];
  for(const card of ordered){
   const prefer=picks.has(card.dataset.experience);
   card.classList.toggle('is-priority',prefer);
   let badge=card.querySelector('.path-badge');
   if(prefer&&!badge){badge=document.createElement('span');badge.className='path-badge';badge.textContent='À lire en premier';card.prepend(badge);}
   if(!prefer&&badge)badge.remove();
   grid.append(card);
  }
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.path===mode));
  note.textContent=message;
  if(speak)announce.textContent=label+' : huit expériences disponibles'+(priority.length?', trois mises en avant.':'.');
  if(isPublic){
   const url=new URL(location.pathname,location.origin);
   if(mode!=='tout')url.searchParams.set('parcours',mode);
   url.hash='parcours'; link.value=url.href;
  }
  copyStatus.textContent='';
 }
 for(const button of buttons)button.addEventListener('click',()=>{
  const next=valid(button.dataset.path);
  if(next===mode)return;
  const url=new URL(location.href);
  if(next==='tout')url.searchParams.delete('parcours');else url.searchParams.set('parcours',next);
  try{history.pushState(null,'',url);}catch{/* Certaines ouvertures locales bloquent l’historique ; les boutons restent utilisables. */}
  apply(next,true);
 });
 window.addEventListener('popstate',()=>apply(route(),true));
 copy.addEventListener('click',async()=>{
  if(!isPublic)return;
  try{await navigator.clipboard.writeText(link.value);copyStatus.textContent='Lien copié.';}
  catch{link.focus();link.select();copyStatus.textContent='Lien sélectionné. Copiez-le depuis votre navigateur.';}
 });
 apply(route());
 share.hidden=!isPublic;
 panel.hidden=false;
})();
