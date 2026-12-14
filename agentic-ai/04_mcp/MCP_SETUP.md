# Tâche 0 — Connexion du serveur MCP CRM à Copilot

## Serveur MCP

- Nom du serveur dans `.vscode/mcp.json` : **`crm-server`**
- Nom interne déclaré par `mcp_server.js` : `crm-mock-server` (version 1.0.0)
- Transport : stdio
- Commande : `/usr/bin/env node <chemin absolu>/agentic-ai/04_mcp/mcp_server.js`
- SDK : `@modelcontextprotocol/sdk` 1.32.2 (API `Server` du Starter Kit, sans migration)

```json
{
  "servers": {
    "crm-server": {
      "type": "stdio",
      "command": "/usr/bin/env",
      "args": [
        "node",
        "/Users/Yugz/Projets/Holberton28/holbertonschool-agentic_ai/agentic-ai/04_mcp/mcp_server.js"
      ]
    }
  }
}
```

## Tool CRM détecté dans Copilot

**`get_customer_status`** : récupère le statut et l'état de la commande d'un client via son email.

## Résultat de la vérification

1. **Test du serveur hors de VS Code.** Le serveur démarre en stdio et répond au protocole MCP :
   - `initialize` → `serverInfo: {"name":"crm-mock-server","version":"1.0.0"}`
   - `tools/list` → un seul Tool, `get_customer_status`
   - `tools/call` avec `ceo@entreprise.com` → `{"id":102,"status":"VIP","order_status":"Retardée - Rupture de stock"}`
2. **Test dans Copilot Chat (mode Agent).** À la question « Quels sont les outils externes (MCP) auxquels tu as accès ? », Copilot cite le serveur **CRM Server** et son Tool **`get_customer_status`** (« statut client »). Il cite aussi d'autres serveurs MCP configurés hors de ce projet, au niveau de l'utilisateur.

Conclusion : le serveur `crm-server` est chargé par VS Code, et Copilot voit et peut utiliser le Tool `get_customer_status`.
