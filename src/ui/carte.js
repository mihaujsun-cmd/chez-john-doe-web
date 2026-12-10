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

// US-04 : afficherPlats(plats, stocks = new Map())
//   Vide la liste, puis crée un <li> pour chaque plat sur le modèle ci-dessus.
//   Utilisez document.createElement, textContent, classList et append.
//   Affiche "Aucun plat trouvé" si la liste est vide.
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

// US-05 : afficherChargement()
//   Affiche "Chargement…" pendant la récupération des données.
//   Retire l'état d'erreur.
export function afficherChargement() {
  zoneEtat.classList.remove("etat--erreur");
  zoneEtat.textContent = "Chargement…";
}

// US-05 : afficherErreur(message, reessayer)
//   Affiche le message dans le cadre d'état.
//   Ajoute un bouton "Réessayer" et lui rattache reessayer si fourni.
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

// US-05 : effacerEtat()
//   Retire le message d'état et toute classe d'erreur.
export function effacerEtat() {
  zoneEtat.textContent = "";
  zoneEtat.classList.remove("etat--erreur");
}

// US-06 : remplirCategories(categories)
//   Ajoute une option <option> dans le select pour chaque catégorie.
export function remplirCategories(categories) {
  for (const categorie of categories) {
    const option = document.createElement("option");
    option.value = categorie;
    option.textContent = categorie;
    selectCategorie.append(option);
  }
}