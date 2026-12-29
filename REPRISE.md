# Reprise de session — site et bsport du Patio

État au **9 décembre 2026**. Ce fichier sert à reprendre le travail dans une nouvelle session sans tout réexpliquer. Le détail technique de chaque sujet est dans [PASSATION.md](PASSATION.md) (section indiquée entre parenthèses).

## Le projet en bref

- **Le Patio Pilates Club** : studio de Pilates Reformer, 43 avenue Félix Louat, Senlis. 6 Reformers, cours d'1 h tous niveaux. **Ouverture le 8 février 2027.**
- **Site** : statique (HTML/CSS/JS, sans framework), dossier `SITE INTERNET`, en ligne sur **www.lepatio-pilates.fr** (GitHub Pages, dépôt `oalphonse/le-patio-pilates`, branche `main`). Réservations, achats et clients : **bsport** (studio n° 7023), intégré par widgets.
- **En local** : `python3 serveur.py` puis http://localhost:8765 (le studio relance le serveur lui-même).
- **Back-office bsport** : https://backoffice.bsport.io (le studio se connecte lui-même ; ne jamais saisir de mot de passe).
- **Canva** : connecteur « canva » (ajouté en ligne de commande, portée utilisateur). Kit de marque « Le Patio ». Logos de référence : design « logo LE PATIO » (DAGpSDWmUbs).

## Règles de travail convenues

- **Toujours répondre en français.**
- **Git** : commit de sauvegarde avant une grosse modification ; commit + pull + push régulièrement (environ toutes les 3 modifications), messages en français. Conflits : on les résout. Ne pas committer `outils/~$…docx` (fichier temporaire de Word).
- **Rien d'envoyé aux clients sans feu vert** (e-mails, automatisations, campagnes bsport) ; confirmer avant toute action visible du public.
- **Direction artistique** : jamais d'arche ; Reformers sellerie vert olive + noyer ; arrondis acceptés. Couleurs : olive `#5E530E`, olive foncé `#453D0A`, sable `#EBE6DC`, kaki `#9E9466`, brun `#574325`. Polices : Cormorant Garamond (titres italiques), Inter (texte).
- **Canva** : chaque modification sur une **nouvelle page ou une copie** (ne jamais écraser une page existante) ; utiliser les logos du kit Canva, jamais de logo inventé. L'API Canva ne permet ni de choisir une police ni d'accéder à la bibliothèque d'éléments : le studio s'en charge dans Canva, on reproduit ensuite ses réglages en dupliquant ses pages.
- Vouvoiement sur le site ; textes des cartes cadeaux neutres (choisis par le studio).

## Fait du 1er au 4 décembre 2026

