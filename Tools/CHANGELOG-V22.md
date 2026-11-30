# Changelog v22 (30 novembre 2026)

Base : v21 (v20 + maillage). Reprise sélective de la proposition v21 de GPT Astra : seulement ce qui est exact (vérifié sur le règlement FIP, révision du 1er janvier 2026) et compatible avec l'identité validée, AdSense, la CMP et la longueur des guides.

## Corrigé
- service-padel : l'introduction disait « sous la ceinture » alors que la règle (FIP, règle 6.4) est « à hauteur de la ceinture ou en dessous » ; le corps du texte était déjà juste.
- service-padel : cas manquant dans les fautes de service, la balle qui sort directement par la porte d'une piste sans zone de sécurité (FIP, règle 7 f).
- regles-padel : tableau « Ce que fait la balle » (sol puis vitre, sol puis grillage, vitre ou grillage sans avoir touché le sol) et phrase sur le grillage de son propre camp (FIP, règles 12.3, 13 g et 13 l).
- comptage-points-padel : ordre de service du tie-break précisé (points 4 et 5 servis par le partenaire du premier serveur).
- tactique-filet : la discussion Reddit citée en source est remplacée par le tutoriel de la FFT sur le déplacement et le replacement (lien repris de la proposition d'Astra, à ouvrir une fois avant la mise en ligne).

## Ajouté
- Compteur de score interactif sur comptage-points-padel (score.js repris d'Astra, 16 tests réussis ; score.css réécrit avec les jetons --lgp-*, clair, sombre et mobile vérifiés). Le score reste dans l'onglet (sessionStorage, clé lgp.score.v21) ; la page confidentialité le mentionne. Sans JavaScript, un texte de repli explique le comptage à la main.
- Dates : « mis à jour le 30 novembre 2026 » (byline, JSON-LD, article:modified_time, sitemap) sur les 4 pages modifiées ; confidentialité : dernière mise à jour au 30 novembre 2026.

## Volontairement non repris de la proposition d'Astra
- Réécriture des 13 guides (environ moitié moins de texte) et nouvelle charte : perte de l'étoffement, des schémas, des modules et de l'identité validée.
- Suppression d'AdSense, de la bannière de consentement et de l'en-tête de sécurité adapté : à décider séparément.
- Sa phrase « le serveur du premier point du tie-break dispose de deux essais » : contraire au règlement (un seul service).
- Liens Amazon de la page coude et de l'échauffement : conservés ; voir PISTES-AMELIORATION.md.
- Images Open Graph propres à chaque article : en attente de validation sur planche (Tools/PLANCHE-IMAGES-SOCIALES.png).

## Vérifications
- 19 pages chargées dans un navigateur : aucune erreur JavaScript, aucune ressource locale en erreur, aucun débordement horizontal.
- 0 lien ou ancre cassé, 0 identifiant dupliqué, JSON-LD valide, chaque guide reçoit au moins 3 liens depuis le contenu d'autres guides.
- Fichiers modifiés par rapport à la v21 : comptage-points-padel.html, regles-padel.html, service-padel.html, tactique-filet.html, confidentialite.html, sitemap.xml. Nouveaux : score.js, score.css.
