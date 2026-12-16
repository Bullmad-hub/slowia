# Démarrer les comptes SLOW IA

La page `compte.html` fournit une première interface d'inscription et de connexion avec Supabase Auth. Elle utilise uniquement l'URL du projet et la clé publique anon/publishable.

## Configuration

1. Créer un projet sur Supabase.
2. Dans le tableau de bord, ouvrir **Project Settings → API** et relever l'URL du projet et la clé publique anon/publishable.
3. Copier `supabase-config.example.js` sous le nom `supabase-config.js`.
4. Renseigner les deux valeurs publiques dans `supabase-config.js`.
5. Ouvrir `compte.html` depuis un serveur web local ou le site publié.

Le fichier `supabase-config.js` est ignoré par Git (à ajouter au .gitignore avant d'y mettre des valeurs propres à un déploiement).

## Base de données

Exécuter la migration `supabase/migrations/0001_init.sql` dans le SQL Editor du projet Supabase. Elle crée les profils, conversations et messages avec Row Level Security.

## Limites de cette première étape

- L'inscription et la connexion passent par Supabase Auth.
- L'espace affiche l'identité du compte et initialise son profil.
- La confirmation d'adresse e-mail dépend des réglages Auth du projet.
- Les routes privées du serveur Node ne sont pas encore protégées par validation JWT.
- Le stockage et l'utilisation des clés API IA ne sont pas encore implémentés.
- Ne publiez pas le serveur IA actuel comme service multi-utilisateur avant l'ajout de l'authentification serveur, des quotas et des protections contre les abus.

La clé service_role et la clé maîtresse de chiffrement restent exclusivement côté serveur, dans les variables secrètes de l'hébergeur. Elles ne doivent jamais être copiées dans un fichier public, le navigateur ou une conversation.