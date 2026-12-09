// Les traitements sur la carte.
// Règle : ce fichier ne touche PAS au DOM (pas de document.…).
// Ses fonctions reçoivent des données et renvoient des données, sans modifier ce qu'elles reçoivent.

// Formate un prix : 3500 → "3 500 FCFA". (Fournie.)
export function formaterPrix(prix) {
  return `${prix.toLocaleString("fr-FR")} FCFA`;
}

// ---------------------------------------------------------------------------
// US-06 : listerCategories(plats)
//   Renvoie le tableau des catégories, sans doublon : ["plat", "entree", "boisson", "dessert"].
//   Utilisez un Set.
//
// export function listerCategories(plats) { … }

// US-06 : filtrerParCategorie(plats, categorie)
//   Renvoie tous les plats si categorie vaut "toutes", sinon seulement ceux de cette catégorie.
//   Utilisez filter.
//
// export function filtrerParCategorie(plats, categorie) { … }

// ---------------------------------------------------------------------------
// US-07 : trierPlats(plats, critere)
//   critere vaut "prix-croissant", "prix-decroissant", "nom" ou "" (pas de tri).
//   Renvoie un NOUVEAU tableau : copiez avant de trier ([...plats] ou toSorted).
//   Pour les noms : a.nom.localeCompare(b.nom).
//
// export function trierPlats(plats, critere) { … }
// Les catégories sans doublon : un Set ne garde chaque valeur qu'une fois.

export function listerCategories(plats) {
  const categories = new Set();
  for (const plat of plats) {
    categories.add(plat.categorie);
  }
  return [...categories];
}

export function filtrerParCategorie(plats, categorie) {
  if (categorie === "toutes") {
    return plats;
  }
  return plats.filter((plat) => plat.categorie === categorie);
}

export function trierPlats(plats, critere) {
  const copie = [...plats];
  if (critere === "prix-croissant") {
    return copie.sort((a, b) => a.prix - b.prix);
  }
  if (critere === "prix-decroissant") {
    return copie.sort((a, b) => b.prix - a.prix);
  }
  if (critere === "nom") {
    return copie.sort((a, b) => a.nom.localeCompare(b.nom));
  }
  return copie;
}

export function rechercherPlats(plats, texte) {
  const terme = texte.trim().toLowerCase();
  if (terme === "") {
    return plats;
  }
  return plats.filter((plat) => plat.nom.toLowerCase().includes(terme));
}
