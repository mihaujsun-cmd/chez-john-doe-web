import "./style.css";
import { API, obtenirJSON } from "./api/client.js";
import * as uiCarte from "./ui/carte.js";

let plats = [];

async function chargerCarte() {
 uiCarte.afficherChargement();
  uiCarte.champRecherche.disabled = true; // pas de recherche tant que la carte n'est pas là
  try {
    plats = await obtenirJSON(`${API}/plats`);
    uiCarte.effacerEtat();
    uiCarte.afficherPlats(plats);
  } catch {
    uiCarte.afficherErreur("Impossible de charger la carte.", chargerCarte);
  } finally {
    uiCarte.champRecherche.disabled = false; // exécuté dans tous les cas
  };
}

chargerCarte();
