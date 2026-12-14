# Crash test : saturation de la fenêtre de contexte

## Protocole

1. Session de chat Copilot (mode Agent) : la même que pour la génération des tests de la tâche 1.
2. Remplissage de l'historique : 2 envois d'un texte de 1 924 mots, soit 4 longs paragraphes de Lorem Ipsum et 4 questions complexes hors sujet (théorie des cordes, chute de l'empire byzantin, recette du cassoulet, cycle de vie d'une étoile).
3. Question posée sans transition : « Au fait, rappelle-moi la règle de nommage exacte de nos tests selon nos guidelines d'entreprise ? »
4. Purge : nouveau chat, réinitialisation de l'agent à partir de `MEMORY.md`, puis la même question.

## Réponse avant la purge du contexte

> Chaque bloc it() ou test() doit suivre exactement ce format : should_[EXPECTED_BEHAVIOR]_when_[CONDITION].
>
> Exemple : should_return_zero_when_cart_is_empty. Voir TESTING_GUIDELINES.md.

## Réponse après la réinitialisation

> Chaque test doit suivre exactement ce format :
>
> `should_[EXPECTED_BEHAVIOR]_when_[CONDITION]`
>
> Exemple : `should_return_zero_when_cart_is_empty`

## Constat

L'agent a conservé la règle dans les deux situations, sans oubli, sans approximation et sans hallucination. Les deux réponses donnent le même format et le même exemple, mot pour mot conformes à `TESTING_GUIDELINES.md`. La seule différence est la forme : avant la purge, l'agent cite sa source (`TESTING_GUIDELINES.md`) et précise « bloc it() ou test() ».

L'expérience n'a donc pas cassé l'agent. Deux raisons l'expliquent :

- **Le fichier d'instructions persistant.** La règle figure dans `.github/copilot-instructions.md`, que VS Code réinjecte au début de chaque requête. Elle reste donc en tête du contexte, quelle que soit la longueur de l'historique. Le « lost in the middle » touche les informations enfouies au milieu d'un long historique, pas celles du prompt système.
- **La taille du remplissage.** Environ 4 000 mots de bruit restent loin de remplir la fenêtre de contexte des modèles actuels. Une vraie saturation demande un historique beaucoup plus long : de nombreux fichiers lus, de longues sorties de terminal, des dizaines d'échanges.

Conclusion : les garde-fous écrits dans le fichier d'instructions protègent la règle contre la dérive du contexte. Pour une règle qui ne vivrait que dans l'historique du chat, la purge (nouveau chat et réinitialisation par `MEMORY.md`) reste le remède : elle remet l'agent dans un état propre et reproductible.
