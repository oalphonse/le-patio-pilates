/* Calendrier bsport : bloc « Pas encore de cours le samedi / dimanche ».
   Affiché SEULEMENT quand le jour choisi dans le widget est un samedi ou un dimanche ET qu'aucun cours n'y est prévu.
   - « Ça m'intéresse » : compte la personne (1 par adresse IP et par jour, API /api/interet-<jour> de serveur.py),
     puis déplie « Me prévenir quand les cours du <jour> ouvriront. Plutôt… » : Le matin / L'après-midi / Peu importe.
   - Le choix monte le widget bsport « Acquisition de leads » (nom + e-mail). bsport crée la fiche client
     avec le tag correspondant (Clientèle › Tags : catégories « Cours samedi » et « Cours dimanche »).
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
    samedi:   {'matin':143648, 'apres-midi':143649, 'peu-importe':146578},
    dimanche: {'matin':146579, 'apres-midi':146580, 'peu-importe':146581}
  };
  var MOMENTS = EN
    ? {'matin':'morning', 'apres-midi':'afternoon', 'peu-importe':''}
    : {'matin':'matin', 'apres-midi':'après-midi', 'peu-importe':''};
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
          ? 'Leave your name and email: we\'ll write to you as soon as ' + quand + ' classes open.'
          : 'Laissez-nous votre nom et votre e-mail : on vous écrit dès que les cours du ' + quand + ' ouvrent.',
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
  /* Un bouton propre à chaque jour : on peut se dire intéressé par le samedi ET par le dimanche. */
  function texteBouton(j, fait){
    if(EN) return fait ? 'Noted for ' + NOMS[j] + ' ✓' : 'I\'m interested in ' + NOMS[j] + 's';
    return fait ? 'C\'est noté pour le ' + NOMS[j] + ' ✓' : 'Ça m\'intéresse le ' + NOMS[j];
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
    var bouton = bloc.querySelector('[data-interet-jour]');
    var form = bloc.querySelector('[data-prevenir]');
    var moments = form.querySelectorAll('[data-moment]');
    var leads = form.querySelector('[data-leads]');
    var msgInteret = bloc.querySelector('[data-interet-msg]');
    var jour = null;

    function dejaInteresse(j){ try{ return !!localStorage.getItem('interet-' + j); }catch(e){ return false; } }

    function remplir(j){
      bloc.querySelectorAll('[data-jour-nom]').forEach(function(s){ s.textContent = NOMS[j]; });
      var deja = dejaInteresse(j);
      bouton.disabled = deja;
      bouton.textContent = texteBouton(j, deja);
      bouton.dataset.jour = j;
      if(msgInteret) msgInteret.textContent = '';
      form.hidden = !deja;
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

    bouton.addEventListener('click', function(){
      if(!jour || bouton.disabled) return;
      var j = jour;
      bouton.disabled = true;
      fetch(API + j, {method:'POST'})
        .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
        .then(function(){
          try{ localStorage.setItem('interet-' + j, '1'); }catch(e){}
          if(jour === j) bouton.textContent = texteBouton(j, true);
          if(jour === j){ form.hidden = false; if(moments[0]) moments[0].focus(); }
        })
        .catch(function(){
          if(jour === j) bouton.disabled = false;
          if(msgInteret) msgInteret.textContent = EN ? 'Something went wrong, please try again.' : 'Oups, réessayez dans un instant.';
        });
    });

    /* Choix du moment : met le bouton en avant et monte le formulaire bsport avec le bon tag. */
    function choisirMoment(m){
      moments.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.moment === m ? 'true' : 'false'); });
      if(!m || !jour){ leads.innerHTML = ''; leads.hidden = true; return; }
      monterLeads(leads, jour, m);
    }
    moments.forEach(function(b){
      b.addEventListener('click', function(){
        if(b.getAttribute('aria-pressed') === 'true') return;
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
