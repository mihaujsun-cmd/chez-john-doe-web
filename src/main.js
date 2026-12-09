import "./style.css";
import { API, obtenirJSON } from "./api/client.js";
import * as uiCarte from "./ui/carte.js";
import { listerCategories, filtrerParCategorie, trierPlats } from "./metier/carte.js";

let plats = [];
const stocks = new Map(); // id → quantité
let platsRecherche = null; // les plats trouvés (null = pas de recherche)

function rafraichirCarte() {
  const categorie = uiCarte.selectCategorie.value;
  const critere = uiCarte.selectTri.value;

  const base = platsRecherche ?? plats;
  const filtres = filtrerParCategorie(base, categorie);
  const tries = trierPlats(filtres, critere);

  uiCarte.afficherPlats(tries, stocks);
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

  // à chaque frappe, on annule la requête précédente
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
    // une requête annulée n'est pas une vraie erreur : on ne dit rien
    if (erreur.name !== "AbortError") {
      uiCarte.afficherErreur("La recherche a échoué.");
    }
  }
});

chargerCarte();