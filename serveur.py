#!/usr/bin/env python3
"""Serveur local du site Le Patio.

- Sert les pages du site (comme un hébergement classique).
- /api/interet-samedi, /api/interet-dimanche et /api/interet-mat (salle Mat, choix « interesse ») : comptent les personnes intéressées
  par des cours ce jour-là, et à quel moment (un fichier par jour dans donnees/).
    POST {"moment": "matin" | "apres-midi" | "les-deux"}
         -> enregistre le clic (1 personne par adresse IP et par jour : si elle reclique,
            son choix est remplacé, pas ajouté), renvoie {"ok", "deja", "total", "moments"}
    GET  -> renvoie {"total", "moments": {"matin": n, "apres-midi": n, "les-deux": n}}
- /api/interet : petite page lisible avec les totaux du samedi et du dimanche.
Les adresses IP ne sont jamais stockées en clair : seule une empreinte salée
(SHA-256) est gardée, suffisante pour ne compter chaque personne qu'une fois.

Lancement :
  sur le poste :            python3 serveur.py                (http://localhost:8765)
  sur le serveur de dev :   python3 serveur.py --port 8790    (port réservé au Patio)
  Options : --port N (ou variable PORT), --hote ADRESSE (ou variable HOTE).
  Par défaut le serveur n'écoute qu'en local (127.0.0.1) : sur le VPS on y accède
  par un tunnel SSH, sans ouvrir de port sur internet. --hote 0.0.0.0 l'ouvre à tous.
"""
import argparse
import hashlib
import json
import os
import secrets
import threading
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial

RACINE = os.path.dirname(os.path.abspath(__file__))
DONNEES = os.path.join(RACINE, "donnees")
JOURS_INTERET = ("samedi", "dimanche", "mat")   # « mat » : future salle de Pilates Mat (bouton « Ça m'intéresse »)
MOMENTS = ("matin", "apres-midi", "les-deux")
MOMENTS_PAR = {"mat": ("interesse",)}   # choix possibles par compteur (par défaut : MOMENTS)
LIBELLES = {"interesse": "Ça m'intéresse", "matin": "Le matin", "apres-midi": "L'après-midi", "les-deux": "L'un ou l'autre",
            "inconnu": "Sans précision (clics d'avant le 02/12/2026)"}
FICHIER_SEL = os.path.join(DONNEES, "sel.txt")
PORT = int(os.environ.get("PORT", "8765"))
HOTE = os.environ.get("HOTE", "127.0.0.1")
VERROU = threading.Lock()


def sel():
    os.makedirs(DONNEES, exist_ok=True)
    if not os.path.exists(FICHIER_SEL):
        with open(FICHIER_SEL, "w") as f:
            f.write(secrets.token_hex(32))
    with open(FICHIER_SEL) as f:
        return f.read().strip()


def fichier_votes(jour):
    return os.path.join(DONNEES, f"interet-{jour}.json")


def jour_api(chemin):
    """« /api/interet-samedi » -> « samedi » ; None si ce n'est pas une adresse de compteur."""
    for jour in JOURS_INTERET:
        if chemin.rstrip("/") == f"/api/interet-{jour}":
            return jour
    return None


