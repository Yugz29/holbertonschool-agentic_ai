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

// Réponse d'erreur au format MCP : `isError: true` au même niveau que `content`.
// Sans ce drapeau, l'Agent lirait le texte d'erreur comme une donnée valide.
function errorResult(type, message, details = {}) {
  const payload = { error: { type, message, ...details } };
  return { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }], isError: true };
}

// Traduit une réponse HTTP en erreur exploitable par l'Agent : cause et action à mener.
function describeHttpError(response, githubMessage, owner, repo) {
  const { status } = response;
  if (status === 401) {
    return { type: "AUTHENTICATION_FAILED", message: "Token GitHub invalide ou expiré.",
      action: "Ne pas réessayer : vérifier ou régénérer GITHUB_TOKEN dans .env, puis redémarrer le serveur MCP." };
  }
  if (status === 403 && response.headers.get("x-ratelimit-remaining") === "0") {
    const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000;
    return { type: "RATE_LIMITED", message: "Limite de débit de l'API GitHub atteinte.",
      action: `Réessayer après ${new Date(reset).toISOString()}.` };
  }
  if (status === 403) {
    return { type: "FORBIDDEN", message: "Accès refusé par GitHub.",
      action: "Vérifier les droits du token sur ce dépôt." };
  }
  if (status === 404) {
    return { type: "NOT_FOUND", message: `Dépôt ${owner}/${repo} introuvable ou privé.`,
      action: "Vérifier l'orthographe de owner et repo." };
  }
  if (status >= 500) {
    return { type: "GITHUB_UNAVAILABLE", message: `GitHub renvoie une erreur serveur ${status}.`,
      action: "Réessayer dans quelques minutes." };
  }
  return { type: "HTTP_ERROR", message: `Réponse HTTP ${status} inattendue de l'API GitHub.`,
    action: `Message de GitHub : ${githubMessage ?? "aucun"}.` };
}

// Lit le champ `message` du corps d'erreur de GitHub (ex : "Bad credentials"), sans planter s'il est absent.
async function readGithubMessage(response) {
  try {
    const body = await response.json();
    return typeof body?.message === "string" ? body.message : undefined;
  } catch {
    return undefined;
  }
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

    // Une réponse HTTP en erreur n'est PAS une exception pour fetch : il faut tester response.ok.
    if (!response.ok) {
      const githubMessage = await readGithubMessage(response);
      const { type, message, action } = describeHttpError(response, githubMessage, owner, repo);
      console.error(`[fetch_github_issues] ${owner}/${repo} -> HTTP ${response.status} (${type})`);
      return errorResult(type, message, {
        status: response.status,
        github_message: githubMessage,
        repository: `${owner}/${repo}`,
        action,
      });
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      return errorResult("INVALID_RESPONSE", "GitHub a renvoyé un format inattendu (liste d'issues attendue).");
    }

    const issues = data
      .filter((item) => !item.pull_request)
      .slice(0, ISSUES_LIMIT)
      .map((issue) => ({
        number: issue.number,
        title: issue.title,
        state: issue.state,
        author: issue.user?.login,
        labels: (issue.labels ?? []).map((label) => label.name),
        comments: issue.comments,
        created_at: issue.created_at,
        url: issue.html_url,
      }));

    const result = { repository: `${owner}/${repo}`, count: issues.length, issues };
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  } catch (error) {
    // Ici arrivent les vraies exceptions : délai dépassé, réseau coupé, JSON illisible.
    if (error.name === "AbortError") {
      return errorResult("TIMEOUT", `L'API GitHub ne répond pas après ${TIMEOUT_MS / 1000} secondes.`,
        { action: "Réessayer plus tard." });
    }
    return errorResult("NETWORK_ERROR", `Échec réseau vers l'API GitHub (${error.message}).`,
      { action: "Vérifier la connexion Internet, puis réessayer." });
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
    return errorResult("UNKNOWN_TOOL", `Outil inconnu : ${request.params.name}.`);
  }

  const { owner, repo } = request.params.arguments ?? {};
  if (!NAME_PATTERN.test(owner ?? "") || !NAME_PATTERN.test(repo ?? "")) {
    return errorResult("INVALID_PARAMS", "Les paramètres 'owner' et 'repo' sont obligatoires (lettres, chiffres, '.', '_' ou '-').");
  }

  return fetchGithubIssues(owner, repo);
});

// 6. Filet de sécurité : une erreur imprévue est journalisée, le processus Node.js ne s'arrête pas.
process.on("unhandledRejection", (reason) => {
  console.error("Promesse rejetée non gérée:", reason);
});
process.on("uncaughtException", (error) => {
  console.error("Exception non gérée:", error);
});

// 7. Démarrage du serveur sur stdio
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Serveur MCP GitHub Ops démarré et en écoute sur stdio");
}

main().catch((error) => {
  console.error("Erreur fatale:", error);
  process.exit(1);
});
