# Avancement

## 2026-12-15 — Phase 3 (Build), mode léger
- Projet Next.js 15 + TypeScript créé à partir de la maquette HTML validée (style agence d'architecture).
- Pages : accueil (diaporama, grille de projets filtrable, index avec aperçu au survol, savoir-faire, agence, journal, estimation, contact) et une page statique par projet avec fiche technique, galerie et élévation SVG.
- SEO : métadonnées par page, Open Graph, URL canoniques, JSON-LD (GeneralContractor, CreativeWork), `sitemap.xml`, `robots.txt`.
- `/api/contact` : validation zod, champ piège, limite de 5 envois / 10 min / IP, envoi via Resend ; 503 explicite si non configuré (le formulaire propose alors l'envoi par messagerie).
- En-têtes de sécurité (nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy), `X-Powered-By` retiré.
- Vérifié : typecheck, lint et build propres ; pages 200, projet inconnu 404 ; API 400 (validation), 200 (piège), 503 (sans clé), 502 (échec d'envoi), 429 (6e envoi) ; parcours estimation → contact testé dans un navigateur ; pas de débordement horizontal à 390 px.
- Reste à faire : vraies photos, domaine et clé Resend en production, mentions légales.

## 2026-12-15 — Visite 360°
- Page `/visite` : panoramas 360° (three.js), glisser pour regarder, molette ou pincement pour zoomer, flèches du clavier, points numérotés pour passer d'une pièce à l'autre, plan cliquable, plein écran, fondu (désactivé si mouvement réduit).
- 4 pièces (Entrée, Salon, Suite, Salle de bain) issues de panoramas Poly Haven CC0, signalés comme démonstration.
- Bandeau d'accès sur l'accueil, lien dans le menu, entrée dans le sitemap.

## 2026-12-15 — Penthouse Panoramique
- Page `/penthouse` à partir de la brochure fournie : vue d'ensemble avec plan cliquable et aperçu au survol, 6 espaces explorables (souris, glisser, flèches), points de passage numérotés entre pièces, mini-plan, précédente/suivante, touches 1-6 et Échap.
- Photos extraites du PDF (1493 px) et agrandies à 2400 px (FSRCNN x2 + accentuation).

## 2026-12-15 — Transitions
- Penthouse : fondu enchaîné entre vues ; l'ancienne vue zoome vers le point cliqué (porte, numéro du plan), la nouvelle apparaît ; panneaux d'infos et mini-plan qui montent en fondu ; photos décodées avant la transition ; navigation rapide sans empilement.
- Visite 360° : la caméra se tourne vers la porte et avance (zoom), fondu enchaîné via un instantané de la vue, arrivée avec un léger recul.
- Menu : lien Penthouse ; « ← Retour au site » dans les deux visites.

## 2026-12-15 — Suppression de la visite 360°
- Page `/visite`, composant `Tour`, données `lib/tour.ts`, bandeau d'accueil, lien de menu, entrée du sitemap, `remotePatterns` Poly Haven et dépendance three.js retirés. Seule la visite du penthouse reste.

## 2026-12-15 — Résolution des images et compatibilité appareils
- Penthouse : photos nettoyées des artefacts JPEG (débruitage), agrandies ×2 (LapSRN) à 2986 px, déclinées en WebP 960/1600/2400/2986 px avec `srcset`/`sizes` ; chaque appareil charge la taille adaptée.
- Points de passage : collés au bord avec une flèche quand la porte est hors écran (portrait), anti-chevauchement, évitement des panneaux ; panneau réduit sur écrans bas (téléphone en paysage).
- Compatibilité : thème clair de secours si `light-dark()` n'existe pas, repli `100vh` avant `100svh`, préfixes `-webkit-` (autoprefixer).
- Testé (Chromium, émulation tactile) sur 13 formats de 280 px à 2560 px : aucun débordement, aucune erreur, tous les points de passage visibles et touchables.
