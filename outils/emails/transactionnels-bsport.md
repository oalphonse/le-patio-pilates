# E-mails transactionnels bsport aux couleurs du Patio

Où : bsport › Paramètres › Messages transactionnels (`/studio/settings/notification-rule/<catégorie>`).
Chaque e-mail peut utiliser un « Modèle d'email » (Marketing › Modèles › Personnalisé). Nos modèles s'appellent
« Le Patio · <catégorie> · <e-mail> » et reprennent la charte des e-mails d'ouverture (en-tête olive + logo,
texte centré, encadré sable « Bon à savoir », signature « L'équipe du Patio », pied olive foncé avec adresse,
téléphone, e-mail, site). Les variables bsport s'écrivent entre accolades : {firstname}, {activity}, {date}…
Logo de tous les e-mails (demandé le 04/12/2026) : « Le Patio Pilates Club » à la branche d'olivier, exporté de Canva
(design « logo LE PATIO » DAGpSDWmUbs, page 2, fond transparent ; le fond de la branche est l'olive #5E530E de l'en-tête),
en ligne sur https://www.lepatio-pilates.fr/logo/logo-le-patio-pilates-club-email.png (633 × 532, affiché à 230 px de large).
Mis aussi dans « Ouverture · 1 » (236393), « Ouverture · 2 » (236394) et « Mineurs · Autorisation parentale » (236471).
Règle du site : ne jamais citer bsport (les textes d'origine renvoient à « l'app bsport »).

Réseaux sociaux (11/12/2026) : seuls 4 modèles en affichent, et TikTok (https://www.tiktok.com/@lepatio.pilates) y a été ajouté
à côté d'Instagram et Facebook, comme dans les maquettes de ce dossier :
- « Ouverture · 1 » (236393) et « Salle Mat · 1 » (238101) : bouton TikTok olive sous le bouton Facebook (copie du bouton Facebook) ;
- « Ouverture · 2 » (236394) et « Salle Mat · 2 » (238102) : lien « · TikTok » après Facebook dans le pied de page.
Les modèles « Le Patio · … » des e-mails automatiques et « Mineurs » n'affichent aucun réseau (vérifié sur une vingtaine d'entre eux, tous bâtis sur la même base).

Méthode (04/12/2026) : l'éditeur des modèles est Unlayer ; on charge la mise en page par script
(`editor.loadDesign`) à partir du modèle « Ouverture · 1 » (n° 236393), puis objet + nom + « Enregistrer les
modifications » (bsport ne voit le changement que si l'objet bouge : taper un espace à la fin de l'objet, il est retiré à l'enregistrement), puis on choisit le modèle dans la notification (le choix s'enregistre aussitôt).

## Fait

| Notification (id) | Modèle | Objet |
|---|---|---|
| Nouvelle réservation, clientèle (21) | Le Patio · Réservation · Nouvelle réservation (236964) | Votre séance est réservée 🌿 |

**Infos pratiques dans le mail de réservation (19/12/2026, demande d'Olivia)** : le modèle 236964 se termine par le bloc
« Infos pratiques » de l'accueil (3 lignes ajoutées entre la signature et le pied : titre + adresse + itinéraire + horaires ;
photos Accès et Parking ; mention IA). Différences avec le site : la carte est une image fixe (une carte interactive est
impossible dans un e-mail), capture de la carte Google du site, `outils/emails/carte-studio-senlis.jpg`, cliquable vers l'itinéraire, pas de « arriver 5 min avant » (déjà dans « Bon à savoir »), et « Accès au studio sécurisé, par code. » au lieu de
« les codes vous sont envoyés à la réservation » : Olivia n'a pas encore les codes (19/12/2026) ; à ajouter dans ce modèle quand elle les aura. Si la section change sur le site
(samedi, parking, photos…), reporter le changement dans ce modèle. Pour revenir en arrière : supprimer ces 3 lignes.

**Écrans de fin bsport (lu dans le code public de bsport le 19/12/2026, pas testé avec un vrai achat)** : aucune redirection
vers une page du site. Réservation : « Bonne séance ! » ; achat : « Paiement confirmé ! ». Dans la fenêtre ouverte sur le site,
« Retour au calendrier » et « Mes cartes de cours » ferment la fenêtre ; « Mes réservations » ouvre les réservations dans la fenêtre.

**Encart « Infos pratiques » sur l'écran de fin (19/12/2026)** : `commun/entete.js` (fin du fichier) écoute le message
`PAYMENT_SUCCESS` de bsport et pose par-dessus la fenêtre un encart vers /#infos-pratiques. Testé en simulant le message ;
à vérifier avec une vraie réservation, un vrai achat et un abonnement (position par rapport aux boutons de bsport).

## Modèles créés le 04/12/2026 (42 + la réservation)

Tous nommés « Le Patio · <catégorie> · <e-mail> » (Marketing › Modèles › Personnalisé). Textes réécrits : vouvoiement,
pas de mention de bsport, renvois vers le planning (lepatio-pilates.fr/planning/), les tarifs ou « Mon espace » du site,
contact@lepatio-pilates.fr et 03 65 65 84 29. Texte d'aperçu (pré-en-tête) = titre de l'e-mail + « · Le Patio Pilates Club ».
**Branchés le 04/12/2026 : 43 e-mails** (les 42 + la réservation), tous vérifiés après rechargement de la page :
Inscription 6/6, Réservations 8/8 (dont 802 groupée, 30/31 invités, 705 absence), Cours 2/2, Cartes cadeaux 2/2,
Listes d'attente 6/6, Abonnements 12/12, Factures 5/5, Parrainage 2/2.
À savoir pour la suite : le choix du modèle dans une notification ne s'enregistre que par un vrai clic, et il faut
attendre quelques secondes (6 s) avant d'ouvrir une autre notification, sinon bsport ne le garde pas.
Pour revenir au texte de bsport : ouvrir la notification et vider le champ « Modèle d'email » (croix).

