# SLOW IA

**Le numérique à un rythme humain.**

SLOW IA est un projet libre et d'intérêt général pour aider chacun à reprendre la maîtrise du rythme de l'information, de la lecture et des échanges avec les intelligences artificielles.

## Principes

- Gratuit pour tous, sans publicité ni abonnement.
- Respect de la vie privée : le prototype traite les textes localement dans le navigateur.
- Accessibilité, sobriété numérique et transparence.
- Code ouvert aux contributions de la communauté.

## Version 0.2

Cette première application web progressive (PWA) propose :
- un lecteur de texte progressif réglable de 1 à 30 mots par seconde ;
- des préréglages de vitesse ;
- pause, reprise et recommencement ;
- un mode concentration avec exercice de respiration ;
- une installation possible sur les appareils compatibles ;
- un fonctionnement local, sans compte ni transmission des textes.

## Limites techniques

Le lecteur ralentit l'affichage d'un texte déjà reçu. Il ne ralentit pas la génération interne de ChatGPT, Claude ou d'autres modèles. Pour contrôler le flux en amont, de futures intégrations devront utiliser des API ou des clients compatibles, avec une information claire sur les données transmises et les éventuels coûts des fournisseurs.

## Installation et publication

Le site peut être publié gratuitement avec GitHub Pages :
1. Ouvrir **Settings → Pages** dans le dépôt.
2. Choisir **Deploy from a branch**.
3. Sélectionner la branche `main` et le dossier `/(root)`.
4. Enregistrer.

URL attendue : https://bullmad-hub.github.io/slowia/

Pour installer la PWA, ouvrir le site dans un navigateur compatible puis choisir « Installer » ou « Ajouter à l'écran d'accueil ».

## Licence

Le projet est destiné à être distribué sous licence **GNU AGPL v3 ou ultérieure**. Voir https://www.gnu.org/licenses/agpl-3.0.html.

## Contribuer

Les contributions sont les bienvenues : idées, tests d'accessibilité, traductions, documentation, corrections et développements. Avant toute intégration à un service d'IA externe, les enjeux de confidentialité, de sécurité et de coûts doivent être évalués.

## Feuille de route

1. Tester le lecteur et améliorer les pauses entre phrases et paragraphes.
2. Renforcer l'accessibilité (clavier, lecteurs d'écran, contrastes).
3. Ajouter un découpage par blocs avec temps d'assimilation réglable.
4. Étudier une extension de navigateur respectueuse de la vie privée.
5. Prototyper des connexions aux API d'IA, facultatives et transparentes.

## Module expérimental : Flux IA

Le fichier `flux.html` présente une interface de réponse progressive avec réglage de cadence, pause et arrêt. Le serveur `server.js` relaie les réponses en streaming depuis l'API OpenAI sans exposer la clé dans le navigateur. Pour le démarrer, suivre [FLUX-IA.md](./FLUX-IA.md). Ce module nécessite Node.js : il ne peut pas fonctionner en mode connecté sur GitHub Pages seul. L'API peut entraîner des frais selon le compte et le modèle.
