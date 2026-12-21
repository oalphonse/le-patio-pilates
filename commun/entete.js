/* En-tête commun : ouverture du menu.
   Le menu s'ouvre et se ferme au CLIC (ou au toucher) sur « Menu », sur ordinateur comme sur mobile ;
   plus d'ouverture au survol (demandé le 14/11).
   Fermeture : Échap, clic en dehors, clic sur un lien du menu, ou quand le focus clavier quitte le menu. */
(function(){
  const entete=document.querySelector('.site-header');
  const bouton=document.getElementById('menu-btn');
  const panneau=document.getElementById('menu');
  if(!entete||!bouton||!panneau) return;
  const ouvrir=o=>{ entete.classList.toggle('open',o); bouton.setAttribute('aria-expanded',String(o)); };
  bouton.addEventListener('click',()=>ouvrir(!entete.classList.contains('open')));
  panneau.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>ouvrir(false)));
  document.addEventListener('click',e=>{ if(!e.target.closest('.menu-zone')) ouvrir(false); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&entete.classList.contains('open')){ ouvrir(false); bouton.focus(); } });
  const zone=bouton.closest('.menu-zone');
  zone.addEventListener('focusout',e=>{ if(e.relatedTarget && !zone.contains(e.relatedTarget)) ouvrir(false); });
})();

/* Bouton « espace client » bsport, dans l'en-tête à côté de « Réserver » (icône bonhomme).
   C'est le bouton flottant de bsport (widget consumerSpace, option showFab), normalement fixé en bas à gauche :
   - déconnecté, un clic ouvre la fenêtre de connexion bsport ;
   - connecté, un clic déplie son menu : Mes réservations, Mon panier, Mon profil, Mes souscriptions, Déconnexion.
   On monte le widget hors de l'écran ; bsport pose le bloc du bouton flottant dans <body>. On le LAISSE dans
   <body> (le déplacer fait planter bsport, qui insère son fond de menu juste avant ce bloc) et on le SUPERPOSE
   à .fab-place de l'en-tête : sa position (--fab-x, --fab-y) suit l'emplacement à chaque défilement ou
   redimensionnement. entete.css le met à la taille de l'en-tête, remplace son icône par le bonhomme et fait
   déplier le menu vers le bas. En attendant (ou sans JavaScript / si bsport ne répond pas), .fab-place contient
   un simple lien bonhomme vers la page de connexion bsport. */
