// La sauvegarde du panier dans le navigateur (localStorage).

const CLE = "chez-john-doe:panier";

// localStorage ne stocke que du texte : d'où JSON.stringify.
export function sauvegarderPanier(lignes) {
  localStorage.setItem(CLE, JSON.stringify(lignes));
}

// Si rien n'est enregistré ou si le texte est illisible : tableau vide.
export function chargerPanier() {
  try {
    const texte = localStorage.getItem(CLE) ?? "[]";
    const lignes = JSON.parse(texte);
    return Array.isArray(lignes) ? lignes : [];
  } catch {
    return [];
  }
}