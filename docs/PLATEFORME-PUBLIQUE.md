# SLOW IA — architecture de la plateforme publique

## Objectif

Construire un service web public, gratuit d'accès, sans publicité ni abonnement premium, où chaque personne utilise ses propres clés API. Les coûts de génération restent facturés directement par le fournisseur IA au titulaire de la clé.

## Architecture retenue pour le premier déploiement

- **Interface web** : application responsive, installable en PWA.
- **Authentification et base de données** : Supabase Auth + PostgreSQL.
- **API applicative** : Node.js, hébergée sur un service compatible Node (par exemple Render).
- **Fournisseurs IA** : adaptateurs indépendants Gemini, OpenAI, Anthropic et Mistral.
- **Historique** : conversations et messages stockés par utilisateur dans PostgreSQL.
- **Clés API** : jamais dans le code front-end, jamais dans Git, jamais dans les journaux. Chiffrement côté serveur avant stockage, avec une clé maîtresse fournie par le gestionnaire de secrets de l'hébergeur.

GitHub Pages seul ne suffit pas : il héberge des fichiers statiques et ne peut pas exécuter l'API Node.js, gérer les secrets ni authentifier les requêtes serveur.

## Parcours utilisateur

1. La personne crée un compte ou se connecte.
2. Elle choisit un fournisseur IA.
3. Elle ajoute sa propre clé API depuis son espace personnel.
4. Le serveur vérifie la clé auprès du fournisseur, sans l'afficher à nouveau.
5. Elle choisit le modèle, le niveau de détail et les réglages de lecture.
6. Elle échange avec l'IA. Les messages sont enregistrés dans son espace.
7. Elle peut retirer une clé, exporter ses conversations ou supprimer son compte.

## Règles de sécurité obligatoires

- HTTPS partout.
- Authentification vérifiée côté serveur sur chaque route privée.
- Isolation stricte des données par identifiant utilisateur.
- RLS activée sur les tables exposées à Supabase.
- Les opérations avec la clé service-role restent exclusivement côté serveur.
- Chiffrement authentifié AES-256-GCM des clés API au repos ; clé de chiffrement hors base de données.
- Rotation possible de la clé maîtresse et versionnement du chiffrement.
- Ne jamais renvoyer une clé API complète au navigateur après son enregistrement.
- Ne jamais écrire les clés, prompts ou réponses dans les logs applicatifs.
- Limitation de débit, taille maximale des requêtes, délais d'attente et gestion des abus.
- Suppression effective des clés et données à la demande.
- Politique de confidentialité claire : les prompts sont transmis au fournisseur IA choisi.
- Ne pas déclarer le service « sécurisé » ou « conforme RGPD » avant audit et tests.

## Contrat commun des fournisseurs

Chaque adaptateur doit exposer les mêmes opérations :
- lister les modèles disponibles (si l'API le permet) ;
- vérifier une clé ;
- envoyer une conversation ;
- renvoyer un flux de texte ;
- convertir les rôles et les erreurs propres au fournisseur.

Les différences de modèles, limites, tarifs, données et capacités doivent rester visibles à l'utilisateur. La disponibilité d'un fournisseur ne doit pas être simulée.

## Les six principes SLOW IA

1. Réponses organisées en étapes courtes, une idée principale à la fois.
2. Vitesse d'affichage réglable indépendamment de la vitesse de génération.
3. Pause, reprise et arrêt de la présentation.
4. Niveau de détail : essentiel, intermédiaire ou approfondi.
5. Limitation des digressions et suggestions non sollicitées.
6. Temps d'assimilation réglable entre les étapes.

Une pause de lecture ne garantit pas l'arrêt du calcul fournisseur : cette distinction doit être expliquée à l'écran.

## Modèle de données initial

- `profiles` : identifiant utilisateur, préférences et dates.
- `provider_credentials` : utilisateur, fournisseur, clé chiffrée, version de chiffrement, date de validation.
- `conversations` : utilisateur, titre, fournisseur, modèle, dates.
- `messages` : conversation, rôle, contenu, ordre, date.

Chaque lecture ou modification d'une conversation doit vérifier que son propriétaire correspond à l'utilisateur authentifié.

## Déploiement envisagé

- Dépôt GitHub : source versionnée.
- Supabase : authentification et PostgreSQL.
- Hébergeur Node : API et interface web.
- Domaine HTTPS : à choisir.
- Variables secrètes : configurées uniquement dans les paramètres de l'hébergeur, jamais dans GitHub.

Les offres gratuites des hébergeurs ont des limites et peuvent évoluer. « Gratuit pour les utilisateurs » ne signifie pas que l'exploitation technique n'a aucun coût.

## Ordre de réalisation

1. Créer le squelette applicatif et la configuration de développement.
2. Mettre en place Supabase Auth et les règles de données.
3. Construire le coffre de clés API chiffrées.
4. Implémenter et tester les adaptateurs fournisseurs.
5. Ajouter l'historique synchronisé et les réglages personnels.
6. Intégrer le moteur de réponse progressive SLOW IA.
7. Ajouter limites anti-abus, export, suppression et journalisation sans données sensibles.
8. Tester sécurité, accessibilité et charge avant ouverture publique.

## État

Ce document est une décision d'architecture et une feuille de route. Il ne prétend pas que l'authentification, le chiffrement, les adaptateurs ou l'hébergement public sont déjà opérationnels.
