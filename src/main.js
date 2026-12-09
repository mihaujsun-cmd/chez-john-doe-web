import "./style.css";
import { API, obtenirJSON } from "./api/client.js";
import * as uiCarte from "./ui/carte.js";
import * as uiPanier from "./ui/panier.js";
import { listerCategories, filtrerParCategorie, trierPlats } from "./metier/carte.js";
import { creerPanier } from "./metier/panier.js";

let plats = [];
const stocks = new Map();
let platsRecherche = null;
const panier = creerPanier();

function rafraichirCarte() {
  const categorie = uiCarte.selectCategorie.value;
  const critere = uiCarte.selectTri.value;

  const base = platsRecherche ?? plats;
  const filtres = filtrerParCategorie(base, categorie);
  const tries = trierPlats(filtres, critere);

  uiCarte.afficherPlats(tries, stocks);
}

function rafraichirPanier() {
  uiPanier.afficherPanier(
    panier.lignes(),
    panier.total(),
    panier.nombreArticles(),
  );
}

uiCarte.selectCategorie.addEventListener("change", rafraichirCarte);
uiCarte.selectTri.addEventListener("change", rafraichirCarte);

async function chargerStocks() {
  const resultats = await Promise.allSettled(
    plats.map((plat) => obtenirJSON(`${API}/stock/${plat.id}`)),
  );

  for (const resultat of resultats) {
    if (resultat.status === "fulfilled") {
      const { platId, quantite } = resultat.value;
      stocks.set(platId, quantite);
    }
  }

  rafraichirCarte();
}

async function chargerCarte() {
  uiCarte.afficherChargement();
  uiCarte.champRecherche.disabled = true;

  try {
    plats = await obtenirJSON(`${API}/plats`);
    uiCarte.effacerEtat();

    if (uiCarte.selectCategorie.options.length === 1) {
      uiCarte.remplirCategories(listerCategories(plats));
    }
    rafraichirCarte();
    chargerStocks();
  } catch {
    uiCarte.afficherErreur("Impossible de charger la carte.", chargerCarte);
  } finally {
    uiCarte.champRecherche.disabled = false;
  }
}

let controleur = null;

uiCarte.champRecherche.addEventListener("input", async () => {
  const texte = uiCarte.champRecherche.value.trim();

  if (controleur) {
    controleur.abort();
  }

  if (texte.length < 2) {
    platsRecherche = null;
    rafraichirCarte();
    return;
  }

  controleur = new AbortController();

  try {
    const url = `${API}/recherche?q=${encodeURIComponent(texte)}`;
    const { resultats } = await obtenirJSON(url, { signal: controleur.signal });

    const ids = new Set(resultats.map((resultat) => resultat.id));
    platsRecherche = plats.filter((plat) => ids.has(plat.id));
    uiCarte.effacerEtat();
    rafraichirCarte();
  } catch (erreur) {
    if (erreur.name !== "AbortError") {
      uiCarte.afficherErreur("La recherche a échoué.");
    }
  }
});

// Un seul écouteur sur toute la liste (délégation d'événements)
uiCarte.liste.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest("button[data-id]");
  if (!bouton) {
    return;
  }

  const plat = plats.find((p) => p.id === bouton.dataset.id);
  panier.ajouter(plat);
  rafraichirPanier();
});

// Les boutons + / − / ✕ du panier (délégation avec data-action)
uiPanier.listeLignes.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest("button[data-action]");
  if (!bouton) {
    return;
  }

  const { action, id } = bouton.dataset;

  if (action === "plus") {
    panier.changerQuantite(id, 1);
  } else if (action === "moins") {
    panier.changerQuantite(id, -1);
  } else if (action === "supprimer") {
    panier.retirer(id);
  }

  rafraichirPanier();
});

chargerCarte();
rafraichirPanier();