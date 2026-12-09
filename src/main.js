import "./style.css";
import { API, obtenirJSON } from "./api/client.js";
import {
  listerCategories,
  filtrerParCategorie,
  rechercherPlats,
  trierPlats,
} from "./metier/carte.js";
import * as uiCarte from "./ui/carte.js";

let plats = [];

function rafraichirCarte() {
  const categorie = uiCarte.selectCategorie.value;
  const texte = uiCarte.champRecherche.value;
  const critere = uiCarte.selectTri.value;

  const parCategorie = filtrerParCategorie(plats, categorie);
  const parRecherche = rechercherPlats(parCategorie, texte);
  const tries = trierPlats(parRecherche, critere);

  uiCarte.afficherPlats(tries);
}

uiCarte.selectCategorie.addEventListener("change", rafraichirCarte);
uiCarte.champRecherche.addEventListener("input", rafraichirCarte);
uiCarte.selectTri.addEventListener("change", rafraichirCarte);

async function chargerCarte() {
  uiCarte.afficherChargement();
  uiCarte.champRecherche.disabled = true; // pas de recherche tant que la carte n'est pas là
  try {
    plats = await obtenirJSON(`${API}/plats`);
    uiCarte.effacerEtat();
    if (uiCarte.selectCategorie.options.length === 1) {
      uiCarte.remplirCategories(listerCategories(plats)); // une seule fois
    }
    rafraichirCarte();
  } catch {
    uiCarte.afficherErreur("Impossible de charger la carte.", chargerCarte);
  } finally {
    uiCarte.champRecherche.disabled = false; // exécuté dans tous les cas
  }
}

chargerCarte();