1. **Ouverture décalée au 8 février 2027** : bandeau, pop-up et compte à rebours de l'accueil, planning.
2. **Week-ends (page Planning)** : boutons « Le matin · L'après-midi · L'un ou l'autre » → widget bsport « Acquisition de leads » avec tags (catégories Cours samedi / Cours dimanche), + compteur de clics par moment (`/api/interet`) (§ Planning, § Compteurs).
3. **Pop-up de l'accueil « Me prévenir à l'ouverture »** : widget leads bsport (prénom, nom, e-mail), tag « Ouverture du studio › Me prévenir » ; deux e-mails préparés en brouillon dans bsport (confirmation, annonce du 8 février) **non activés** (§ Popup « Coming soon »).
4. **Mineurs (16-17 ans)** : question d'âge dans le formulaire d'inscription bsport, tag et segment Mineurs, formulaire de dépôt de l'autorisation parentale, e-mail modèle ; règle : accueil une seule fois à titre exceptionnel sans autorisation ; PDF `documents/autorisation-parentale-le-patio.pdf`, FAQ 29 et CGV article 1 (§ Autorisation parentale).
5. **Adresse de contact client unique : contact@lepatio-pilates.fr** sur tout le site ; formulaire Contact envoyé directement à cette adresse par un script Google (§ Adresse de contact).
6. **Cartes cadeaux** (§ Cartes cadeaux) :
   - 7 cartes dans bsport, **publiées le 04/12/2026**, paiement en ligne + en présentiel, valables 365 jours : Une séance 35 € (24891), Offre découverte 35 € (24892), 5 séances 165 € (24894), 10 séances 320 € (24895), 20 séances 600 € (24896), 30 séances 810 € (24897), Montant libre 20–1 500 € (24900). Pas utilisables sur les abonnements (2 cartes abonnement archivées).
   - Visuels finaux faits **dans Canva par le studio** : « Cartes cadeaux Le Patio – éléments détachés » (DAHcwwoKQ9o, 7 pages). Exportés en JPG 2560 × 1440 dans `outils/cartes-cadeaux/images/` et téléversés sur les 7 cartes bsport. Textes dans `outils/cartes-cadeaux/cartes.json`.
   - Page Tarifs : section « Cartes cadeaux » (`#cartes-cadeaux`), après « Bon à savoir », widget bsport habillé en « Vitrine » (6 cartes : l'offre découverte a été retirée de bsport par le studio le 04/12). Lien « Cartes cadeaux » dans le pied de page.
   - Version à imprimer : `outils/cartes-cadeaux/cartes-cadeaux-a-imprimer.pdf` (A5, « Pour / De la part de », « N° … · Valable 1 an »).
   - Pour modifier un visuel : retoucher le fichier Canva → exporter en JPG → remplacer les fichiers de `images/` (même nom) → téléverser dans chaque fiche bsport (bouton « Téléverser un fichier » puis « Enregistrer les modifications »).

## Fait le 04/12/2026 (après-midi)

- Tarifs : cartes cadeaux en « Vitrine » (2 lignes de 3, image seule sur mobile), « Bon à savoir » avant les cartes cadeaux, nouveaux textes ; prix bsport au format « 150 € » ; prix à la séance sous les abonnements.
- **Abonnements à l'année** (1 mois offert, payés en une fois, 1 650 € / 3 080 €) : contrats bsport 62365 / 62366 en vente, choix Au mois / À l'année sur Tarifs, CGV, FAQ. Mensuel : plus de frais de résiliation (engagement 6 mois maintenu, puis mois par mois). Avantages : parking, badge nominatif ; « accès prioritaire » retiré (bsport ne sait pas le faire).
- **E-mails bsport** : 43 e-mails automatiques aux couleurs du Patio (`outils/emails/transactionnels-bsport.md`), logo à la branche d'olivier partout.

## Fait du 7 au 9 décembre 2026

- **CGV article 3 « Offre de bienvenue et codes promotionnels »** (07/12) : −10 % sur le premier forfait ou abonnement jusqu'au 31 mai 2027, cumulable avec le parrainage ; c'est la cible des mentions « Voir conditions » des flyers et affiches.
- **Future salle de Pilates Mat « Bientôt »** (09/12, § Future salle de Pilates Mat) :
  - sur le site, à 4 endroits : section en bas de **Les cours** (`#pilates-mat`), **carte** sous Les cours sur l'accueil, **ligne + bouton clair** dans la présentation du studio (accueil), **question 31 de la FAQ** ;
  - bouton **« Ça m'intéresse »** → formulaire bsport (prénom, nom, e-mail), tag **Salle Mat › Ça m'intéresse (147342)** ; clic compté en local (`/api/interet-mat`) ;
  - bsport : segment **« Salle Mat : à prévenir » (108973)**, e-mails **« Salle Mat · 1 · Confirmation d'inscription » (238101)** et **« Salle Mat · 2 · Annonce de l'ouverture » (238102)**, **non activés** ; photo de l'e-mail 2 : des **tapis** (pas de Reformer), image d'origine du plan « pilates mat » du réel v11, sans logo (copie Canva « Salle Mat – image e-mail (sans logo) », DAHdXKnGCVM), recadrée en 4:3 : `photos-le-patio/salle-pilates-mat-senlis.jpg` (10/12) ;
  - la salle accueillera peut-être aussi **stretching, Pilates barre, Pilates sculpt** (renforcement musculaire) : pas encore écrit sur le site, textes restés génériques (« Pilates Mat et nouveaux formats ») ; une version de textes qui les cite a été proposée, sans réponse ;
  - « pour compléter le Reformer » retiré partout.
- **« Reformer » précisé** sur ce qui se réserve et s'achète : Tarifs (intro, offre de bienvenue, formules, cartes cadeaux), Planning (titre, consigne), accueil (offre de bienvenue, encarts Planning et Tarifs). Les **noms des offres affichés par bsport** (« Séance d'essai », forfaits, abonnements) ne mentionnent pas encore le Reformer : à renommer dans bsport si le studio le veut (proposé, sans réponse).
- Dossier `instagram/` (réels, consignes Gemini) présent sur le poste, **non suivi par git** (travail d'une autre session) : ne pas le committer sans demander.

## Points ouverts (à décider ou à faire)

- **Achat test d'un abonnement annuel** (compte client) : facture 1 650 €, 60 séances, blocage à 5 réservations par mois (mois calendaire ou 30 jours ?).
- **Préavis** pour arrêter l'abonnement mensuel après 6 mois : à décider (CGV « à préciser ») ; vérifier que bsport reconduit bien mois par mois et non par bloc de 6 mois.
- **Réservation test** avec un compte client pour voir les nouveaux e-mails dans une vraie boîte mail.
- **Segment « Prévenir à l'ouverture » vide** dans bsport : faire une inscription test sur le pop-up de l'accueil.
- **Support bsport** : réservation anticipée / priorité de liste d'attente pour les abonnés (pour remettre l'avantage).
- **Salle Mat** : activer dans le segment 108973 l'automatisation (e-mail 238101 à l'entrée) et, le jour venu, la campagne (e-mail 238102) — feu vert du studio ; vérifier l'aperçu des deux e-mails dans bsport (contenu vérifié, rendu non vu) ; faire une inscription test sur le site ; préciser les cours (stretching, barre, sculpt) et la date quand ils seront décidés.
- **Samedi / dimanche** : pas de segment ni d'e-mail pour ces tags (proposé de faire comme pour la salle Mat).
- **FAQ question 30** « Proposez-vous des cours particuliers ? » : réponse encore « [à compléter] ».
- **E-mails d'ouverture** (pop-up) : activer dans bsport l'automatisation (e-mail 1 à l'entrée dans le segment) et programmer la campagne du 8 février — en attente du feu vert du studio (« Pas maintenant » le 02/12).
- **Cartes cadeaux** : préciser dans les CGV le remboursement / l'échange d'une carte cadeau ; éventuellement renseigner un « Compte de revenus » sur les 7 fiches bsport (champ vide, recommandé pour les rapports).
- **Séance du 1er décembre** restée dans bsport : laissée aux développeurs de l'application (ne pas y toucher).
- Proposé, sans réponse : remplacer les autres logos du site (500 px, un peu flous) par la version HD `logo/logo-le-patio-hd.png`.
- À vérifier avec bsport : le widget leads ajoute-t-il aussi le tag « Newsletter » ; e-mail du studio dans Paramètres › Général.
- Liste plus ancienne (novembre) : § « Où on en est (14/11) », § « Demandes notées » (abonnements à l'année, places restantes sur le planning, photo de fond de Tarifs, propositions mobiles) et § « Autres points ouverts » de PASSATION.md.
- **Référencement ouvert le 29/12/2026** : `noindex` retiré ; restent la Search Console et la fiche Google Business (§ Référencement).

## Fichiers utiles

- `PASSATION.md` : documentation complète, sujet par sujet.
- `outils/liste-des-textes.md`, `outils/liste-des-textes-2-decembre.docx` ; modèles d'e-mails dans `outils/emails/` : tous les textes du site, numérotés.
- `outils/cartes-cadeaux/` : images, textes, PDF imprimable, éléments séparés (`elements/`), ancien générateur `carte.html`.
- `commun/` : scripts et styles partagés (widgets bsport, en-tête, squelettes de chargement).
