export const STATUS = {
  recue: { label: "Reçue", tone: "blue" },
  en_cours: { label: "En cours", tone: "violet" },
  a_valider: { label: "À valider", tone: "sun" },
  en_ligne: { label: "En ligne", tone: "green" },
  refusee: { label: "Refusée", tone: "red" },
};
export const STATUS_ORDER = ["recue", "en_cours", "a_valider", "en_ligne"];

export const KINDS = {
  modification: "Modifier mon site",
  contenu: "Photos pour les réseaux",
  bug: "Un problème sur le site",
  autre: "Autre demande",
};

export const WANTS = { post: "Un post", video: "Une vidéo", site: "Mise à jour du site", libre: "À toi de voir" };

export const PLANS = {
  aucun: { label: "Sans abonnement", quota: 0 },
  concierge: { label: "Le Concierge", quota: 3 },
  gerant: { label: "Le Gérant", quota: null }, // null = sans limite
};
export const RESEAUX = { aucun: "—", essentiel: "Réseaux Essentiel", actif: "Réseaux Actif" };

export const fmtDate = d => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
export const fmtDateTime = d => new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
