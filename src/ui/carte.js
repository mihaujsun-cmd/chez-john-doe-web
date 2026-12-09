// L'affichage de la carte : ce fichier construit le HTML des plats.
import { formaterPrix } from "../metier/carte.js";

export const liste = document.querySelector("#liste-plats");
export const zoneEtat = document.querySelector("#etat-carte");
export const champRecherche = document.querySelector("#recherche");
export const selectCategorie = document.querySelector("#filtre-categorie");
export const selectTri = document.querySelector("#tri");

// Petite aide : crée un élément HTML avec une classe et un texte.
function creerElement(balise, classe, texte) {
  const element = document.createElement(balise);
  element.className = classe;
  element.textContent = texte;
  return element;
}

export function afficherPlats(plats, stocks = new Map()) {
  liste.innerHTML = "";

  if (plats.length === 0) {
    const vide = document.createElement("li");
    vide.textContent = "Aucun plat trouvé";
    liste.append(vide);
    return;
  }

  for (const plat of plats) {
    const { id, nom, categorie, prix } = plat;

    const quantite = stocks.get(id) ?? null;

    const li = document.createElement("li");
    li.className = "plat";

    const stock = creerElement("span", "plat__stock", "");
    const bouton = document.createElement("button");
    bouton.textContent = "Ajouter";
    bouton.dataset.id = id;

    if (quantite === null) {
      stock.textContent = "Stock inconnu";
    } else if (quantite === 0) {
      stock.textContent = "Épuisé";
      li.classList.add("plat--epuise");
      bouton.disabled = true;
    } else {
      stock.textContent = `${quantite} disponibles`;
    }

    li.append(
      creerElement("h3", "plat__nom", nom),
      creerElement("span", "plat__categorie", categorie),
      creerElement("span", "plat__prix", formaterPrix(prix)),
      stock,
      bouton,
    );
    liste.append(li);
  }
}

export function afficherChargement() {
  zoneEtat.classList.remove("etat--erreur");
  zoneEtat.textContent = "Chargement…";
}

export function afficherErreur(message, reessayer) {
  zoneEtat.classList.add("etat--erreur");
  zoneEtat.textContent = message;

  if (reessayer) {
    const bouton = document.createElement("button");
    bouton.textContent = "Réessayer";
    bouton.addEventListener("click", reessayer);
    zoneEtat.append(" ", bouton);
  }
}

export function effacerEtat() {
  zoneEtat.textContent = "";
  zoneEtat.classList.remove("etat--erreur");
}

export function remplirCategories(categories) {
  for (const categorie of categories) {
    const option = document.createElement("option");
    option.value = categorie;
    option.textContent = categorie;
    selectCategorie.append(option);
  }
}