def lire_votes(jour):
    try:
        with open(fichier_votes(jour), encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return {"votes": {}}


def moment_du_vote(vote):
    # Avant le 02/12/2026, un vote n'était qu'une date (sans moment).
    return vote.get("moment", "inconnu") if isinstance(vote, dict) else "inconnu"


def compter(jour):
    votes = lire_votes(jour)["votes"]
    moments = {m: 0 for m in MOMENTS_PAR.get(jour, MOMENTS)}
    for v in votes.values():
        m = moment_du_vote(v)
        moments[m] = moments.get(m, 0) + 1
    return {"total": len(votes), "moments": moments}


def page_totaux():
    lignes = []
    for jour in JOURS_INTERET:
        c = compter(jour)
        detail = "".join(f"<tr><td>{LIBELLES.get(m, m)}</td><td>{n}</td></tr>" for m, n in c["moments"].items())
        titre = "Salle Mat" if jour == "mat" else jour.capitalize()
        lignes.append(f"<h2>{titre} : {c['total']} personne(s)</h2><table>{detail}</table>")
    return ("<!doctype html><meta charset='utf-8'><meta name='robots' content='noindex'>"
            "<title>Intérêt week-end · Le Patio</title>"
            "<style>body{font:16px system-ui,sans-serif;max-width:560px;margin:40px auto;padding:0 20px;color:#222}"
            "h1{font-weight:500}td{padding:6px 16px 6px 0}small{color:#777}</style>"
            "<h1>Week-end et salle Mat : personnes intéressées</h1>" + "".join(lignes) +
            "<p><small>Clics sur « Le matin », « L'après-midi », « L'un ou l'autre » de la page Planning, "
            "une personne par jour (adresse IP). Les noms et e-mails de ceux qui ont rempli le formulaire "
            "sont dans bsport (Clientèle › Tags).</small></p>")


def ecrire_votes(jour, data):
    tmp = fichier_votes(jour) + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    os.replace(tmp, fichier_votes(jour))


class Gestionnaire(SimpleHTTPRequestHandler):
    PRIVE = ("/donnees", "/serveur.py", "/.git", "/.claude")

    def ip_client(self):
        # Derrière un hébergeur ou un proxy, la vraie IP est dans X-Forwarded-For.
        fwd = self.headers.get("X-Forwarded-For", "")
        return fwd.split(",")[0].strip() if fwd else self.client_address[0]

    def repondre_json(self, code, obj):
        corps = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(corps)))
        self.end_headers()
        self.wfile.write(corps)

    def chemin(self):
        return self.path.split("?", 1)[0].split("#", 1)[0]

    def do_GET(self):
        p = self.chemin()
        jour = jour_api(p)
        if jour:
            with VERROU:
                return self.repondre_json(200, compter(jour))
        if p.rstrip("/") == "/api/interet":
            with VERROU:
                corps = page_totaux().encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(corps)))
            self.end_headers()
            self.wfile.write(corps)
            return
        if p.startswith(self.PRIVE):
            return self.send_error(404)
        return super().do_GET()

    def do_HEAD(self):
        if self.chemin().startswith(self.PRIVE):
            return self.send_error(404)
        return super().do_HEAD()

    def do_POST(self):
        jour = jour_api(self.chemin())
        if not jour:
            return self.send_error(404)
        try:
            longueur = min(int(self.headers.get("Content-Length") or 0), 1000)
            corps = json.loads(self.rfile.read(longueur) or b"{}")
        except (ValueError, json.JSONDecodeError):
            corps = {}
        moment = corps.get("moment") if isinstance(corps, dict) else None
        if moment not in MOMENTS_PAR.get(jour, MOMENTS):
            return self.repondre_json(400, {"ok": False, "erreur": "moment inconnu"})
        empreinte = hashlib.sha256((SEL + self.ip_client()).encode("utf-8")).hexdigest()
        with VERROU:
            data = lire_votes(jour)
            deja = empreinte in data["votes"]
            # Une personne = un vote par jour ; si elle change d'avis, on garde son dernier choix.
            data["votes"][empreinte] = {"moment": moment,
                                        "date": datetime.now(timezone.utc).isoformat(timespec="seconds")}
            ecrire_votes(jour, data)
            totaux = compter(jour)
        self.repondre_json(200, dict(totaux, ok=True, deja=deja))

    def end_headers(self):
        # En local, toujours revalider les fichiers : une modification se voit dès le rechargement.
        if not any(h.lower().startswith(b"cache-control") for h in getattr(self, "_headers_buffer", [])):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass  # pas d'IP dans les journaux


if __name__ == "__main__":
    arguments = argparse.ArgumentParser(description="Serveur du site Le Patio")
    arguments.add_argument("--port", type=int, default=PORT, help="port d'écoute (8765 sur le poste, 8790 sur le serveur de dev)")
    arguments.add_argument("--hote", default=HOTE, help="adresse d'écoute (127.0.0.1 par défaut ; 0.0.0.0 = ouvert à tous)")
    options = arguments.parse_args()
    SEL = sel()
    serveur = ThreadingHTTPServer((options.hote, options.port), partial(Gestionnaire, directory=RACINE))
    print(f"Le Patio : http://localhost:{options.port}  (écoute sur {options.hote}, Ctrl+C pour arrêter)")
    serveur.serve_forever()
