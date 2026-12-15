# Site Basalte Construction

## Lancer en local
```bash
npm install
cp .env.example .env.local   # puis remplir les valeurs
npm run dev                   # http://localhost:3000
```

## Activer l'envoi des messages
1. Créer un compte sur https://resend.com et vérifier votre domaine.
2. Renseigner `RESEND_API_KEY`, `CONTACT_FROM` et `CONTACT_TO` dans `.env.local` (et dans les variables d'environnement de l'hébergeur).

Sans ces variables, le formulaire reste utilisable : il propose d'envoyer le message depuis la messagerie du visiteur.

## Déployer
Le plus simple : importer le dossier sur Vercel, définir `NEXT_PUBLIC_SITE_URL` (ex. `https://www.basalte.fr`) et les trois variables Resend. Toute autre plateforme Node fonctionne avec `npm run build && npm start`.

## Modifier le contenu
Tout le texte et les projets sont dans `lib/data.ts`. Les photos sont dans `public/img/`.
