// L'affichage du panier et de la commande.
import { formaterPrix } from "../metier/carte.js";

export const listeLignes = document.querySelector("#lignes-panier");
export const zoneTotal = document.querySelector("#total-panier");
export const compteur = document.querySelector("#compteur-panier");
export const formulaire = document.querySelector("#form-commande");
export const boutonCommander = document.querySelector("#bouton-commander");
export const zoneMessage = document.querySelector("#message-commande");

function creerBouton(texte, action, id) {
  const bouton = document.createElement("button");
  bouton.className = "bouton-secondaire";
  bouton.textContent = texte;
  bouton.dataset.action = action;
  bouton.dataset.id = id;
  return bouton;
}

export function afficherPanier(lignes, total, nombreArticles) {
  listeLignes.innerHTML = "";

  for (const { id, nom, quantite } of lignes) {
    const li = document.createElement("li");
    li.className = "ligne";

    const spanNom = document.createElement("span");
    spanNom.className = "ligne__nom";
    spanNom.textContent = nom;

    const spanQuantite = document.createElement("span");
    spanQuantite.className = "ligne__quantite";
    spanQuantite.textContent = quantite;

    li.append(
      spanNom,
      creerBouton("−", "moins", id),
      spanQuantite,
      creerBouton("+", "plus", id),
      creerBouton("✕", "supprimer", id),
    );
    listeLignes.append(li);
  }

  zoneTotal.textContent = formaterPrix(total);
  compteur.textContent = nombreArticles;
}

// type vaut "succes" ou "erreur"
export function afficherMessage(texte, type) {
  zoneMessage.className = `message message--${type}`;
  zoneMessage.textContent = texte;
}