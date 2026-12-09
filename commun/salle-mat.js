/* Future salle de Pilates Mat : bouton « Ça m'intéresse » + formulaire bsport pour être prévenu·e de l'ouverture.
   Même principe que les cours du samedi / dimanche (commun/bsport-jour-ferme.js) :
   - le clic est compté sur notre serveur (API /api/interet-mat de serveur.py, une personne par adresse IP),
     même si la personne ne remplit pas le formulaire ; totaux lisibles sur /api/interet ;
   - puis le widget bsport « Acquisition de leads » (nom + e-mail) s'ouvre sous le bouton : bsport crée la fiche
     client avec le tag « Ça m'intéresse » (Clientèle › Tags, catégorie « Salle Mat »).
   Utilisation dans la page :
     <div data-mat-interet>
       <button type="button" data-mat-bouton aria-pressed="false">Ça m'intéresse</button>
       <div data-mat-leads hidden></div>
     </div> */
(function(){
  /* Identifiant du tag bsport « Salle Mat › Ça m'intéresse », lu dans Clientèle › Tags le 09/12/2026.
     Si le tag est supprimé puis recréé dans bsport, son numéro change : le mettre à jour ici. */
  var TAG = 147342;
  var COMPANY = 7023;
  var racine = (document.querySelector('script[src*="commun/salle-mat.js"]') || {}).getAttribute
    ? document.querySelector('script[src*="commun/salle-mat.js"]').getAttribute('src').replace(/commun\/salle-mat\.js.*$/, '')
    : '';
  var API = racine + 'api/interet-mat';
  var numero = 0;

  function chargerBsport(){
    if(window.BsportWidget || document.getElementById('bsport-widget-cdn')) return;
    var s = document.createElement('script');
    s.id = 'bsport-widget-cdn'; s.src = 'https://cdn.bsport.io/scripts/widget.js';
    document.head.appendChild(s);
  }

  function monter(boite){
    var id = 'bsport-leads-mat-' + (++numero);
    boite.innerHTML = '<div id="' + id + '"></div>';
    boite.hidden = false;
    var config = {
      parentElement: id, companyId: COMPANY, franchiseId: null, dialogMode: 1,
      widgetType: 'newsletterV2', showFab: false, fullScreenPopup: false,
      config: {newsletterV2: {
        fieldsType: 'fullNameAndEmail', tag_id: TAG,
        showTitle: false, showSubtitle: true,
        subtitle: 'Me prévenir à l\'ouverture de la salle Mat : laissez-nous votre nom et votre e-mail.',
        showSuccessTitle: true, successTitle: 'Merci !',
        showSuccessText: true, successText: 'On vous écrit dès que les cours de Pilates Mat ouvrent.'
      }}
    };
    chargerBsport();
    (function essayer(n){
      if(!document.getElementById(id)) return;
      if(!window.BsportWidget){ if(n < 50) setTimeout(function(){ essayer(n + 1); }, 100 * n); return; }
      window.BsportWidget.mount(config);
    })(1);
  }

  function compter(){
    try{
      fetch(API, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({moment:'interesse'}), keepalive:true})
        .catch(function(){});
    }catch(e){}
  }

  document.querySelectorAll('[data-mat-interet]').forEach(function(zone){
    var bouton = zone.querySelector('[data-mat-bouton]');
    var leads = zone.querySelector('[data-mat-leads]');
    if(!bouton || !leads) return;
    bouton.addEventListener('click', function(){
      if(bouton.getAttribute('aria-pressed') === 'true') return;
      bouton.setAttribute('aria-pressed', 'true');
      compter();
      monter(leads);
    });
  });
})();
