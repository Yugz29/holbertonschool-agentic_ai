import { join } from "node:path";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

// 1. Chargement du token depuis .env (jamais écrit dans le code)
try {
  process.loadEnvFile(join(import.meta.dirname, ".env"));
} catch {
  console.error("Avertissement: fichier .env absent, GITHUB_TOKEN doit venir de l'environnement.");
}

const GITHUB_API = "https://api.github.com";
const ISSUES_LIMIT = 5;
const TIMEOUT_MS = 10_000;
const NAME_PATTERN = /^[A-Za-z0-9._-]+$/;

// 2. Initialisation du serveur
const server = new Server(
  { name: "github-ops", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

function errorResult(message) {
  return { content: [{ type: "text", text: `Erreur: ${message}` }], isError: true };
}

function describeHttpError(status, owner, repo) {
  if (status === 401) return "401, token GitHub invalide ou expiré.";
  if (status === 403) return "403, limite de débit atteinte ou accès refusé.";
  if (status === 404) return `404, dépôt ${owner}/${repo} introuvable ou privé.`;
  return `réponse HTTP ${status} de l'API GitHub.`;
}

// 3. Appel asynchrone à l'API GitHub
async function fetchGithubIssues(owner, repo) {
  const token = process.env.GITHUB_TOKEN;
  const headers = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "sentinel-github-ops-mcp",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  // L'endpoint renvoie aussi les pull requests : on en demande plus, puis on filtre.
  const url = `${GITHUB_API}/repos/${owner}/${repo}/issues?state=open&sort=created&direction=desc&per_page=30`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, { headers, signal: controller.signal });
    if (!response.ok) {
      return errorResult(describeHttpError(response.status, owner, repo));
    }

    const data = await response.json();
    const issues = data
      .filter((item) => !item.pull_request)
      .slice(0, ISSUES_LIMIT)
      .map((issue) => ({
        number: issue.number,
        title: issue.title,
        state: issue.state,
        author: issue.user?.login,
        labels: issue.labels.map((label) => label.name),
        comments: issue.comments,
        created_at: issue.created_at,
        url: issue.html_url,
      }));

    const result = { repository: `${owner}/${repo}`, count: issues.length, issues };
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  } catch (error) {
    if (error.name === "AbortError") {
      return errorResult(`l'API GitHub ne répond pas après ${TIMEOUT_MS / 1000} secondes.`);
    }
    return errorResult(`échec réseau vers l'API GitHub (${error.message}).`);
  } finally {
    clearTimeout(timer);
  }
}

// 4. Déclaration de l'outil (ce que Copilot peut voir)
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "fetch_github_issues",
      description: "Renvoie les 5 dernières issues ouvertes (hors pull requests) d'un dépôt GitHub public.",
      inputSchema: {
        type: "object",
        properties: {
          owner: { type: "string", description: "Propriétaire du dépôt (ex: microsoft)" },
          repo: { type: "string", description: "Nom du dépôt (ex: vscode)" },
        },
        required: ["owner", "repo"],
      },
    },
  ],
}));

// 5. Exécution de l'outil (ce que Copilot peut faire)
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name !== "fetch_github_issues") {
    return errorResult(`outil inconnu: ${request.params.name}`);
  }

  const { owner, repo } = request.params.arguments ?? {};
  if (!NAME_PATTERN.test(owner ?? "") || !NAME_PATTERN.test(repo ?? "")) {
    return errorResult("les paramètres 'owner' et 'repo' sont obligatoires (lettres, chiffres, '.', '_' ou '-').");
  }

  return fetchGithubIssues(owner, repo);
});

// 6. Démarrage du serveur sur stdio
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Serveur MCP GitHub Ops démarré et en écoute sur stdio");
}

main().catch((error) => {
  console.error("Erreur fatale:", error);
  process.exit(1);
});
