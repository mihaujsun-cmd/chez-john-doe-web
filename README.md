# 🍲 Chez John Doe — commande en ligne
 
Projet front-end de fin de module — IFRAN · B2 DEV · JavaScript avancé.
Formateur : Jean Louis Vangah 
 
Ce site permet à un client du restaurant **Chez John Doe** de :
 
- consulter la carte (avec le stock de chaque plat) ;
- filtrer par catégorie, trier par prix ou par nom, rechercher un plat ;
- remplir un panier (ajouter, augmenter, diminuer, supprimer) ;
- retrouver son panier même après avoir rechargé la page ;
- envoyer sa commande au serveur et voir les erreurs éventuelles.
 
---
 
## 1. Installer, lancer et construire le projet
 
**Prérequis** : Node.js (version 24 ou plus) et Git.
 
```bash
# 1. Récupérer le projet
git clone https://github.com/mihaujsun-cd/chez-john-doe-web.git
cd chez-john-doe-web
 
# 2. Installer les outils (Vite, ESLint, Prettier, plugin legacy)
npm install
```
 
Il faut ensuite **deux terminaux** ouverts en même temps :
 
| Terminal | Commande                  | Rôle                                                    |
| -------- | ------------------------- | ------------------------------------------------------- |
| 1        | `node serveur/serveur.js` | Lance le serveur d'entraînement (http://localhost:3000) |
| 2        | `npm run dev`             | Lance le site (l'adresse s'affiche dans le terminal)    |
 
### Les autres commandes
 
| Commande          | Ce qu'elle fait                                            |
| ----------------- | ---------------------------------------------------------- |
| `npm run lint`    | Vérifie le code avec ESLint (doit afficher 0 erreur)       |
| `npm run format`  | Met le code en forme avec Prettier                         |
| `npm run build`   | Construit la version de production dans le dossier `dist/` |
| `npm run preview` | Affiche le site construit (garder le serveur lancé)        |
 
### Changer l'adresse de l'API
 
Par défaut, le site appelle `/api` (le proxy de Vite envoie ces appels vers `http://localhost:3000`).
Pour utiliser une autre adresse, créer un fichier `.env` à la racine :
 
```
VITE_API_URL=https://mon-serveur.exemple.com/api
```
 
Dans `src/api/client.js`, le code `import.meta.env.VITE_API_URL ?? "/api"` prend cette variable,
et utilise `"/api"` si elle n'existe pas.
 
---
 
## 2. Organisation du code
 
```
chez-john-doe-web/
├── index.html            la page (structure HTML)
├── vite.config.js        la configuration de Vite (proxy + plugin legacy)
├── eslint.config.js      les règles du linter
├── serveur/serveur.js    le serveur d'entraînement
├── donnees/menu.js       les données du restaurant
└── src/
    ├── main.js           le point d'entrée : il relie tout
    ├── style.css         la feuille de style
    ├── api/client.js     parler au serveur (fetch)
    ├── metier/           les règles du restaurant (aucun accès au DOM)
    │   ├── carte.js      prix, catégories, filtre, tri
    │   ├── panier.js     le panier (closure + Map)
    │   └── stockage.js   la sauvegarde dans localStorage
    └── ui/               l'affichage : construire le HTML
        ├── carte.js      la carte et ses messages
        └── panier.js     le panier et les messages de commande
```
 
Chaque dossier a **une seule responsabilité** : `api/` parle au serveur, `metier/` contient les
règles (sans toucher à la page), `ui/` affiche. `main.js` fait le lien entre les trois.
 
---
 
## 3. Répartition des user stories
 
