const ISSUES_SNAPSHOT = {
  repository: "microsoft/vscode",
  fetchedAt: "2026-12-14T11:23:58.876Z",
  issues: [
    {
      number: 353448,
      title: "Markdown editor: show the comment threads of all comment controllers",
      state: "open",
      author: "hediet",
      labels: ["feature-request"],
      comments: 0,
      created_at: "2026-12-14T11:02:12Z",
      url: "https://github.com/microsoft/vscode/issues/353448"
    },
    {
      number: 353441,
      title: "Placeholder text used as the only visible label for Search input field: A11y_VisualStudioCode_Labels or Instructions",
      state: "open",
      author: "kapilvaishna",
      labels: [],
      comments: 0,
      created_at: "2026-12-14T09:50:37Z",
      url: "https://github.com/microsoft/vscode/issues/353441"
    },
    {
      number: 353439,
      title: "Modern Icons themes hide extension-contributed language icons (e.g. Ada .adb/.ads)",
      state: "open",
      author: "varrialeciro",
      labels: [],
      comments: 0,
      created_at: "2026-12-14T09:40:35Z",
      url: "https://github.com/microsoft/vscode/issues/353439"
    },
    {
      number: 353436,
      title: "Extension Signature Verification Failed: Python",
      state: "open",
      author: "Kuki755",
      labels: ["info-needed"],
      comments: 1,
      created_at: "2026-12-14T09:28:42Z",
      url: "https://github.com/microsoft/vscode/issues/353436"
    },
    {
      number: 353435,
      title: "Unsaved changes are lost when closing a member editor and the save fails (line longer than record length)",
      state: "open",
      author: "jjpuigg",
      labels: [],
      comments: 0,
      created_at: "2026-12-14T09:28:04Z",
      url: "https://github.com/microsoft/vscode/issues/353435"
    }
  ]
};

const API_BASE_URL = "https://api.github.com/repos";
const ISSUES_LIMIT = 5;
const REQUEST_TIMEOUT_MS = 10_000;

const repositoryName = document.querySelector("#repository-name");
const updatedAt = document.querySelector("#updated-at");
const issueCount = document.querySelector("#issue-count");
const unlabeledCount = document.querySelector("#unlabeled-count");
const commentCount = document.querySelector("#comment-count");
const issuesList = document.querySelector("#issues-list");
const statusMessage = document.querySelector("#status-message");
const refreshButton = document.querySelector("#refresh-button");

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "date inconnue";

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

function createLabelBadge(label, isEmpty = false) {
  const badge = document.createElement("span");
  badge.className = isEmpty ? "label-badge is-empty" : "label-badge";
  badge.textContent = label;
  return badge;
}

function createIssueCard(issue) {
  const card = document.createElement("article");
  card.className = "issue-card";

  const topline = document.createElement("div");
  topline.className = "issue-topline";

  const numberLink = document.createElement("a");
  numberLink.className = "issue-number";
  numberLink.href = issue.url;
  numberLink.target = "_blank";
  numberLink.rel = "noopener";
  numberLink.textContent = `#${issue.number}`;
  topline.append(numberLink);

  const labels = document.createElement("div");
  labels.className = "label-list";
  if (issue.labels.length === 0) {
    labels.append(createLabelBadge("aucun label", true));
  } else {
    issue.labels.forEach((label) => labels.append(createLabelBadge(label)));
  }
  topline.append(labels);

  const title = document.createElement("h3");
  title.className = "issue-title";
  title.textContent = issue.title;

  const meta = document.createElement("div");
  meta.className = "issue-meta";

  const author = document.createElement("span");
  author.textContent = `Par ${issue.author || "auteur inconnu"}`;

  const comments = document.createElement("span");
  comments.textContent = `${issue.comments} commentaire${issue.comments === 1 ? "" : "s"}`;

  const created = document.createElement("time");
  created.dateTime = issue.created_at;
  created.textContent = `Créée le ${formatDate(issue.created_at)}`;

  meta.append(author, comments, created);
  card.append(topline, title, meta);
  return card;
}

function renderIssues(issues, fetchedAt) {
  const fragment = document.createDocumentFragment();
  issues.forEach((issue) => fragment.append(createIssueCard(issue)));

  if (issues.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "Aucune issue ouverte à afficher.";
    fragment.append(emptyState);
  }

  issuesList.replaceChildren(fragment);
  issueCount.textContent = String(issues.length);
  unlabeledCount.textContent = String(issues.filter((issue) => issue.labels.length === 0).length);
  commentCount.textContent = String(issues.reduce((total, issue) => total + issue.comments, 0));
  updatedAt.dateTime = fetchedAt;
  updatedAt.textContent = formatDate(fetchedAt);
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("is-error", isError);
}

function getHttpErrorMessage(status) {
  if (status === 403) {
    return "GitHub a limité ou refusé la requête. Réessayez plus tard.";
  }
  if (status === 404) {
    return "Le dépôt demandé est introuvable ou inaccessible.";
  }
  return `GitHub a répondu avec une erreur HTTP ${status}.`;
}

function normalizeIssue(issue) {
  return {
    number: issue.number,
    title: issue.title,
    state: issue.state,
    author: issue.user?.login ?? "auteur inconnu",
    labels: Array.isArray(issue.labels) ? issue.labels.map((label) => label.name) : [],
    comments: Number.isFinite(issue.comments) ? issue.comments : 0,
    created_at: issue.created_at,
    url: issue.html_url
  };
}

async function fetchLatestIssues() {
  const [owner, repo] = ISSUES_SNAPSHOT.repository.split("/");
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const url = `${API_BASE_URL}/${owner}/${repo}/issues?state=open&sort=created&direction=desc&per_page=30`;

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(getHttpErrorMessage(response.status));
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("La réponse de GitHub n’a pas le format attendu.");
    }

    return data
      .filter((issue) => !issue.pull_request)
      .slice(0, ISSUES_LIMIT)
      .map(normalizeIssue);
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("La requête a dépassé le délai de 10 secondes. Les données affichées sont conservées.");
    }
    if (error instanceof TypeError) {
      throw new Error("Impossible de joindre GitHub. Vérifiez votre connexion Internet.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function refreshIssues() {
  refreshButton.disabled = true;
  showStatus("Actualisation des issues en cours…");

  try {
    const issues = await fetchLatestIssues();
    const fetchedAt = new Date().toISOString();
    renderIssues(issues, fetchedAt);
    showStatus("Les issues ont été actualisées.");
  } catch (error) {
    showStatus(error.message || "Une erreur inattendue empêche l’actualisation.", true);
  } finally {
    refreshButton.disabled = false;
  }
}

repositoryName.textContent = ISSUES_SNAPSHOT.repository;
renderIssues(ISSUES_SNAPSHOT.issues, ISSUES_SNAPSHOT.fetchedAt);
refreshButton.addEventListener("click", refreshIssues);
