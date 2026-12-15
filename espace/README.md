# Espace client LP Design

Application Next.js + Supabase : les clients se connectent (lien par e-mail, sans mot de passe),
envoient leurs demandes de modification et leurs photos, valident les aperçus et consultent
les statistiques de leur site. L'administrateur voit toutes les demandes et les fait avancer.

## Ce que fait l'application

| Page | Client | Admin |
|---|---|---|
| `/` Accueil | ses sites, quota du mois, demandes en cours, aperçus à valider | idem |
| `/demandes/nouvelle` | modification (page, texte actuel → nouveau), photos pour les réseaux, bug, autre ; fichiers joints | idem |
| `/demandes/[id]` | avancement, aperçu à valider, discussion | + changer le statut, lien d'aperçu, déposer un visuel |
| `/stats` | visiteurs, visites, pages vues, clics Appeler/WhatsApp/devis (Umami) | idem |
| `/admin` | — | toutes les demandes, les plus anciennes d'abord, par statut |
| `/admin/clients` | — | créer un client + son site (invitation e-mail), régler l'abonnement, l'ID Umami, les pages |

Règles appliquées par la base (RLS), testées : un client ne voit et ne modifie que ses sites, demandes,
messages et fichiers ; il ne peut pas changer un statut, sauf valider un aperçu ;
le Concierge est limité à 3 demandes de modification par mois ; les fichiers sont privés (liens signés 1 h).

## Mise en route (une fois, environ 30 minutes)

1. **Supabase** : créer un projet sur supabase.com (région Europe). SQL Editor → coller
   `supabase/migrations/0001_espace_client.sql` → Run.
2. **Authentification** : Authentication → URL Configuration → *Site URL* = l'adresse de l'espace
   (ex. `https://espace.lpdesign.fr`), et ajouter `https://espace.lpdesign.fr/auth/callback` aux *Redirect URLs*.
   Pour des e-mails envoyés depuis votre domaine : Authentication → SMTP (Resend, Brevo…).
3. **Votre compte admin** : Authentication → Users → *Invite user* avec votre e-mail.
   Connectez-vous une fois, puis dans SQL Editor :
   `update public.profiles set role = 'admin' where email = 'votre@email.fr';`
4. **Vercel** : *Add New Project* → même dépôt → **Root Directory : `espace`** → variables de
   `.env.example` (URL et clés Supabase : Project Settings → API). Domaine : `espace.lpdesign.fr`.
5. **Site vitrine** : dans `assets/js/config.js`, `espaceUrl: "https://espace.lpdesign.fr"`.

## Statistiques (Umami)

1. Compte sur umami.is (offre gratuite pour démarrer) ; ajouter chaque site client.
2. Coller le script de suivi Umami dans le `<head>` de chaque site client.
3. Pour compter les clics importants, ajouter sur les boutons : `data-umami-event="appel"`,
   `data-umami-event="whatsapp"`, `data-umami-event="devis"`, `data-umami-event="itineraire"`, `data-umami-event="formulaire"`.
4. Créer une clé API Umami → variables `UMAMI_API_URL` et `UMAMI_API_KEY` sur Vercel.
5. Dans `/admin/clients`, coller l'ID Umami de chaque site.

## Développement

```bash
cp .env.example .env.local   # puis remplir
npm install
npm run dev
```

## Pas encore fait (prochaines étapes)

- Notifications e-mail (nouvelle demande → vous ; aperçu prêt / mise en ligne → client).
- Paiement Stripe : l'abonnement actif ouvre l'accès, un impayé le suspend.
- Version installable sur téléphone (PWA).