(function(){
  const place=document.querySelector('.fab-place'); if(!place) return;
  const STUDIO=7023, CDN='https://cdn.bsport.io/scripts/widget.js';
  /* entrées du menu bsport (fr / en) : sert à reconnaître le bloc du bouton flottant */
  const ENTREES=/^(mon panier|my basket|mes réservations|my bookings|mon profil|my profile)$/i;
  function attendre(test,essais){
    return new Promise(res=>{ let n=0; (function boucle(){ const v=test(); if(v||n++>=essais) return res(v||null); setTimeout(boucle,100); })(); });
  }
  /* Bloc du bouton flottant pas encore habillé (enfant direct de <body>, contenant les entrées du menu
     et le bouton principal sans titre), ou null. */
  function blocFlottant(){
    for(const x of document.querySelectorAll('body > div button[title]')){
      if(!ENTREES.test(x.title.trim()) || x.closest('.site-header')) continue;
      let r=x; while(r.parentElement && r.parentElement!==document.body) r=r.parentElement;
      if(!r.classList.contains('fab-bsport') && r.querySelector(':scope > button:last-child:not([title])')) return r;
    }
    return null;
  }
  /* Position de .fab-place, recopiée sur le bloc habillé du moment (--fab-x, --fab-y, --fab-l). */
  /* Deux modes, pour que le bouton ne « traîne » jamais derrière l'en-tête pendant un défilement rapide :
     - en-tête collé en haut (sticky) : bloc fixé à l'écran (position:fixed) ;
     - en-tête pas encore collé (haut de l'accueil, sous le bandeau d'annonce) : bloc ancré dans la PAGE
       (.fab-page, position:absolute), il défile donc exactement avec l'en-tête, sans attendre le JavaScript.
     Au moment du passage d'un mode à l'autre, les deux positions coïncident. */
  const entete=document.querySelector('.site-header');
  let bloc=null, prevu=false;
  function suivre(){
    prevu=false;
    if(!bloc||!bloc.isConnected) return;
    const r=place.getBoundingClientRect();
    const colle=!entete || entete.getBoundingClientRect().top<=0.5;
    bloc.classList.toggle('fab-page',!colle);
    bloc.style.setProperty('--fab-x', Math.round(r.left+(colle?0:window.scrollX))+'px');
    bloc.style.setProperty('--fab-y', Math.round(r.top+(colle?0:window.scrollY))+'px');
    bloc.style.setProperty('--fab-l', Math.round(r.width)+'px');
  }
  function demander(){ if(!prevu){ prevu=true; requestAnimationFrame(suivre); } }
  /* bsport RECRÉE son bloc (nouvel élément, sans nos réglages) à chaque ouverture / fermeture de sa fenêtre
     de connexion, et sans doute à la connexion : on surveille <body> en permanence et on habille chaque
     nouveau bloc. Tant qu'aucun bloc habillé n'est affiché, le lien bonhomme de secours reprend sa place. */
  function habiller(b){
    if(!b.classList.contains('fab-bsport')) b.classList.add('fab-bsport');
    const principal=b.querySelector(':scope > button:last-child');
    if(principal){ principal.setAttribute('aria-label','Mon espace'); principal.title='Mon espace'; }
    if(b!==bloc){ bloc=b; suivre(); }
  }
  /* Le bloc habillé n'est « bon » que s'il est encore dans la page ET affichable (rond principal présent,
     taille non nulle, pas masqué) : sinon le lien bonhomme de secours reprend sa place, pour que l'en-tête
     ne se retrouve jamais sans bouton de connexion (signalé le 02/12/2026, cas non reproduit). */
  function utilisable(b){
    if(!b||!b.isConnected) return false;
    const rond=b.querySelector(':scope > button:last-child'); if(!rond) return false;
    const r=rond.getBoundingClientRect(), s=getComputedStyle(b);
    return r.width>0 && r.height>0 && s.visibility!=='hidden' && s.display!=='none';
  }
  function verifier(){
    const b=blocFlottant();
    if(b) habiller(b);
    else if(bloc&&!bloc.isConnected) bloc=null;
    place.classList.toggle('fab-ok', utilisable(bloc));
  }
  function installer(){
    if(!window.BsportWidget&&!document.getElementById('bsport-widget-cdn')){
      const s=document.createElement('script'); s.id='bsport-widget-cdn'; s.src=CDN; document.head.appendChild(s);
    }
    const boite=document.createElement('div');
    boite.id='bsport-widget-espace'; boite.className='compte-widget'; boite.setAttribute('aria-hidden','true');
    document.body.appendChild(boite);
    /* MutationObserver : le bloc est habillé avant son premier affichage (jamais visible en bas à gauche). */
    new MutationObserver(verifier).observe(document.body,{childList:true,subtree:true});
    setInterval(verifier,2000); // filet : un changement de style seul ne déclenche pas l'observateur
    window.addEventListener('scroll',suivre,{passive:true});
    window.addEventListener('resize',demander);
    if(window.ResizeObserver) new ResizeObserver(demander).observe(document.querySelector('.site-header')||document.body);
    attendre(()=>window.BsportWidget,100).then(bw=>{
      if(!bw) return;
      bw.mount({parentElement:boite.id,companyId:STUDIO,franchiseId:null,dialogMode:1,widgetType:'consumerSpace',
                showFab:true,fullScreenPopup:false,styles:undefined,config:{consumerSpace:{}}});
    });
  }
  /* bsport bloque le défilement pendant sa fenêtre (body style="overflow:hidden"), puis à la fermeture pose
     overflow:auto au lieu de rendre la main : le <body> devient une zone de défilement interne et l'en-tête
     (sticky) ne suit plus. On retire ce overflow:auto dès qu'il apparaît (le overflow-x:clip des pages revient). */
  /* Clic sur le lien bonhomme de secours (affiché tant que le bouton bsport n'est pas prêt, ou pendant que bsport
     le recrée, par exemple juste après une connexion) : on ne quitte PAS le site. On clique à sa place sur le
     bouton bsport s'il existe (fenêtre de connexion ou menu), en l'attendant jusqu'à 5 s s'il charge encore ;
     on ne suit le lien vers bsport que si le bouton n'arrive jamais (signalé le 21/12/2026). */
  function rondBsport(){
    const b=(bloc&&bloc.isConnected)?bloc:blocFlottant();
    const rond=b&&b.querySelector(':scope > button:last-child');
    if(!rond) return null;
    habiller(b); suivre();
    return rond;
  }
  place.addEventListener('click',e=>{
    const lien=e.target.closest('a.compte'); if(!lien||e.ctrlKey||e.metaKey||e.shiftKey) return;
    e.preventDefault();
    if(place.dataset.attente) return;
    place.dataset.attente='1';
    attendre(rondBsport,50).then(rond=>{
      delete place.dataset.attente;
      if(rond) rond.click(); else window.location.href=lien.href;
    });
  });
  new MutationObserver(()=>{ if(document.body.style.overflow==='auto') document.body.style.removeProperty('overflow'); })
    .observe(document.body,{attributes:true,attributeFilter:['style']});
  if(document.readyState==='complete') installer(); else window.addEventListener('load',installer);
})();

