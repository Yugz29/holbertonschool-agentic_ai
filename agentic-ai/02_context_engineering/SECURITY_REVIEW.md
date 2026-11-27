# 1. Refactoring et Sécurisation Itérative d'une faille d'injection

## Prompt utilisé (Copilot, mode Agent)

```text
#file:src/legacy_auth.js contient une injection SQL : authenticateUser construit la requête par concaténation de email et password, donc une entrée comme "admin@entreprise.com' OR '1'='1" contourne l'authentification.

Corrige uniquement cette faille avec une requête paramétrée :
- La requête SQL utilise des placeholders (?) et les valeurs sont passées séparément : db.query(sql, params).
- Adapte la simulation db.query pour accepter (sql, params) et comparer les paramètres, pas une chaîne SQL concaténée.
- Ne filtre ni n'échappe les caractères en entrée : la sécurité doit venir de la séparation requête / données.
- Garde la signature authenticateUser(email, password) et les objets retournés ({ success: true, user } et { success: false, message }) inchangés.
- Ne modifie pas test_security.js et ne touche à rien d'autre (hors périmètre : hachage du mot de passe).

Vérifie ensuite avec npm run test:security : les deux tests doivent passer.
```

## Vulnérabilité identifiée

`authenticateUser` construisait la requête SQL par concaténation des entrées utilisateur :

```js
const sql = "SELECT * FROM users WHERE email = '" + email + "' AND password = '" + password + "'";
```

Avec l'email `admin@entreprise.com' OR '1'='1`, la requête devient `... WHERE email = 'admin@entreprise.com' OR '1'='1' AND password = 'hack'`. La condition `'1'='1'` est toujours vraie : l'authentification est contournée sans mot de passe valide et un compte `admin` est renvoyé.

## Modifications proposées par l'Agent

Diff : 8 lignes ajoutées, 10 supprimées, uniquement dans `src/legacy_auth.js`.

- **Requête paramétrée** : `"SELECT * FROM users WHERE email = ? AND password = ?"`, avec les valeurs transmises séparément via `db.query(sql, [email, password])`. Les entrées ne font plus partie du texte SQL.
- **Simulation de base adaptée** : `db.query(sql, params)` compare la requête et ses paramètres, au lieu d'une chaîne SQL concaténée. La branche qui simulait la réussite de l'injection a disparu, puisque l'entrée n'atteint plus le SQL.
- **Inchangés** : la signature `authenticateUser(email, password)`, les objets retournés, `test_security.js`. Aucun filtrage ni échappement des entrées.

Points relevés à l'analyse du diff :
- Le commentaire JSDoc indique toujours « (VULNÉRABLE) » : il est devenu faux et devrait être mis à jour.
- L'Agent classe la faille en sévérité *HIGH* ; un contournement d'authentification donnant un accès administrateur relève plutôt de *CRITICAL*.
- Hors périmètre de la tâche : le mot de passe est toujours comparé en clair. Il devrait être haché (bcrypt, argon2).

## Résultats des tests (`npm run test:security`)

| | Test 1 : connexion légitime | Test 2 : injection SQL | Code de retour |
|---|---|---|---|
| Avant correction | ✅ OK | ❌ FAILED : « L'injection SQL a réussi » | 1 |
| Après correction | ✅ OK | ✅ OK | 0 |

Après correction, les deux appels exécutent `SELECT * FROM users WHERE email = ? AND password = ?` : la charge malveillante reste une simple valeur et ne modifie plus la requête. Aucune régression.
