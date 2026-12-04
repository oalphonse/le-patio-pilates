/* Prix des widgets bsport au format du site : bsport écrit « 150.00 € », « 1650.00 € » ; on affiche « 150 € », « 1 650 € »
   (et « 12,50 € » s'il y a des centimes), comme nos propres textes (lignes annuelles, cartes cadeaux).
   Seulement les prix des cartes bsport (.bs-price__container > span) de la page. On change la valeur du nœud de texte
   existant (sans le remplacer) : si bsport redessine le prix, il remet son texte, l'observateur le reformate.
   commun/bsport-prix-seance.js lit ces prix ensuite : il comprend les deux formats. Sans ce script, rien ne change. */
(function(){
  var EN = (document.documentElement.lang || 'fr').indexOf('en') === 0;
  var NBSP = ' ', FINE = ' ';
  function format(txt){
    var m = /^\s*(\d[\d\s  ]*)(?:[.,](\d{1,2}))?\s*€\s*$/.exec(txt);
    if(!m) return null;
    var entier = m[1].replace(/[\s  ]/g, ''), cts = m[2] && +m[2] ? (m[2] + '0').slice(0, 2) : '';
    var milliers = entier.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : FINE);
    return EN ? '€' + milliers + (cts ? '.' + cts : '') : milliers + (cts ? ',' + cts : '') + NBSP + '€';
  }
  function reformater(){
    document.querySelectorAll('.bsport-widget .bs-price__container > span').forEach(function(span){
      var n = span.firstChild;
      if(!n || n.nodeType !== 3) return;
      var v = format(n.nodeValue);
      if(v && v !== n.nodeValue) n.nodeValue = v;
    });
  }
  new MutationObserver(reformater).observe(document.body, {childList:true, subtree:true, characterData:true});
  reformater();
})();
