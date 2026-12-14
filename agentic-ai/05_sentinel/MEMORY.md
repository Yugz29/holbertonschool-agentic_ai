# MÉMOIRE PROJET : Opération Sentinel

> Fichier de mémoire de l'Agent Sentinel. Il le lit au début de chaque session et le met à jour à la fin de chaque tâche.

## 🎯 Mission
- Agent : **Sentinel**, Tech Lead autonome.
- But : interroger l'API REST GitHub (issues d'un dépôt public) et produire un dashboard de suivi des bugs.

## 📦 Dépôt suivi
- `owner` : _à renseigner_
- `repo` : _à renseigner_
- Endpoint : `GET https://api.github.com/repos/{owner}/{repo}/issues`

## 🛠️ Stack & Conventions
- Front : Vanilla JavaScript, HTML, CSS pur. Aucun framework (voir `.github/copilot-instructions.md`).
- Standards de code : `CODING_STANDARDS.md`.
- Secret : le token GitHub vit dans `.env` (variable `GITHUB_TOKEN`), exclu par `.gitignore`. Jamais dans le code.

## 📐 Décisions (journal)
- Tâche 0 : les règles de Sentinel vivent dans `.github/copilot-instructions.md` (chargé automatiquement par GitHub Copilot) ; ce fichier sert de mémoire entre les sessions.
- Règle absolue : vérifier les issues GitHub avant de coder ou modifier le dashboard.
- Règle absolue : aucun framework lourd (React, Vue…).

## 📊 État actuel & prochaine étape
- Fait : fichiers de contexte de l'Agent (tâche 0).
- Prochaine étape : choisir le dépôt suivi et brancher l'accès à l'API GitHub.
