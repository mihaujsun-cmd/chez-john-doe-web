import "./style.css";
import { API, obtenirJSON, envoyerJSON, ErreurHttp } from "./api/client.js";
import * as uiCarte from "./ui/carte.js";
import * as uiPanier from "./ui/panier.js";
import { listerCategories, filtrerParCategorie, trierPlats } from "./metier/carte.js";
import { creerPanier } from "./metier/panier.js";
import { sauvegarderPanier, chargerPanier } from "./metier/stockage.js";

let plats = [];
const stocks = new Map();
let platsRecherche = null;
const panier = creerPanier(chargerPanier());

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
  sauvegarderPanier(panier.lignes());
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

uiCarte.liste.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest("button[data-id]");
  if (!bouton) {
    return;
  }

  const plat = plats.find((p) => p.id === bouton.dataset.id);
  panier.ajouter(plat);
  rafraichirPanier();
});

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

uiPanier.formulaire.addEventListener("submit", async (evenement) => {
  evenement.preventDefault();

  const client = uiPanier.formulaire.client.value;
  const lignes = panier
    .lignes()
    .map(({ id, quantite }) => ({ platId: id, quantite }));

  uiPanier.boutonCommander.disabled = true;

  try {
    const commande = await envoyerJSON(`${API}/commandes`, { client, lignes });
    uiPanier.afficherMessage(`Commande n° ${commande.id} enregistrée`, "succes");
    panier.vider();
    rafraichirPanier();
    uiPanier.formulaire.reset();
  } catch (erreur) {
    if (erreur instanceof ErreurHttp && erreur.statut === 400) {
      uiPanier.afficherMessage(erreur.message, "erreur", erreur.details);
    } else {
      uiPanier.afficherMessage(
        "Le restaurant ne répond pas, réessayez plus tard.",
        "erreur",
      );
    }
  } finally {
    uiPanier.boutonCommander.disabled = false;
  }
});

chargerCarte();
rafraichirPanier();