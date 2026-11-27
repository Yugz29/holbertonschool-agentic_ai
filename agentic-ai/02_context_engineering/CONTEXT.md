# 0. Le Défi du Contexte Implicite et de l'Architecture

## Prompt utilisé (Copilot Chat)

```text
En te basant uniquement sur #file:src/repositories/user.repository.js et #file:src/services/user.service.js, crée src/services/export.service.js.

Le service expose une méthode async exportUserProfile(email, format) qui renvoie le profil utilisateur sérialisé en "json" ou "csv".

Contraintes :
- Reproduis exactement le pattern existant : require du repository singleton, classe, méthodes async, export avec module.exports = new ExportService().
- Utilise uniquement les méthodes existantes du repository (findByEmail). N'en invente aucune et ne modifie pas le repository.
- Gère les erreurs comme UserService : throw new Error("message en français"), sans try/catch. Lève une erreur si l'utilisateur est introuvable ou si le format n'est pas supporté.
- Aucune dépendance externe.
```

## Fichiers fournis comme contexte

- `src/repositories/user.repository.js`
- `src/services/user.service.js`

## Service généré

- Nom : `ExportService`, méthode `exportUserProfile(email, format)`
- Chemin : `src/services/export.service.js`

## Architecture existante reprise par l'IA

- **Accès au repository** : `require('../repositories/user.repository')`, qui fournit une instance unique du repository, puis appel direct à `userRepository.findByEmail(email)`. Aucune méthode n'est inventée et le repository n'est pas modifié.
- **Structure du service** : une classe avec une méthode `async`, exportée sous forme d'instance avec `module.exports = new ExportService()`.
- **Gestion des exceptions** : vérification du résultat `null`, puis `throw new Error(...)` avec un message en français, sans `try/catch`. Le message « Utilisateur introuvable dans le système » est repris mot pour mot de `UserService`, et une erreur « Format non supporté » est ajoutée.
- **Aucune dépendance externe** : JSON via `JSON.stringify`. Le CSV est construit à la main, avec un échappement des virgules, guillemets et retours à la ligne que le prompt ne demandait pas.

Vérification : export JSON, export CSV, utilisateur introuvable et format non supporté testés avec Node, tous conformes.
