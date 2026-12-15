# Spécifications : planificateur de tâches

## 1. Contexte

Le script permet de suivre les tâches définies dans `tasks.json` et d’afficher dans la console l’action à effectuer pour la première tâche en attente. Il doit pouvoir fonctionner dans un environnement Docker.

## 2. Règles métier

- Le script lit `tasks.json` au démarrage, puis vérifie son contenu toutes les 5 secondes.
- Une tâche est considérée en attente lorsque son statut est exactement `pending`.
- La tâche sélectionnée est la première tâche en attente selon l’ordre du fichier.
- Lorsqu’une tâche en attente existe, le script affiche son action dans la console.
- Le script ne modifie jamais `tasks.json` : il ne change ni les statuts ni les actions des tâches.
- Tant que la première tâche en attente reste la même, son action est affichée à chaque vérification.
- Si aucune tâche n’est en attente, le script n’affiche aucune action et poursuit les vérifications.
- En cas de fichier absent, illisible ou invalide, le problème est signalé dans la console. Le script réessaie à la vérification suivante.
- Le fonctionnement dans Docker doit permettre au script de poursuivre ses vérifications tant que le conteneur est actif.

## 3. Critères d’acceptation

- Au démarrage, le script vérifie le contenu de `tasks.json`.
- Avec le `tasks.json` fourni, la console affiche `sync_database`.
- Tant que la tâche 1 reste `pending`, la console affiche `sync_database` à chaque vérification.
- Si aucune tâche n’est `pending`, aucune action n’est affichée lors de cette vérification.
- Une modification de `tasks.json` faite hors du conteneur est visible sans reconstruction ni redémarrage, au plus tard lors de la vérification suivante.
- Les vérifications se répètent à intervalles de 5 secondes.
- Les erreurs de lecture ou de format sont visibles dans la console, sans empêcher les tentatives suivantes.
- Le comportement décrit est observable lorsque le script fonctionne sous Docker.

## 4. Cas limites

- **Liste de tâches vide ou aucune tâche en attente** : ne pas afficher d’action et continuer les vérifications.
- **Plusieurs tâches en attente** : afficher l’action de la première dans l’ordre du fichier.
- **Action absente ou vide sur la première tâche en attente** : signaler le problème dans la console; ne pas sélectionner une tâche suivante pour cette vérification.
- **Fichier manquant, illisible ou au format invalide** : signaler l’erreur et réessayer au cycle suivant.
