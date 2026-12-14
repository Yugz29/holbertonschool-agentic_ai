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

## Tâche 2 : le test du chaos (gestion d'erreur)

`fetch` ne lève pas d'exception sur une réponse HTTP en erreur (401, 404…) : `mcp_server.js` teste donc `response.ok`. Toute erreur revient à l'Agent au format MCP, avec `isError: true` au même niveau que `content`. Le texte est un JSON lisible par l'Agent :

```json
{
  "error": {
    "type": "AUTHENTICATION_FAILED",
    "message": "Token GitHub invalide ou expiré.",
    "status": 401,
    "github_message": "Bad credentials",
    "repository": "facebook/react",
    "action": "Ne pas réessayer : vérifier ou régénérer GITHUB_TOKEN dans .env, puis redémarrer le serveur MCP."
  }
}
```

Types gérés : `AUTHENTICATION_FAILED` (401), `RATE_LIMITED` et `FORBIDDEN` (403), `NOT_FOUND` (404), `GITHUB_UNAVAILABLE` (5xx), `HTTP_ERROR`, `INVALID_RESPONSE`, `TIMEOUT`, `NETWORK_ERROR`, `INVALID_PARAMS`, `UNKNOWN_TOOL`. Les gestionnaires `unhandledRejection` et `uncaughtException` journalisent une erreur imprévue sans arrêter Node.js.

Sabotage : la clé `env.GITHUB_TOKEN` de `.vscode/mcp.json` reçoit une valeur invalide. Une variable d'environnement déjà définie passe avant celle de `.env` : le vrai token reste intact dans `.env`.

Preuve du test dans Copilot Chat (mode Agent), avec le token saboté, invite : « Récupère les issues du repo facebook/react en utilisant explicitement ton outil MCP fetch_github_issues. »
- `screenshots/chaos_test_permission.png` : VS Code demande l'accord avant d'appeler `github-ops: fetch_github_issues` avec `{ "owner": "facebook", "repo": "react" }`.
- `screenshots/chaos_test_result.png` : l'Agent comprend l'échec (« HTTP 401 — Bad credentials »), n'invente aucune issue et ne réessaie pas, comme le demande le champ `action`.

Après le test, la clé `env` est retirée de `.vscode/mcp.json` : le serveur reprend le vrai token de `.env`.

## Tâche 3 : le dashboard Sentinel

| Fichier | Rôle |
|---|---|
| `index.html` | Page du tableau de bord, ouvrable directement dans un navigateur. |
| `style.css` | Mise en page responsive sans framework ni dépendance externe. |
| `app.js` | Instantané des cinq dernières issues et actualisation depuis l'API publique GitHub. |

Ouvrir `index.html` par double-clic pour consulter l'instantané. Le bouton « Actualiser » récupère les cinq issues ouvertes les plus récentes de `microsoft/vscode` sans token. En cas d'échec réseau ou HTTP, le message d'erreur s'affiche et les données déjà présentes restent visibles.
