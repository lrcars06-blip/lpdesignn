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
  // Intro filmée (Higgsfield). introPortrait est facultatif : version verticale pour téléphone.
  media: {
    intro: "https://d2ol7oe51mr4n9.cloudfront.net/user_39H7enUhQ6XzlD33aNF0zz25d05/e20fecc2-4214-4a11-ab0a-f8e806e0532c.mp4",
    introPortrait: "https://d2ol7oe51mr4n9.cloudfront.net/user_39H7enUhQ6XzlD33aNF0zz25d05/afd9bdf2-7076-43d8-bb58-a5c91698a57e.mp4"
  },

  projects: [
    { name: "Oh My Donut", job: "Donuts en click & collect", city: "Reims", url: "https://ohmydonutreims.com", img: "ohmydonut" },
    { name: "Jérémy Quarto", job: "Coach sportif", city: "Menton", url: "https://jeremyquarto.com", img: "jeremyquarto" },
    { name: "La Caravane", job: "Salle de fête", city: "Bétheny", url: "https://lacaravanereims.com", img: "lacaravane" },
    { name: "LivElec", job: "Électricien", city: "Verdun", url: "https://livelec55.com", img: "livelec55" },
    { name: "L'Institut d'Orfeuil", job: "Institut de beauté", city: "Châlons-en-Champagne", url: "https://institutdorfeuil.com", img: "dorfeuil" },
    { name: "Nasty Tips", job: "Nail art & press-on nails", city: "", url: "https://nastyjade.vercel.app/", img: "nastyjade" },
    { name: "Aerobox", job: "Box de stockage", city: "Verdun", url: "https://aeroboxxxx.vercel.app/", img: "aerobox" },
    { name: "Sport Factory", job: "Salle de musculation", city: "Menton", url: "https://sportfactory-woad.vercel.app/", img: "sportfactory" },
    { name: "OHM Systèmes", job: "Automatismes, alarme et maison connectée", city: "Foameix-Ornel", url: "https://ohmsystemes.vercel.app/", img: "ohmsystemes" },
    { name: "Marie-Anne Becq", job: "Tapissière", city: "Rampont", url: "https://marieannebis.vercel.app/", img: "marieannebecq" },
    { name: "Angélique Rosier", job: "Sophrologue", city: "Menton", url: "https://angelique-r.vercel.app/", img: "angelique" },
    { name: "CMA", job: "Maçonnerie", city: "Verdun", url: "https://cma-55.vercel.app/", img: "cma55" }
  ]
};