Le projet a été réalisé **seul** par **Gnabri Boris Jean-Charles** (le groupe n'a pas pu être constitué).
Toutes les user stories ont donc été faites par la même personne, avec un commit par user story.
 
| User story | Titre                                  | Type de code       | Réalisé par |
| ---------- | -------------------------------------- | ------------------ | ----------- |
| US-01      | Créer le projet                        | Outillage          | Boris       |
| US-02      | Linter et formateur                    | Outillage          | Boris       |
| US-03      | Relier le projet au serveur            | Réseau             | Boris       |
| US-04      | Afficher la carte                      | Affichage          | Boris       |
| US-05      | Chargement et erreurs                  | Affichage / réseau | Boris       |
| US-06      | Filtrer par catégorie                  | Métier             | Boris       |
| US-07      | Trier les plats                        | Métier             | Boris       |
| US-08      | Afficher la disponibilité (stocks)     | Réseau / affichage | Boris       |
| US-09      | Rechercher un plat                     | Réseau / affichage | Boris       |
| US-10      | Garder seulement la dernière recherche | Réseau             | Boris       |
| US-11      | Ajouter un plat au panier              | Métier             | Boris       |
| US-12      | Afficher et modifier le panier         | Métier / affichage | Boris       |
| US-13      | Conserver le panier                    | Métier             | Boris       |
| US-14      | Envoyer la commande                    | Réseau             | Boris       |
| US-15      | Afficher les erreurs de la commande    | Réseau / affichage | Boris       |
| US-16      | Version de production                  | Outillage          | Boris       |
| US-17      | Anciens navigateurs                    | Outillage          | Boris       |
 
---
 
## 4. Les notions de JavaScript utilisées
 
| Notion                      | Où dans le projet                                                    |
| --------------------------- | -------------------------------------------------------------------- |
| `filter`, `sort`, `reduce`  | `metier/carte.js` (filtre, tri), `metier/panier.js` (total)          |
| Closure                     | `creerPanier` : la variable `contenu` est privée                     |
| Destructuration             | `const { id, nom, categorie, prix } = plat;`                         |
| `Map` et `Set`              | le panier et les stocks (`Map`), les catégories sans doublon (`Set`) |
| Immutabilité                | `{ ...ligne, quantite: ligne.quantite + 1 }` ; tri sur une copie     |
| `async` / `await`, `fetch`  | `api/client.js`, `main.js`                                           |
| `try` / `catch` / `finally` | chargement de la carte, envoi de la commande                         |
| `Promise.allSettled`        | chargement des stocks de tous les plats en même temps                |
| `AbortController`           | annuler la recherche précédente à chaque frappe                      |
| Délégation d'événements     | un seul écouteur sur la liste des plats et sur le panier             |
| `localStorage` + `JSON`     | `metier/stockage.js`                                                 |
| Opérateur `??`              | stock inconnu, adresse de l'API, lecture du `localStorage`           |
 
---
 
## 5. Qu'est-ce qu'un transpileur ? (US-17)
 
Un **transpileur** (comme **Babel**) est un outil qui traduit du JavaScript récent en JavaScript plus
ancien, que les vieux navigateurs savent lire : le code moderne est converti en une version équivalente,
sans changer ce qu'il fait.
 
Le plugin **`@vitejs/plugin-legacy`**, ajouté dans `vite.config.js`, utilise Babel au moment du
`npm run build`. Il fabrique **en plus** une version « legacy » du site : les fichiers `…-legacy-….js`
du dossier `dist/assets/`. Un navigateur récent utilise la version normale, et seuls les anciens
navigateurs chargent la version legacy.
 
---
 
## 6. Routes du serveur d'entraînement
 
| Route                    | Réponse                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| `GET /api/plats`         | La carte : `[{ id, nom, categorie, prix, disponible, epice }]`                              |
| `GET /api/stock/:id`     | `{ platId, quantite }` (0 si le plat n'est pas disponible)                                  |
| `GET /api/recherche?q=…` | `{ q, resultats: [{ id, nom, prix }] }`                                                     |
| `POST /api/commandes`    | Corps `{ client, lignes: [{ platId, quantite }] }` → 201, ou 400 avec `{ erreur, details }` |
 
Les prix sont en **francs CFA**.
 