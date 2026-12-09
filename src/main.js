import "./style.css";
import { API, obtenirJSON } from "./api/client.js";
import * as uiCarte from "./ui/carte.js";

let plats = [];

async function chargerCarte() {
  plats = await obtenirJSON(`${API}/plats`);
  uiCarte.afficherPlats(plats);
}

chargerCarte();
