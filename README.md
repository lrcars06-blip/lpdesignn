# LP Design — site

Site statique, sans étape de compilation, sans dépendance externe (polices hébergées sur le site).

```
index.html                 la page
assets/css/site.css        styles
assets/js/config.js        TOUT ce qui se personnalise (coordonnées, avis, réalisations, mentions légales)
assets/js/site.js          comportements (animations, démo espace client, formulaire)
assets/img/                images (og-image.jpg = aperçu des liens partagés, realisations/*.webp)
assets/fonts/              Instrument Serif (titres), Inter (texte), DM Mono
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
| `chatbot` | bulle de l'assistant IA (`false` = masquée) |

Les avis d'exemple (`placeholderTestimonials`) ne s'affichent qu'en local, sur les aperçus Vercel de branche
(adresse contenant `-git-`) ou avec `?apercu` dans l'adresse. Jamais en production.

## Nom de domaine

Quand le domaine est choisi, remplacer `https://lpdesignn.vercel.app` dans `index.html`
(balises `canonical`, `og:url`, `og:image` et bloc JSON-LD).

## Mise en ligne

Importer le dépôt sur Vercel (preset « Other », aucun build).

## Assistant IA (chat)

- Code : `api/chat.js` (fonction Vercel), interface dans `index.html` + `assets/js/site.js`.
- Ce qu'il sait : **uniquement** `api/knowledge.md`. Les lignes `[À COMPLÉTER]` sont ignorées : il renvoie alors vers le formulaire.
- À configurer sur Vercel : Settings → Environment Variables → `ANTHROPIC_API_KEY` (clé créée sur platform.claude.com).
  Sans clé, la bulle affiche un message de secours qui renvoie vers la FAQ et le formulaire.
- Modèle : `claude-opus-5-5`, effort `low`, prompt mis en cache 1 h. Limite : 20 questions / 10 min par visiteur.
