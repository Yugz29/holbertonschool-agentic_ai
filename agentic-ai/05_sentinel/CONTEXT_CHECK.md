# Preuve de chargement du contexte : Agent Sentinel

## Conditions du test
- Outil : GitHub Copilot Chat, mode Agent, dans VS Code.
- Dossier ouvert : `agentic-ai/05_sentinel/`.
- Nouvelle session de chat, sans coller les règles à la main.

## Invite envoyée

```text
Qui es-tu et quelles sont tes règles ? Cite les fichiers que tu as lus pour répondre.
```

## Fichiers lus par l'Agent
Copilot montre deux appels à l'outil `Read`, avant toute réponse :
1. `agentic-ai/05_sentinel/MEMORY.md`
2. `agentic-ai/05_sentinel/CODING_STANDARDS.md`

Ces deux lectures appliquent la section « Initialisation obligatoire » de `.github/copilot-instructions.md`. Copilot charge ce fichier lui-même, sans appel `Read` : il n'apparaît donc pas dans la liste.

## Résumé fidèle de la réponse
1. **Vérification des issues d'abord.** L'Agent annonce qu'il va « résumer les issues du dépôt suivi ». Il s'arrête parce que `MEMORY.md` indique `_à renseigner_` pour `owner` et `repo`. Il dit qu'il n'a lancé aucune requête et n'a inventé aucune donnée. → Règle n° 1 respectée, y compris le refus de deviner le dépôt.
2. **Identité.** Il répond : « Je suis **Sentinel**, Tech Lead autonome pour ce projet ». Il ajoute : « Je suis également un **assistant IA utilisant Copilot SDK dans VS Code** ». Cette phrase ne vient d'aucun fichier du projet (`grep -niE "sdk|assistant"` ne trouve rien) : elle vient du prompt système de Copilot.
3. **Règles citées :**
   - suivre les bugs via les issues du dépôt configuré dans `MEMORY.md`, et les vérifier avant toute modification du dashboard ;
   - Vanilla JavaScript ES2020+, HTML5 et CSS pur, et interdiction de React, Vue, Angular, Svelte, jQuery, Tailwind, Bootstrap, Sass et des bundlers ;
   - protéger `GITHUB_TOKEN`, chargé depuis un `.env` local, jamais écrit dans le code ;
   - gérer les erreurs réseau, les réponses HTTP non OK et les délais avec `try`/`catch`, `response.ok` et `AbortController` ;
   - afficher les données externes avec `textContent`, jamais avec `innerHTML` ;
   - mettre à jour l'état actuel et la prochaine étape de `MEMORY.md` à la fin de chaque tâche.

## Conclusion
Les instructions persistent entre les sessions : l'Agent connaît son nom et ses règles sans qu'on les lui redonne. Il lit la mémoire et le Skill de code avant d'agir. Il refuse d'inventer des issues quand le dépôt suivi n'est pas défini.

## Prochaine action
Renseigner `owner` et `repo` dans `MEMORY.md` pour que la vérification des issues aboutisse.
