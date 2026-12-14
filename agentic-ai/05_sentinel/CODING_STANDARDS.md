# 🛡️ STANDARD D'ENTREPRISE : CODE DU DASHBOARD (SKILL SENTINEL)

En tant qu'Agent Sentinel, tu dois strictement appliquer ce Skill à chaque ligne de code produite.

## 1. Stack autorisée
- HTML5 sémantique, CSS pur, JavaScript Vanilla (ES2020+, modules ES natifs).
- API du navigateur uniquement : `fetch`, `AbortController`, DOM.
- Interdit : React, Vue, Angular, Svelte, jQuery, Tailwind, Bootstrap, Sass, tout bundler, tout CDN de bibliothèque front.

## 2. Appels réseau et asynchrone
- Utilise `async`/`await`. Pas de `.then()` imbriqués.
- Chaque `fetch` est dans un `try`/`catch`.
- Vérifie `response.ok` avant de lire le JSON. Si la réponse n'est pas OK, lève une erreur avec le code HTTP.
- Fixe un délai maximal avec `AbortController` (10 secondes par défaut).
- Traite les cas GitHub connus : `403` (limite de débit ou token refusé), `404` (dépôt introuvable), réseau coupé.
- En cas d'erreur, affiche un message lisible dans la page et garde le reste du dashboard utilisable. Pas de page blanche, pas d'exception non gérée.
- Affiche un état de chargement pendant la requête.

## 3. Sécurité
- Le token se lit depuis `GITHUB_TOKEN` (fichier `.env`). Jamais de token écrit en dur, ni dans le code, ni dans un commentaire.
- `.env` reste dans `.gitignore`.
- Insère les données des issues avec `textContent`, jamais avec `innerHTML` : le titre d'une issue est une entrée externe.

## 4. Lisibilité
- Une fonction = une responsabilité (récupérer, transformer, afficher).
- Noms de variables et de fonctions en anglais, en `camelCase`.
- Pas de code mort ni de `console.log` de débogage laissé dans le livrable.
