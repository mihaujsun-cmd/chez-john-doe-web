// Le panier du client.
// Règle : ce fichier ne touche PAS au DOM.

// Une closure : "contenu" est privé, seules les méthodes renvoyées y ont accès.
// C'est une Map : id du plat → { id, nom, prix, quantite }.
export function creerPanier(lignesInitiales = []) {
  const contenu = new Map();

  for (const ligne of lignesInitiales) {
    contenu.set(ligne.id, ligne);
  }

  return {
    ajouter(plat) {
      const ligne = contenu.get(plat.id);
      if (ligne) {
        // Immutabilité : on REMPLACE la ligne par une copie, on ne la modifie pas.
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
  };
}