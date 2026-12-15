# LP Design — site

Site statique, sans étape de compilation, sans dépendance externe (polices hébergées sur le site).

```
index.html                 la page
assets/css/site.css        styles
assets/js/config.js        TOUT ce qui se personnalise (coordonnées, avis, réalisations, mentions légales)
assets/js/site.js          comportements (animations, démo espace client, formulaire)
assets/img/                images (og-image.jpg = aperçu des liens partagés, realisations/*.webp)
assets/fonts/              Outfit et DM Mono
lp-design-motion.mp4/.webm la vidéo
```

## Avant la mise en ligne : `assets/js/config.js`

| Réglage | Rôle |
|---|---|
| `formEndpoint` | adresse Formspree (ou autre) : sans elle, le formulaire n'envoie rien |
| `legal.owner`, `legal.siret`, `legal.address` | mentions légales, obligatoires |
| `phone`, `email`, `whatsapp` | contact direct (vide = masqué) |
| `about.name`, `about.photo` | section « Qui je suis » |
| `testimonials` | vrais avis clients, avec leur accord (vide = section masquée) |
| `espaceUrl` | adresse de l'espace client quand il existera |

Les avis d'exemple (`placeholderTestimonials`) ne s'affichent qu'en local, sur les aperçus Vercel de branche
(adresse contenant `-git-`) ou avec `?apercu` dans l'adresse. Jamais en production.

## Nom de domaine

Quand le domaine est choisi, remplacer `https://lpdesignn.vercel.app` dans `index.html`
(balises `canonical`, `og:url`, `og:image` et bloc JSON-LD).

## Mise en ligne

Importer le dépôt sur Vercel (preset « Other », aucun build).
