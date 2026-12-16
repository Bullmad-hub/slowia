# Module Flux IA — démarrage local

Ce module ajoute un vrai flux de réponse IA, avec affichage progressif et commandes pause/arrêt.

## Prérequis
- Node.js 20 ou plus récent.
- Une clé API OpenAI. L'API peut être payante selon le compte et le modèle.

## Démarrer sous Windows (PowerShell)

1. Cloner le dépôt et ouvrir le dossier `slowia`.
2. Définir la clé API uniquement dans le terminal :

```powershell
$env:OPENAI_API_KEY="votre-cle-api"
$env:OPENAI_MODEL="gpt-4.1-mini"
node server.js
```

3. Ouvrir http://localhost:3000

Ne publiez jamais votre clé API dans GitHub, dans le code HTML ou dans une capture d'écran. Pour une mise en ligne, utilisez un hébergeur Node.js et stockez la clé dans ses variables d'environnement.

## Contrôle du rythme
- Le modèle génère et transmet sa réponse en continu.
- Le navigateur affiche les morceaux reçus à la cadence choisie.
- Pause suspend l'affichage, sans garantir l'arrêt du calcul distant.
- Arrêter ferme la requête et demande l'interruption du flux.

Le serveur relaie la requête à l'API OpenAI. Le fournisseur traite donc le prompt selon ses conditions et règles de confidentialité. Le prototype ne sauvegarde pas les échanges.

## Limites
GitHub Pages héberge uniquement des fichiers statiques : il ne peut pas exécuter `server.js`. Le module nécessite un serveur Node.js. Le site statique public reste disponible indépendamment.
