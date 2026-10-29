# LP Design — site

Dossier plat, sans étape de compilation.

- `index.html` : tout le site (styles, scripts et visuels des réalisations inclus)
- `lp-design-motion.mp4` et `lp-design-motion.webm` : la vidéo (deux formats)

## Avant la mise en ligne : bloc `CONFIG` dans `index.html`

| Réglage | Rôle |
|---|---|
| `formEndpoint` | adresse Formspree : sans elle, le formulaire n'envoie rien |
| `phone`, `phoneDisplay`, `email` | contact direct (vide = masqué) |
| `whatsapp` | numéro sans + ni espaces, ex. `33612345678` (vide = bouton masqué) |
| `legal.owner`, `legal.siret`, `legal.address` | mentions légales (obligatoires) |
| `plausibleDomain` | statistiques sans cookie (vide = aucune) |
| `testimonials` | avis clients, avec leur accord (vide = section masquée) |

## Mise en ligne

1. Déposer ces fichiers à la racine d'un dépôt GitHub.
2. Importer le dépôt sur Vercel (preset « Other », aucun build).
