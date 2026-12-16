# SlowIA

**Reprendre le temps de comprendre.**

SlowIA est un projet exploratoire autour de la maîtrise du rythme de l'information et de l'attention face aux outils numériques et aux IA génératives.

## Prototype 0.1

Cette première version est un site statique, utilisable sur ordinateur et mobile. Elle propose :
- un lecteur qui affiche progressivement un texte collé par l'utilisateur ;
- un réglage de vitesse d'affichage (1 à 30 mots par seconde) ;
- des préréglages de lecture et des pauses optionnelles ;
- pause, reprise et recommencement ;
- un petit mode de respiration/concentration ;
- traitement local dans le navigateur : le texte collé n'est envoyé à aucun serveur.

## Limite importante

Le lecteur ralentit **l'affichage d'un texte déjà reçu**. Il ne contrôle pas la vitesse de génération interne de ChatGPT, Claude ou d'autres modèles. Pour agir sur le flux en amont, il faudra étudier les intégrations possibles : API de modèles, extensions de navigateur, clients compatibles avec le streaming, et paramètres de génération lorsque les services les exposent.

## Publication avec GitHub Pages

1. Dans le dépôt, ouvrir **Settings → Pages**.
2. Choisir **Deploy from a branch**.
3. Sélectionner la branche `main` et le dossier `/(root)`.
4. Enregistrer.

URL attendue : https://bullmad-hub.github.io/slowia/

## Suite du développement

1. Tester le lecteur et affiner le rythme (mots, phrases, paragraphes).
2. Ajouter un mode de lecture par blocs avec temps de pause réglable.
3. Concevoir une extension de navigateur pour mettre en pause ou regrouper certains flux web.
4. Étudier une intégration API permettant de diffuser progressivement une réponse IA à une cadence choisie.
5. Définir les règles de confidentialité et les limites techniques avant toute connexion à des services externes.
