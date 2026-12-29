/**
 * Formulaire de contact du site → e-mail dans la boîte contact@lepatio-pilates.fr
 * À coller dans un projet script.google.com créé avec le compte contact@lepatio-pilates.fr.
 * Déployer › Application Web › Exécuter en tant que : Moi › Accès : Tout le monde.
 * Rien n'est enregistré ailleurs que dans la boîte mail.
 */
const DESTINATAIRE = 'contact@lepatio-pilates.fr';
const MAX_PAR_HEURE = 40;

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    // Champ piège, invisible pour les visiteurs : seuls les robots le remplissent.
    if (p.site_web) return reponse(true);

    const nom = uneLigne(p.nom, 100);
    const email = uneLigne(p.email, 200);
    const objet = uneLigne(p.objet, 60) || 'Demande';
    const message = String(p.message || '').trim().slice(0, 5000);
    if (!nom || !message || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return reponse(false);

    // Garde-fou contre les envois en masse.
    const cache = CacheService.getScriptCache();
    const cle = 'envois-' + Math.floor(Date.now() / 3600000);
    const deja = Number(cache.get(cle) || 0);
    if (deja >= MAX_PAR_HEURE) return reponse(false);
    cache.put(cle, String(deja + 1), 3600);

    MailApp.sendEmail({
      to: DESTINATAIRE,
      replyTo: email,
      name: 'Client Le Patio',
      subject: '[Formulaire de contact] ' + objet + ' · ' + nom,
      body: message + '\n\n—\n' + nom + '\n' + email
    });
    return reponse(true);
  } catch (erreur) {
    console.error(erreur);
    return reponse(false);
  }
}

function uneLigne(valeur, max) {
  return String(valeur || '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function reponse(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
