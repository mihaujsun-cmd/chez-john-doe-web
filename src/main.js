import "./style.css";
import { API, obtenirJSON } from "./api/client.js";
import * as uiCarte from "./ui/carte.js";
import { listerCategories, filtrerParCategorie, trierPlats } from "./metier/carte.js";

let plats = [];
const stocks = new Map(); // id → quantité

function rafraichirCarte() {
  const categorie = uiCarte.selectCategorie.value;
  const critere = uiCarte.selectTri.value;

  const filtres = filtrerParCategorie(plats, categorie);
  const tries = trierPlats(filtres, critere);

  uiCarte.afficherPlats(tries, stocks);
}

uiCarte.selectCategorie.addEventListener("change", rafraichirCarte);
uiCarte.selectTri.addEventListener("change", rafraichirCarte);

async function chargerStocks() {
  // allSettled attend toutes les requêtes, même celles qui échouent
  const resultats = await Promise.allSettled(
    plats.map((plat) => obtenirJSON(`${API}/stock/${plat.id}`)),
  );

  for (const resultat of resultats) {
    if (resultat.status === "fulfilled") {
      const { platId, quantite } = resultat.value;
      stocks.set(platId, quantite);
    }
    // si la requête a échoué : rien, le plat affichera « Stock inconnu »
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
      uiCarte.remplirCategories(listerCategories(plats)); // une seule fois
    }
    rafraichirCarte();
    chargerStocks(); // sans await : la carte s'affiche tout de suite
  } catch {
    uiCarte.afficherErreur("Impossible de charger la carte.", chargerCarte);
  } finally {
    uiCarte.champRecherche.disabled = false;
  }
}

chargerCarte();