Non traités (inutiles pour le studio) : rendez-vous, pénalités, cours en direct, e-mails des professeurs, « retrait d'abonnement » (33, aperçu vide chez bsport).

## Inventaire des e-mails clients et de leurs variables (textes bsport d'origine)

Inscription client (`member`)
- 19 Profil client créé par le personnel : {firstname} ; procédure mot de passe (liens reset_password, login)
- 6 Profil créé par le client : {firstname} ; bouton « Je réserve »
- 303 Fusion de deux comptes : {firstname}, {new_email}
- 305 E-mail modifié via le Back-Office : {firstname}, {new_email}
- 301 Réinitialiser le mot de passe : {firstname}, bouton {reset_password_url}
- 302 Validation de l'e-mail : {firstname}, bouton {email_confirmation_url}

Réservations (`booking`)
- 21 Nouvelle réservation : {firstname}, {activity}, {date}, {establishment}, {address}, {establishment_practical_info}, lien calendrier {ics_calendar_link}
- 802 Réservation groupée : {firstname}, {group_name}, {sessions_list_html}
- 3 Cours annulé (clientèle) : {firstname}, {activity}, {coach}, {date}, {establishment} ; bouton « Je réserve »
- 18 Annulation, crédits remboursés : {firstname}, {activity}, {coach}, {date}
- 17 Annulation hors délai, crédit débité : {firstname}, {activity}, {coach}, {date}, {ics_calendar_link}
- 705 Cours manqué (absent) : {firstname}, {activity}, {date}
- 31 Invité (pour l'invité) : {firstname_guest}, {firstname_host}, {lastname_host}, {activity}, {coach}, {date}, {establishment}, {address}, {establishment_practical_info}
- 30 Invité (pour l'hôte) : {firstname_host}, {firstname_guest}, {lastname_guest}, {activity}, {coach}, {date}, {establishment}, {address}
- (29, 101 : rappels de cours en direct, inutiles ; 102 : professeurs)

Cours (`offer`)
- 16 Cours modifié (clientèle) : {firstname}, {activity_old}, {date_old}, {modified_params}
- 602 Cours annulé faute d'inscrits (clientèle) : {firstname}, {activity}, {date}
- (103, 601 : professeurs)

Cartes cadeaux (`giftcard`)
- 304 Carte cadeau numérique : {message_is_for}, {message_is_from}, {giftcard_value}, {giftcard_name}, {giftcard_message}, bouton {activate_giftcard_url}
- 308 Carte cadeau physique : {giftcard_value}, {activation_datetime}, {printable_code}, bouton {pdf_link}

Listes d'attente (`waiting-list`)
- 12 Inscription : {firstname}, {activity}, {coach}, {date}
- 13 Désinscription : {firstname}, {activity}, {coach}, {date}
- 14 Retiré par le studio : {firstname}, {activity}, {coach}, {date}
- 9 Une place est disponible : {firstname}, {activity}, {coach}, {date}, {establishment}, {option_expiration_date}, bouton {option_payment_url}
- 10 Place expirée : {firstname}, {activity}, {date}
- 300 Pas de réponse à temps : {firstname}, {activity}, {coach}, {date}, {establishment}

Abonnements (`subscription`)
- 24 Abonnement acheté : {firstname}, {subscription_name}, {subscription_recurrent_price}, {subscription_date_start}, {subscription_nb_months}, lien {subscription_contract_terms_link}
- 27 Abonnement résilié : {firstname}, {subscription_name}
- 25 Moyen de paiement modifié : {firstname}, {subscription_payment_method}, {subscription_name}
- 200 / 201 Carte bancaire bientôt expirée (1er / 2e avis) : {firstname}, {subscription_name}, {days_until_payment_method_expiration}
- 28 Paiement reçu : {firstname}, {subscription_recurrent_price}, {subscription_name}
- 23 Payé avec le solde du compte : {firstname}, {subscription_name}, {subscription_recurrent_price}
- 26 Abonnement suspendu (gel) : {firstname}, {subscription_name}, {subscription_nb_days_pause}
- 510 Paiement échoué : {firstname}, {subscription_name}, {subscription_recurrent_price}, {error_failed_payment_reason}
- 520 Relance après échec : idem + {next_payment_retry_date}
- 530 Contestation (litige bancaire) : idem 510
- 515 Carte d'abonnement désactivée : idem 510
- 33 Confirmation de retrait d'abonnement : (aperçu vide)

Facturation (`invoice`)
- 20 Téléchargement de facture : {firstname}, {invoice_date}, {invoice_price}, bouton {invoice_download_link}
- 22 Confirmation d'achat : {firstname}, {lastname}, {invoice_price}, {invoice_download_link}, {invoice_sum_up}
- 987 Paiement en plusieurs fois : {firstname}, {instalment_recurrency}, {instalment_payment_number}, {instalment_payment_schedule_table}
- 1200 / 1201 Carte bientôt expirée (paiement échelonné) : {firstname}, {id}, {days_until_payment_method_expiration_planned_payment_event}

Parrainage (`referral`)
- 1101 Filleul : {firstname}, {referring_firstname}, {referring_lastname}, {reduction_purchase_referred}, {deadline_use_referral}, {minimum_purchase_referral}, {referral_link}, {referring_reward}
- 1102 Parrain : {firstname}, {referred_firstname}, {referred_lastname}, {referring_reward}, {referral_link}

Non concernés pour l'instant : rendez-vous (8 + 2), pénalités (4, aucune carte n'en applique).