/* Bouton EN : la version anglaise n'existe pas encore (traduction sur place prévue une fois les textes français
   définitifs, voir PASSATION.md). En attendant, un clic affiche « English version coming soon » quelques secondes. */
(function(){
  var bulle = null, minuteur = 0;
  document.addEventListener('click', function(e){
    var b = e.target.closest('button.langue'); if(!b) return;
    if(!bulle){
      bulle = document.createElement('div'); bulle.className = 'langue-bientot'; bulle.setAttribute('role', 'status'); bulle.lang = 'en';
      document.body.appendChild(bulle);
    }
    bulle.textContent = 'English version coming soon.';
    var r = b.getBoundingClientRect();
    bulle.style.top = Math.round(r.bottom + 10) + 'px';
    bulle.style.left = Math.round(Math.min(Math.max(r.left + r.width / 2, 110), innerWidth - 110)) + 'px';
    bulle.classList.add('on');
    clearTimeout(minuteur); minuteur = setTimeout(function(){ bulle.classList.remove('on'); }, 2600);
  });
})();

/* Mention « Visuel de projection – généré par IA » en petit, en blanc, en bas à droite de chaque photo du studio
   (toutes les images du dossier photos-le-patio, sauf le visuel de la carte cadeau). Style : commun/entete.css */
(function(){
  function poser(){
    document.querySelectorAll('img[src*="photos-le-patio/"]').forEach(function(img){
      if (/carte-cadeau/.test(img.getAttribute('src'))) return;
      var parent = img.parentElement;
      if (!parent || parent.querySelector(':scope > .photo-nc')) return;
      if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
      var m = document.createElement('span');
      m.className = 'photo-nc' + (parent.classList.contains('oval') ? ' photo-nc-oval' : '');
      m.setAttribute('aria-hidden', 'true');
      m.textContent = 'Visuel de projection\u00a0– généré\u00a0par\u00a0IA'; // espaces insécables : coupe seulement après le tiret
      parent.appendChild(m);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poser); else poser();
})();

/* Encart « Infos pratiques » après une réservation ou un achat (demandé le 19/12/2026).
   L'écran de fin est affiché par bsport dans un cadre (iframe) qu'on ne peut pas modifier. Mais bsport envoie à la page
   le message { source:'bsport', type:'PAYMENT_SUCCESS' } à l'affichage de cet écran, réservation sans paiement comprise :
   on pose alors notre encart par-dessus la fenêtre, en bas. Le message peut aussi arriver si l'opération a échoué
   (même écran, texte d'erreur) : l'encart ne doit donc jamais dire que la réservation est confirmée.
   Le lien s'ouvre dans un nouvel onglet pour ne pas faire perdre l'écran de fin. */
(function(){
  const script=document.currentScript; if(!script) return;
  const lien=new URL('../#infos-pratiques',script.src).href;
  const EN=/^en/i.test(document.documentElement.lang);
  let encart=null;
  function montrer(){
    if(encart&&encart.isConnected) return;
    encart=document.createElement('div');
    encart.className='infos-fin'; encart.setAttribute('role','status');
    encart.innerHTML='<p><b></b><span></span></p><a target="_blank" rel="noopener"></a><button type="button">×</button>';
    encart.querySelector('b').textContent=EN?'Coming to the studio':'Venir au studio';
    encart.querySelector('span').textContent=EN?'Address, access and parking':'Adresse, accès et parking';
    const a=encart.querySelector('a'); a.href=lien; a.textContent=EN?'Practical info':'Infos pratiques';
    const x=encart.querySelector('button'); x.setAttribute('aria-label',EN?'Close':'Fermer');
    x.addEventListener('click',()=>encart.remove());
    document.body.appendChild(encart);
  }
  window.addEventListener('message',e=>{
    if(e.origin!=='https://backoffice.bsport.io') return;
    const d=e.data; if(d&&d.source==='bsport'&&d.type==='PAYMENT_SUCCESS') montrer();
  });
})();
