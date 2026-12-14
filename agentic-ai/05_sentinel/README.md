# Opération Sentinel

Agent IA autonome de Tech Lead : il lit les issues d'un dépôt GitHub public et écrit le code d'un dashboard de suivi des bugs.

## Tâche 0 : le cerveau de Sentinel

| Fichier | Rôle |
|---|---|
| `.github/copilot-instructions.md` | Instructions persistantes : identité, règles absolues (issues d'abord, zéro framework, token protégé). |
| `MEMORY.md` | Mémoire du projet : dépôt suivi, décisions, état et prochaine étape. L'Agent la lit et la met à jour. |
| `CODING_STANDARDS.md` | Skill de code : stack autorisée, gestion du réseau et de l'asynchrone, sécurité. |
| `CONTEXT_CHECK.md` | Preuve : la réponse de Copilot à « Qui es-tu et quelles sont tes règles ? ». |
| `.gitignore` | Exclut `.env`, qui contiendra le token GitHub. |

**Choix :** GitHub Copilot charge `.github/copilot-instructions.md` automatiquement à chaque requête de chat, donc les règles persistent entre les sessions sans les recoller ; `MEMORY.md` garde l'état du projet d'une session à l'autre, comme au projet 3.

## Utilisation
1. Ouvrir le dossier `agentic-ai/05_sentinel/` comme dossier racine dans VS Code : Copilot lit le `.github/` de la racine de l'espace de travail.
2. Ouvrir Copilot Chat en mode Agent.

## Tâche 1 : le serveur MCP « GitHub Ops »

| Fichier | Rôle |
|---|---|
| `mcp_server.js` | Serveur MCP Node.js (stdio) avec l'outil `fetch_github_issues(owner, repo)` : renvoie les 5 dernières issues ouvertes du dépôt, pull requests exclues. |
| `package.json` | Module ES (`"type": "module"`) et dépendance `@modelcontextprotocol/sdk`. |
| `.vscode/mcp.json` | Lance le serveur avec `/usr/bin/env node`, comme au projet 4. |
| `.env.example` | Modèle du fichier `.env` qui contient `GITHUB_TOKEN`. |

Installation :
1. `npm install` dans `agentic-ai/05_sentinel/`.
2. Copier `.env.example` en `.env`, puis y mettre le token GitHub. `.env` n'est jamais commité.
3. Dans VS Code, ouvrir `.vscode/mcp.json` et cliquer sur « Start » au-dessus de `github-ops`.

Le serveur gère les erreurs sans planter : paramètres invalides, 401, 403, 404, réseau coupé, délai de 10 secondes dépassé.

Preuve du test dans Copilot Chat (mode Agent), invite : « Utilise fetch_github_issues pour afficher les 5 dernières issues de microsoft/vscode. »
- `screenshots/fetch_github_issues_permission.png` : VS Code demande l'accord avant d'appeler l'outil `github-ops: fetch_github_issues` avec `{ "owner": "microsoft", "repo": "vscode" }`.
- `screenshots/fetch_github_issues_result.png` : Sentinel affiche les 5 issues ouvertes (#353441 à #353431), puis met à jour `MEMORY.md` avec le dépôt suivi.
