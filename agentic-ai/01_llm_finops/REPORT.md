# Agentic - Fondations LLM & FinOps

## 0. La Confrontation des Modèles (Analyse de la dette sémantique)

### Demande technique volontairement floue

> Ecris un script pour scrapper une page web et sauvegarder les données.


### Modèles testés

| Rôle | Outil | Conditions du test |
|---|---|---|
| Généraliste | ChatGPT, mode Auto (modèle non affiché) | Conversation temporaire, sans mémoire ni instructions personnalisées |
| Spécialisé code | Codex, modèle `gpt-6-luna` (raisonnement *medium*) | Session neuve dans un dossier vide, prompt envoyé seul |

### Différences observées

Les deux modèles convergent sur la même base : **Python + `requests` + BeautifulSoup**, avec `https://example.com` comme cible par défaut.

Ils divergent ensuite dans leur manière de combler le manque de contexte :

| | ChatGPT (généraliste) | Codex (spécialisé code) |
|---|---|---|
| Forme de la réponse | Extrait de code dans le chat, suivi d'une liste d'options | Explore d'abord le dossier, puis livre un mini-projet : `scraper.py`, `requirements.txt`, `README.md` |
| Données extraites | Suppose une page faite de blocs `<article>` contenant `<h2>`, `<p>`, `<a>` | Extrait « tout » : titre, description, titres, texte, liens, tableaux |
| Sauvegarde | JSON **et** CSV, via `pandas` | JSON seul |
| Paramétrage | URL et noms de fichiers codés en dur | URL et fichier de sortie passés en arguments (`argparse`) |
| Gestion des erreurs | Erreurs réseau seulement : message affiché, liste vide renvoyée | Erreurs réseau, fichier et valeur : message sur la sortie d'erreur, code de retour 1 |
| Liens | `href` relatifs laissés tels quels | Reconstruits en URL absolues (`urljoin`) |
| User-Agent | `Mozilla/5.0` (se fait passer pour un navigateur) | `SimplePageScraper/1.0 (+personal research)` |
| Conformité | Rien | `robots.txt` et conditions d'utilisation mentionnés dans le README |

Résultat de l'exécution réelle des deux scripts (27/11/2026) :

| Cas testé | ChatGPT | Codex |
|---|---|---|
| `https://example.com` | « Aucune donnée à sauvegarder. », aucun fichier créé, code retour **0** | `donnees.json` créé (titre + paragraphe ; titres, liens et tableaux vides), code retour 0 |
| Domaine inexistant | Erreur affichée, code retour **0** | Erreur sur la sortie d'erreur, code retour **1** |

### Problèmes et choix arbitraires identifiés

1. **Structure de page inventée (ChatGPT).** Le script cherche des `<article>` que la page cible ne contient pas : lancé tel quel, il ne produit rien. Le modèle a rempli le vide avec la structure HTML la plus fréquente dans ses données d'entraînement.
2. **Échec silencieux (ChatGPT).** Une page vide et un domaine inexistant renvoient tous les deux le code 0. Un `cron` ou un pipeline CI ne détecterait jamais la panne.
3. **Dépendance non adaptée (ChatGPT).** `pandas` est installé uniquement pour écrire un CSV, ce que le module standard `csv` fait déjà ; la double sauvegarde JSON + CSV n'a pas été demandée.
4. **Usurpation d'identité de navigateur (ChatGPT).** L'en-tête `User-Agent: Mozilla/5.0` sert à contourner les protections anti-robots, ce qui peut enfreindre les conditions d'utilisation du site.
5. **Intention inventée (Codex).** L'en-tête annonce « personal research » à chaque site visité, un usage que l'utilisateur n'a jamais indiqué, et sans contact après le `+`.
6. **Périmètre décidé à la place de l'utilisateur (Codex).** Faute de savoir quelles données comptent, il extrait tout : c'est un autre arbitraire, pas une réponse au besoin.
7. **Conformité déléguée (Codex).** `robots.txt` est cité dans le README mais jamais vérifié par le code ; il n'y a aucune limite de taille ni vérification du type de contenu, aucune nouvelle tentative, et le fichier de sortie est écrasé à chaque exécution.
8. **Connaissance périmée (les deux).** La page `example.com` actuelle ne contient plus de `<h1>` ni de lien : les deux scripts ont été écrits pour la version dont les modèles se souviennent. Cette page indique d'ailleurs elle-même qu'il faut éviter de s'en servir pour des tests.

### Auto-évaluation

Aucune librairie n'a été inventée : les erreurs relevées sont des **hypothèses d'architecture arbitraires**. ChatGPT a inventé la structure de la page (des `<article>` absents de la cible) et ajouté `pandas`, une dépendance inutile. Codex a décidé seul du périmètre des données et a attribué une intention (« personal research ») à l'utilisateur dans chaque requête envoyée. Ni l'un ni l'autre ne vérifie `robots.txt` ni ne limite la charge envoyée au site. Un prompt flou est dangereux en production parce que le modèle ne signale pas ce qu'il ne sait pas : il comble chaque trou par la réponse la plus probable et livre un code qui *semble* fonctionner. ChatGPT renvoie un succès alors qu'il n'a rien sauvegardé. Codex, plus soigné, inspire une confiance qu'il ne mérite pas entièrement. Les deux ne demandent l'URL qu'après avoir livré un code bâti sur des suppositions. Chaque choix non spécifié devient une dette sémantique : du code à relire, corriger ou réécrire, et des tokens payés pour une réponse qui ne correspond pas au besoin.
