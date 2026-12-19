/* ────────────────────────────────────────────────────────────────
   CONFIGURATION DU SITE LP DESIGN
   Tout ce qui se personnalise est ici. Une valeur vide ("") masque l'élément.
   ──────────────────────────────────────────────────────────────── */
window.CONFIG = {
  // Coordonnées (vide = masqué)
  phone: "",          // format international, ex. "+33612345678"
  phoneDisplay: "",   // format affiché, ex. "06 12 34 56 78"
  email: "",          // ex. "contact@lpdesign.fr"
  whatsapp: "",       // ex. "33612345678" (sans + ni espaces)

  // Adresse qui reçoit les demandes du formulaire (Formspree, Make, route API…).
  // Vide = mode démonstration : rien n'est envoyé. À REMPLIR AVANT LA MISE EN LIGNE.
  formEndpoint: "",

  // Lien vers l'espace client, quand il existera (ex. "https://espace.lpdesign.fr").
  // Vide = les boutons « Espace client » mènent à la présentation sur la page, avec la mention « Bientôt disponible ».
  espaceUrl: "",

  // Mentions légales : OBLIGATOIRES avant la mise en ligne. Un champ vide s'affiche « à compléter ».
  legal: {
    owner: "",        // nom et prénom
    status: "Entrepreneur individuel (micro-entreprise)",
    siret: "",
    address: "",
    // Micro-entreprise en franchise de TVA : laisser cette mention. Sinon : "TVA intracommunautaire FR…"
    vat: "TVA non applicable, art. 293 B du CGI",
    host: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis"
  },

  // Section « Qui je suis »
  about: {
    name: "Léo",      // prénom affiché dans le hero, la signature et le pied de page
    photo: "",        // ex. "assets/img/portrait.webp" (format carré conseillé, 800×800)
    bio: ""           // vide = texte par défaut (dans index.html, section « Qui je suis »)
  },

  // Assistant IA (chat). Nécessite la variable ANTHROPIC_API_KEY sur Vercel. false = bulle masquée.
  chatbot: true,

  /* ---------- Visuels (générés avec Higgsfield) ----------
     Pour l'instant servis depuis Higgsfield. À la mise en ligne, placer les fichiers
     dans assets/media/ et remplacer chaque adresse par "assets/media/nom.webp". */
  media: {
    heroVideo:  "https://d8j0ntlcm91z4.cloudfront.net/user_39H7enUhQ6XzlD33aNF0zz25d05/hf_20261219_211501_458ac688-2342-444e-af8d-b832887d4bb4.mp4",
    heroPoster: "https://d8j0ntlcm91z4.cloudfront.net/user_39H7enUhQ6XzlD33aNF0zz25d05/hf_20261219_201620_a12e9c40-9111-4a53-b9f0-40af85b71628.85ec2e67ce93c01ebb9f5c0c12d567002df4427740c248944b4e7764676009c7.png",
    magasin:    "https://d8j0ntlcm91z4.cloudfront.net/user_39H7enUhQ6XzlD33aNF0zz25d05/hf_20261219_201620_e43e6cec-5e11-430b-a4e5-9b1d07e453c1.42476634813f37915b5cf6000d51f18a039149d0e3ce918621fa6916626c543f.png",
    carte:      "https://d8j0ntlcm91z4.cloudfront.net/user_39H7enUhQ6XzlD33aNF0zz25d05/hf_20261219_201621_5780f1a1-4756-4e92-a2ef-a187f1489b75.a826af8dee8fc54cde1699efaddb073acff7cce511d24c293fecf22a463baf13.png",
    quartier:   "https://d8j0ntlcm91z4.cloudfront.net/user_39H7enUhQ6XzlD33aNF0zz25d05/hf_20261219_201622_3440957c-9953-4c16-8143-56f56a0ad23e.046241410e6f3a8ea9f630d7c048fc4c794dc35b788fde0d014001b3d2afee1f.png",
    porte:      "https://d8j0ntlcm91z4.cloudfront.net/user_39H7enUhQ6XzlD33aNF0zz25d05/hf_20261219_201621_7bde97c9-65bc-428f-a6e9-b9d0b4988356.5e8c7443fd3c5c15a26b7620f0adf6c608428ed0c450e9f14296878b18cbaa1c.png",
    atelier:    "https://d8j0ntlcm91z4.cloudfront.net/user_39H7enUhQ6XzlD33aNF0zz25d05/hf_20261219_201621_63440b1a-99d1-49c4-822a-c5f30e519edf.3366b883ecbd09218b33c31ece6defdcc17bbf3195d6724de1e1982147659fc1.png"
  },


  // Statistiques Plausible, sans cookie : domaine du site, ex. "lpdesign.fr". Vide = aucune statistique.
  plausibleDomain: "",

  // ── AVIS CLIENTS ─────────────────────────────────────────────
  // Uniquement de VRAIS avis, avec l'accord écrit du client. Vide = section masquée en production.
  // Format : { quote: "Texte de l'avis", name: "Prénom Nom", role: "Métier · Ville", stars: 5 }
  testimonials: [],

  // Exemples de mise en page. Ils ne s'affichent JAMAIS en production :
  // seulement en local, sur les aperçus Vercel de branche (adresse contenant « -git- ») ou avec ?apercu dans l'adresse.
  // Ils disparaissent aussi dès qu'au moins un vrai avis est renseigné ci-dessus.
  placeholderTestimonials: [
    { quote: "[À remplacer] Avis du client : ce que le site a changé pour son activité, en 2 ou 3 phrases.", name: "[Nom du client]", role: "[Métier · Ville]", stars: 5 },
    { quote: "[À remplacer] Un deuxième avis, idéalement avec un résultat concret : appels, réservations, demandes de devis.", name: "[Nom du client]", role: "[Métier · Ville]", stars: 5 },
    { quote: "[À remplacer] Un troisième avis, par exemple sur la réactivité ou l'espace client.", name: "[Nom du client]", role: "[Métier · Ville]", stars: 5 }
  ],

  // Réalisations : une ligne par site. L'image va dans assets/img/realisations/ (960×600, webp).
  projects: [
    { name: "Oh My Donut", job: "Donuts en click & collect", city: "Reims", url: "https://ohmydonutreims.com", img: "ohmydonut" },
    { name: "Jérémy Quarto", job: "Coach sportif", city: "Menton", url: "https://jeremyquarto.com", img: "jeremyquarto" },
    { name: "La Caravane", job: "Salle de fête", city: "Bétheny", url: "https://lacaravanereims.com", img: "lacaravane" },
    { name: "LivElec", job: "Électricien", city: "Verdun", url: "https://livelec55.com", img: "livelec55" },
    { name: "L'Institut d'Orfeuil", job: "Institut de beauté", city: "Châlons-en-Champagne", url: "https://institutdorfeuil.com", img: "dorfeuil" },
    { name: "Nasty Tips", job: "Nail art & press-on nails", city: "", url: "https://nastyjade.vercel.app/", img: "nastyjade" },
    { name: "Aerobox", job: "Box de stockage", city: "Verdun", url: "https://aeroboxxxx.vercel.app/", img: "aerobox" },
    { name: "Sport Factory", job: "Salle de musculation", city: "Menton", url: "https://sportfactory-woad.vercel.app/", img: "sportfactory" },
    { name: "Mazière & Pansier", job: "Électriciens", city: "Menton", url: "https://maziere-electricite.vercel.app/", img: "maziere" },
    { name: "Angélique Rosier", job: "Sophrologue", city: "Menton", url: "https://angelique-r.vercel.app/", img: "angelique" },
    { name: "CMA", job: "Maçonnerie", city: "Verdun", url: "https://cma-55.vercel.app/", img: "cma55" }
  ]
};
