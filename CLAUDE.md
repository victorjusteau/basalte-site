# Basalte Construction — site

Site vitrine d'une entreprise générale de bâtiment (fictive), style agence d'architecture.

## Stack
Next.js 15 (App Router), React 19, TypeScript strict, CSS global (`app/globals.css`), zod.
Police Instrument Sans auto-hébergée (`@fontsource`). Envoi des messages via l'API Resend.

## Carte du code
- `lib/data.ts` : tout le contenu (projets, index, journal, offres, chiffres). Modifier le contenu ici.
- `lib/estimate.ts` : ratios et calcul de l'estimation (fonction pure).
- `lib/contact.ts` : schéma de validation du formulaire, partagé client/serveur.
- `app/page.tsx` : page d'accueil. `app/projets/[slug]/page.tsx` : fiches projet (pré-générées).
- `app/api/contact/route.ts` : réception du formulaire (validation, piège à robots, limite 5 envois / 10 min / IP, envoi Resend).
- `app/visite/page.tsx` + `components/Tour.tsx` + `lib/tour.ts` : visite 360° (three.js), pièces, points de passage (u/v dans le panorama) et plan. Panoramas Poly Haven (CC0) servis via l'optimiseur d'images de Next (`next.config.mjs` → `remotePatterns`).
- `app/penthouse/page.tsx` + `components/Penthouse.tsx` + `lib/penthouse.ts` : visite du Penthouse Panoramique (photos de la brochure dans `public/img/penthouse/`, plan cliquable, vue de pièce qu'on explore à la souris ou au doigt, points de passage en % de la photo).
- `components/` : composants ; ceux avec `'use client'` gèrent l'interactivité.
- `public/img/` : photos (générées par IA, à remplacer par de vraies photos de chantier).

## Règles
- Secrets uniquement dans `.env.local` ; toute nouvelle variable va dans `.env.example`, sans valeur réelle.
- Toute donnée externe (formulaire, API) est validée par zod et échappée avant d'être affichée ou envoyée.
- Pas de faux fonctionnement : sans clé Resend, l'API répond 503 et le formulaire propose l'envoi par messagerie.
- Respecter `prefers-reduced-motion` pour toute nouvelle animation.

## Vérification (après chaque changement)
```
npm run typecheck
npm run lint
npm run build
```
