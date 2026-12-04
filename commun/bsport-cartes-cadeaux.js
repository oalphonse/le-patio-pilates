/* Cartes cadeaux (Tarifs, section #cartes-cadeaux) : textes et ordre des cartes du widget bsport « giftcard ».
   bsport affiche « Carte cadeau · Une séance » et « 35.00 € », dans un ordre aléatoire.
   On ne touche pas au DOM de bsport (React le redessine) : on pose sur chaque carte (.bs-marketplace-giftcard__item)
   data-nom, data-prix et data-ordre ; commun/bsport-cartes-cadeaux.css masque les textes d'origine,
   affiche data-nom / data-prix (::before / ::after) et range les cartes avec data-ordre. */
(function(){
  var ORDRE = [/une s[ée]ance/i, /d[ée]couverte/i, /\b5 s/i, /\b10 s/i, /\b20 s/i, /\b30 s/i, /libre/i];

  function prix(txt){
    var m = /(\d[\d\s.,]*)\s*€/.exec(txt || '');
    if(!m) return 'Le montant de votre choix';
    var n = parseFloat(m[1].replace(/\s/g,'').replace(',', '.'));
    return (n % 1 ? n.toFixed(2).replace('.', ',') : String(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
  }

  function mettreAJour(racine){
    racine.querySelectorAll('.bs-marketplace-giftcard__item').forEach(function(item){
      var titre = item.querySelector('.bs-marketplace-giftcard__item__name');
      var valeur = item.querySelector('.bs-marketplace-giftcard__item__price');
      if(!titre) return;
      var nom = titre.textContent.replace(/^\s*carte cadeau\s*[·:\-–]\s*/i, '').trim();
      var rang = ORDRE.findIndex(function(r){ return r.test(nom); });
      if(item.dataset.nom !== nom) item.dataset.nom = nom;
      var p = prix(valeur && valeur.textContent);
      if(item.dataset.prix !== p) item.dataset.prix = p;
      var o = String(rang < 0 ? 9 : rang + 1);
      if(item.dataset.ordre !== o) item.dataset.ordre = o;
    });
  }

  /* bsport peut remplacer le conteneur : on observe la section entière et on relit le widget à chaque fois */
  var zone = document.getElementById('cartes-cadeaux');
  if(!zone) return;
  function maj(){ mettreAJour(zone); }
  new MutationObserver(maj).observe(zone, {childList:true, subtree:true, characterData:true});
  maj();
})();
