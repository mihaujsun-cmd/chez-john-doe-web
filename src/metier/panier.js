// Le panier du client.
// Règle : ce fichier ne touche PAS au DOM.

export function creerPanier(lignesInitiales = []) {
  const contenu = new Map();

  for (const ligne of lignesInitiales) {
    contenu.set(ligne.id, ligne);
  }

  return {
    ajouter(plat) {
      const ligne = contenu.get(plat.id);
      if (ligne) {
        contenu.set(plat.id, { ...ligne, quantite: ligne.quantite + 1 });
      } else {
        contenu.set(plat.id, {
          id: plat.id,
          nom: plat.nom,
          prix: plat.prix,
          quantite: 1,
        });
      }
    },

    lignes() {
      return [...contenu.values()];
    },

    // ecart vaut +1 ou -1. À 0, la ligne disparaît.
    changerQuantite(id, ecart) {
      const ligne = contenu.get(id);
      if (!ligne) {
        return;
      }
      const nouvelleQuantite = ligne.quantite + ecart;
      if (nouvelleQuantite <= 0) {
        contenu.delete(id);
      } else {
        contenu.set(id, { ...ligne, quantite: nouvelleQuantite });
      }
    },

    retirer(id) {
      contenu.delete(id);
    },

    total() {
      return [...contenu.values()].reduce(
        (somme, ligne) => somme + ligne.prix * ligne.quantite,
        0,
      );
    },

    nombreArticles() {
      return [...contenu.values()].reduce(
        (somme, ligne) => somme + ligne.quantite,
        0,
      );
    },
  };
}