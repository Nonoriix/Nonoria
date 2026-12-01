# 🏰 Nonoria — Le Grimoire des Quêtes

Application web progressive (PWA) de gestion de tâches quotidiennes dans un univers médiéval-fantastique. Projet de portfolio orienté administration systèmes et réseaux.

![Nonoria](assets/concept-nonoria.png)

## ✨ Fonctionnalités

- Ajouter, modifier, terminer et supprimer des quêtes.
- Catégories : formation, administration système, réseau, personnel et maison.
- Priorités, échéances et recherche.
- Progression quotidienne, expérience (XP) et niveaux.
- Statistiques par catégorie.
- Thème clair / sombre.
- Sauvegarde locale via `localStorage`.
- Installation comme application mobile (PWA) et cache hors ligne.
- Interface responsive, pensée pour smartphone.

## 🧰 Technologies

| Domaine | Technologie |
|---|---|
| Interface | HTML5, CSS3, JavaScript vanilla |
| Application mobile | PWA, Web App Manifest, Service Worker |
| Stockage | LocalStorage |
| Serveur HTTP | Nginx sur Alpine Linux |
| Conteneurisation | Docker |
| Orchestration locale | Docker Compose |
| Gestion de versions | Git / GitHub |

## 🚀 Lancer le projet

### Option 1 — Docker Compose (recommandé)

Prérequis : Docker Engine et le plugin Docker Compose.

```bash
git clone https://github.com/VOTRE-PSEUDO/nonoria.git
cd nonoria
docker compose up -d --build
```

Ouvrir ensuite : <http://localhost:8080>

Vérifier le conteneur et son état :

```bash
docker compose ps
docker compose logs -f nonoria
docker inspect --format='{{.State.Health.Status}}' nonoria
```

Arrêter le service :

```bash
docker compose down
```

### Option 2 — Serveur web local

La PWA et son Service Worker nécessitent un contexte sécurisé : `localhost` ou HTTPS. Ne pas ouvrir directement `index.html` en `file://`.

```bash
python3 -m http.server 8000
```

Pour tester toutes les fonctions PWA, privilégier le déploiement Nginx/Docker.

## 📱 Installer sur un téléphone

1. Déployer l'application sur un serveur accessible en HTTPS (ou tester sur localhost).
2. Ouvrir l'adresse dans Chrome ou un navigateur compatible.
3. Utiliser « Installer l'application » ou « Ajouter à l'écran d'accueil ».
4. Lancer Nonoria depuis l'icône créée.

Sur un réseau local, un téléphone peut accéder au service via l'adresse IP du serveur et le port `8080`, à condition que le pare-feu l'autorise. Pour l'installation PWA, HTTPS est recommandé et généralement nécessaire hors localhost.

## 🗂 Arborescence

```text
nonoria/
├── assets/
│   ├── concept-nonoria.png
│   ├── favicon.svg
│   ├── icon-192.svg
│   └── icon-512.svg
├── index.html
├── styles.css
├── app.js
├── manifest.webmanifest
├── sw.js
├── Dockerfile
├── nginx.conf
├── compose.yaml
├── .dockerignore
├── .gitignore
└── README.md
```

## 🏗 Architecture et flux

```text
[Téléphone / PC - Navigateur]
          |
          | HTTP :8080 / HTTPS en production
          v
     [Nginx - Docker]
          |
          v
 [HTML / CSS / JavaScript]
          |
          +---- [LocalStorage : tâches et préférences]
          |
          +---- [Service Worker : cache hors ligne]
```

Cette version est volontairement **sans backend** : les données sont stockées dans le navigateur de l'appareil. Il n'y a pas de compte utilisateur ni de synchronisation entre appareils. Effacer les données du navigateur peut supprimer les tâches ; pense à conserver une sauvegarde si elles sont importantes.

## 🔐 Points d'administration système et réseau à présenter

- Construction d'une image Docker légère basée sur Nginx Alpine.
- Publication d'un service web sur le port hôte `8080`.
- Contrôle de santé du conteneur (healthcheck).
- Configuration Nginx : en-têtes HTTP, masquage de version, cache statique.
- Vérification du service : `docker compose ps`, `docker logs`, `curl -I http://localhost:8080`.
- Déploiement sur un serveur Linux et ouverture contrôlée du port dans le pare-feu.
- Mise en place d'un reverse proxy et de TLS/HTTPS pour un déploiement public.

Exemples de diagnostic :

```bash
curl -I http://localhost:8080
docker compose logs --tail=100 nonoria
ss -lntp
```

## 🧪 Vérifications manuelles

- [ ] Ajouter une quête et recharger la page : elle doit rester présente.
- [ ] Modifier puis supprimer une quête.
- [ ] Terminer une quête : les XP et la progression évoluent.
- [ ] Tester les filtres et la recherche.
- [ ] Vérifier l'affichage sur mobile.
- [ ] Après une première visite, couper le réseau et recharger l'application.
- [ ] Vérifier l'état du conteneur avec `docker compose ps`.

## 🌱 Améliorations possibles

- API REST (Node.js / Python) et base PostgreSQL.
- Authentification et synchronisation multi-appareils.
- Export/import JSON des tâches.
- Sauvegarde automatisée et supervision.
- Pipeline CI/CD GitHub Actions.
- Déploiement HTTPS derrière un reverse proxy.

## 📄 Licence

Projet personnel de portfolio. Tu peux adapter ce dépôt, ajouter ton identité et documenter tes propres captures d'écran et choix techniques.

---

**Nonoria — Chaque quête accomplie forge une légende.**
