// Le panier du client.
// Règle : ce fichier ne touche PAS au DOM.

// US-11 : creerPanier(lignesInitiales = [])
//   Une fabrique à closure : elle fabrique une variable privée,
//   inaccessible depuis l'extérieur.
//
//   Le contenu est une Map : id du plat -> { id, nom, prix, quantité }.
//   lignesInitiales sert à l'US-13 pour reprendre un panier sauvegardé.
//
//   Elle renvoie un objet avec les méthodes décrites ci-dessous.
export function creerPanier(lignesInitiales = []) {
  const contenu = new Map();

  for (const ligne of lignesInitiales) {
    contenu.set(ligne.id, ligne);
  }

  return {
    // US-11 : ajouter(plat)
    //   Ajoute le plat au panier. Si il est déjà présent, augmente sa quantité de 1.
    //   Sinon, ajoute une nouvelle ligne avec quantité 1.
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

    // US-11 : lignes()
    //   Renvoie les lignes du panier.
    lignes() {
      return [...contenu.values()];
    },

    // US-12 : changerQuantite(id, ecart)
    //   Modifie la quantité d'une ligne selon ecart (-1 ou +1).
    //   Supprime la ligne si sa quantité devient nulle ou négative.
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

    // US-12 : retirer(id)
    //   Supprime la ligne correspondant à cet identifiant.
    retirer(id) {
      contenu.delete(id);
    },

    // US-12 : total()
    //   Additionne prix * quantité pour toutes les lignes.
    total() {
      return [...contenu.values()].reduce(
        (somme, ligne) => somme + ligne.prix * ligne.quantite,
        0,
      );
    },

    // US-12 : nombreArticles()
    //   Additionne les quantités de toutes les lignes.
    nombreArticles() {
      return [...contenu.values()].reduce(
        (somme, ligne) => somme + ligne.quantite,
        0,
      );
    },

    // US-14 : vider()
    //   Vide complètement le panier.
    vider() {
      contenu.clear();
    },
  };
}