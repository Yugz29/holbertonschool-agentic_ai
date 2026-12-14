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
