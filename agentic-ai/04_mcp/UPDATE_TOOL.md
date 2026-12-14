# Tâche 2 — Mode Ingénieur : nouvel outil MCP `update_customer_status`

## Tool ajouté

**`update_customer_status`** (serveur `crm-server`, fichier `mcp_server.js`)

- Déclaration dans `ListToolsRequestSchema` : deux arguments obligatoires de type string, `email` et `new_status`.
- Logique dans `CallToolRequestSchema` : si l'email existe, le Tool change `DATABASE[email].status` et renvoie un message de succès en texte.
- Erreurs : le Tool renvoie `isError: true` si l'email est inconnu, ou si `new_status` manque ou est vide.
- API conservée : `Server` bas niveau de `@modelcontextprotocol/sdk` 1.x, comme dans le Starter Kit.

## Prompt utilisé

Copilot Chat, mode Agent, après `Developer: Reload Window` :

> Exécute explicitement l'outil MCP `update_customer_status` pour passer le client dev@entreprise.com en statut Inactif

## Paramètres transmis lors du test

```json
{ "email": "dev@entreprise.com", "new_status": "Inactif" }
```

## Résultat retourné par le Tool

Texte renvoyé par `update_customer_status` :

```text
Succès: le statut du client dev@entreprise.com passe de "Active" à "Inactif".
```

Réponse de Copilot à partir de ce résultat :

> Le statut de **dev@entreprise.com** a été mis à jour avec succès : **Active → Inactif**.

## Vérification avant l'autorisation (Human-in-the-Loop)

Copilot demande une autorisation avant d'exécuter le Tool. Avant de cliquer sur « Allow », j'ai vérifié dans la demande :

- le nom du Tool : `crm-server: update_customer_status` ;
- les paramètres : `email` = `dev@entreprise.com` (le bon client) et `new_status` = `Inactif` (le statut demandé).

Le nom et les paramètres étaient corrects, donc j'ai autorisé l'appel.

![Demande d'autorisation de Copilot avant l'appel de update_customer_status](screenshots/update_customer_status_hitl.png)

## Test du serveur hors de VS Code (stdio)

| Requête | Résultat |
|---|---|
| `tools/list` | `get_customer_status` (`email`) et `update_customer_status` (`email`, `new_status`) |
| `update_customer_status` sans `new_status` | `Erreur: le paramètre 'new_status' est obligatoire.` (`isError: true`) |
| `update_customer_status` avec `dev@entreprise.com` / `Inactif` | `Succès: le statut du client dev@entreprise.com passe de "Active" à "Inactif".` |
| `get_customer_status` avec `dev@entreprise.com` après la mise à jour | `"status": "Inactif"` |

Remarque : `DATABASE` est en mémoire. Un redémarrage du serveur remet le statut initial `Active`.
