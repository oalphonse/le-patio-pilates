/* Calendrier bsport : bloc « Pas encore de cours le samedi / dimanche ».
   Affiché SEULEMENT quand le jour choisi dans le widget est un samedi ou un dimanche ET qu'aucun cours n'y est prévu.
   - « Ça m'intéresse plutôt… » : Le matin / L'après-midi / L'un ou l'autre, les deux me conviennent.
   - Le choix monte le widget bsport « Acquisition de leads » (nom + e-mail) : la personne est inscrite pour être
     prévenue, et bsport crée sa fiche client avec le tag correspondant (Clientèle › Tags : catégories
     « Cours samedi » et « Cours dimanche », tags Matin / Après-midi / L'un ou l'autre).
   - Chaque clic sur un des trois boutons est aussi compté sur notre serveur (API /api/interet-<jour> de serveur.py,
     une personne par adresse IP et par jour, dernier choix retenu), même si la personne ne remplit pas le formulaire.
     Totaux lisibles sur /api/interet.
   Le bloc est écrit dans la page ([data-jour-ferme], caché) ; ce script le place dans le calendrier bsport,
   à la suite des jours (bsport y laisse une zone vide de 800 px de haut), sous le bouton « Prochaine séance »
   de bsport, et l'y remet si bsport redessine.
   Le jour courant est posé sur la section (data-jour-ferme="samedi|dimanche") pour le CSS. */
(function(){
  var API = '../api/interet-';               // en ligne : https://api.<domaine>/api/interet-
  var EN = (document.documentElement.lang || 'fr').indexOf('en') === 0;
  var NOMS = EN ? {samedi:'Saturday', dimanche:'Sunday'} : {samedi:'samedi', dimanche:'dimanche'};
  /* Identifiants des tags bsport (Clientèle › Tags), lus dans le générateur de widget le 02/12/2026.
     Si un tag est supprimé puis recréé dans bsport, son numéro change : le mettre à jour ici. */
  var TAGS = {
    samedi:   {'matin':143648, 'apres-midi':143649, 'les-deux':146578},
    dimanche: {'matin':146579, 'apres-midi':146580, 'les-deux':146581}
  };
  var MOMENTS = EN
    ? {'matin':'morning', 'apres-midi':'afternoon', 'les-deux':''}
    : {'matin':'matin', 'apres-midi':'après-midi', 'les-deux':''};
  var COMPANY = 7023;
  var numeroLeads = 0;

  /* Monte le widget « Acquisition de leads » de bsport dans `boite`, avec le tag du jour et du moment. */
  function monterLeads(boite, j, m){
    var id = 'bsport-leads-' + (++numeroLeads);
    boite.innerHTML = '<div id="' + id + '"></div>';
    boite.hidden = false;
    var quand = NOMS[j] + (MOMENTS[m] ? ' ' + MOMENTS[m] : '');
    var config = {
      parentElement: id,
      companyId: COMPANY,
      franchiseId: null,
      dialogMode: 1,
      widgetType: 'newsletterV2',
      showFab: false,
      fullScreenPopup: false,
      config: {newsletterV2: {
        fieldsType: 'fullNameAndEmail',
        tag_id: TAGS[j][m],
        showTitle: false,
        showSubtitle: true,
        subtitle: EN
          ? 'Get notified when ' + quand + ' classes open: leave your name and email.'
          : 'Me prévenir quand les cours du ' + quand + ' ouvriront : laissez-nous votre nom et votre e-mail.',
        showSuccessTitle: true,
        successTitle: EN ? 'Thank you!' : 'Merci !',
        showSuccessText: true,
        successText: EN
          ? 'We\'ll email you as soon as ' + NOMS[j] + ' classes open.'
          : 'On vous écrit dès que les cours du ' + NOMS[j] + ' ouvrent.'
      }}
    };
    (function monter(essai){
      if(!document.getElementById(id)) return;          // jour changé entre-temps
      if(!window.BsportWidget){ if(essai < 50) setTimeout(function(){ monter(essai + 1); }, 100 * essai); return; }
      window.BsportWidget.mount(config);
    })(1);
  }
  /* Compte le clic (jour + moment). Silencieux : si le serveur ne répond pas, le formulaire s'affiche quand même. */
  function compterClic(j, m){
    try{
      fetch(API + j, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({moment:m}), keepalive:true})
        .catch(function(){});
    }catch(e){}
  }

  function jourChoisi(widget){
    var el = widget.querySelector('.bs-week__header__date__weekDay--is-selected');
    var t = el ? (el.textContent || '').trim().toLowerCase() : '';
    if(/^(sam|sat)/.test(t)) return 'samedi';
    if(/^(dim|sun)/.test(t)) return 'dimanche';
    return null;
  }

  function installer(bloc){
    var section = bloc.closest('section') || document.body;
    var widget = section.querySelector('.bsport-widget');
    if(!widget) return;
    var form = bloc.querySelector('[data-prevenir]');
    var moments = form.querySelectorAll('[data-moment]');
    var leads = form.querySelector('[data-leads]');
    var jour = null;

    function remplir(j){
      bloc.querySelectorAll('[data-jour-nom]').forEach(function(s){ s.textContent = NOMS[j]; });
      choisirMoment(null);
    }

    function verifier(){
      var j = jourChoisi(widget);
      var cal = widget.querySelector('.bs-calendar');
      var charge = !!widget.querySelector('.bs-week__listMode__content__day__date, .bs-calendar--no-offer');
      var vide = widget.querySelectorAll('.bs-offer-list-item').length === 0;
      var afficher = !!(j && cal && charge && vide);
      if(afficher){
        /* en dernier : sous le bouton « Prochaine séance » de bsport (.bs-calendar--no-offer) */
        if(bloc.parentNode !== cal || bloc.nextSibling) cal.appendChild(bloc);
        if(j !== jour){ jour = j; remplir(j); }
        bloc.hidden = false;
        if(section.dataset.jourFerme !== j) section.dataset.jourFerme = j;
      } else {
        bloc.hidden = true;
        jour = null;
        if(section.dataset.jourFerme) delete section.dataset.jourFerme;
      }
    }

    /* Choix du moment : met le bouton en avant et monte le formulaire bsport avec le bon tag. */
    function choisirMoment(m){
      moments.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.moment === m ? 'true' : 'false'); });
      if(!m || !jour){ leads.innerHTML = ''; leads.hidden = true; return; }
      monterLeads(leads, jour, m);
    }
    moments.forEach(function(b){
      b.addEventListener('click', function(){
        if(b.getAttribute('aria-pressed') === 'true' || !jour) return;
        compterClic(jour, b.dataset.moment);
        choisirMoment(b.dataset.moment);
      });
    });

    var prevu = false;
    new MutationObserver(function(){
      if(prevu) return; prevu = true;
      requestAnimationFrame(function(){ prevu = false; verifier(); });
    }).observe(widget, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['class']});
    verifier();
  }

  function demarrer(){ document.querySelectorAll('[data-jour-ferme]').forEach(installer); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
