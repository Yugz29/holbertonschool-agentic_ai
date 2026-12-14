# Tâche 1 — Agent « Support Client » (exécution d'un Tool de lecture)

## Prompt utilisé

Copilot Chat, mode Agent :

> Un client se plaint que sa commande est bloquée. Son email est `ceo@entreprise.com`. Exécute explicitement l'outil MCP nommé `get_customer_status` pour trouver le statut de sa commande et rédige un brouillon d'email d'excuses techniques.

## Tool MCP exécuté

**`get_customer_status`** (serveur `crm-server`)

Trace de l'appel dans Copilot :

```text
get_customer_status
Completed with input: {
  "email": "ceo@entreprise.com"
}
```

## Statut de commande retourné par le CRM

**`Retardée - Rupture de stock`**

Pour cet email, le CRM (`mcp_server.js`) renvoie :

```json
{
  "id": 102,
  "status": "VIP",
  "order_status": "Retardée - Rupture de stock"
}
```

Le brouillon de Copilot reprend ce statut : « retardée en raison d'une rupture de stock ».

## Brouillon d'email généré par l'Agent

```text
Objet : Excuses concernant le retard de votre commande

Bonjour,

Nous avons examiné la situation liée à votre commande. Celle-ci est actuellement retardée en raison d'une rupture de stock.

Nous vous présentons nos excuses pour ce délai et pour la gêne occasionnée. Nous avons ouvert une vérification prioritaire auprès de notre équipe approvisionnement afin d'identifier rapidement une date de livraison mise à jour.

Nous reviendrons vers vous dès que cette confirmation sera disponible.

Veuillez nous excuser pour ce désagrément.

Bien cordialement,
L'équipe technique / Support clientèle
```

## Observation

L'Agent appelle le Tool MCP avant de rédiger, et le statut du brouillon vient bien du CRM. La phrase sur la « vérification prioritaire auprès de notre équipe approvisionnement » ne vient pas du CRM : l'Agent l'ajoute de lui-même. Un humain doit la relire avant l'envoi.
