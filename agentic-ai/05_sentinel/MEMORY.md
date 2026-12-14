# MÉMOIRE PROJET : Opération Sentinel

> Fichier de mémoire de l'Agent Sentinel. Il le lit au début de chaque session et le met à jour à la fin de chaque tâche.

## 🎯 Mission
- Agent : **Sentinel**, Tech Lead autonome.
- But : interroger l'API REST GitHub (issues d'un dépôt public) et produire un dashboard de suivi des bugs.

## 📦 Dépôt suivi
- `owner` : `microsoft`
- `repo` : `vscode`
- Endpoint : `GET https://api.github.com/repos/{owner}/{repo}/issues`

## 🛠️ Stack & Conventions
- Front : Vanilla JavaScript, HTML, CSS pur. Aucun framework (voir `.github/copilot-instructions.md`).
- Standards de code : `CODING_STANDARDS.md`.
- Secret : le token GitHub vit dans `.env` (variable `GITHUB_TOKEN`), exclu par `.gitignore`. Jamais dans le code.

## 📐 Décisions (journal)
- Tâche 0 : les règles de Sentinel vivent dans `.github/copilot-instructions.md` (chargé automatiquement par GitHub Copilot) ; ce fichier sert de mémoire entre les sessions.
- Règle absolue : vérifier les issues GitHub avant de coder ou modifier le dashboard.
- Règle absolue : aucun framework lourd (React, Vue…).
- Tâche 1 : l'accès à GitHub passe par le serveur MCP `github-ops` (`mcp_server.js`), outil `fetch_github_issues(owner, repo)` : 5 dernières issues ouvertes, pull requests exclues. Le token est lu dans `.env` par `process.loadEnvFile` ; sans token, l'API publique répond aussi (limite de débit plus basse).
- Tâche 2 : toute erreur de l'outil revient à l'Agent avec `isError: true` et un JSON `error` (`type`, `status`, `github_message`, `action`). Sur `AUTHENTICATION_FAILED`, l'Agent ne réessaie pas : il signale le problème de token. Le processus Node.js ne s'arrête jamais sur une erreur.

## 📊 État actuel & prochaine étape
- Fait : fichiers de contexte de l'Agent (tâche 0) ; serveur MCP `github-ops` (tâche 1) ; dépôt suivi défini sur `microsoft/vscode` (test de la tâche 1 dans Copilot) ; gestion d'erreur HTTP de l'outil MCP (tâche 2) ; dashboard statique Vanilla JS avec l'instantané des cinq issues réelles récupérées le 2026-12-14 et actualisation via l'API publique (tâche 3). Vérifiés : ouverture directe en `file://`, rendu des cartes et indicateurs, actualisation réelle réussie.
- Décision de la tâche 3 : le navigateur actualise sans token, conformément à la contrainte d'ouverture directe par `file://`; le snapshot sert de contenu initial hors connexion.
- Prochaine étape : aucune pour la tâche 3.
