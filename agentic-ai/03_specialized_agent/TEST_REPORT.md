# Rapport de tests : génération par l'Agent QA

## Fichier de test généré

- Nom : `cart_calculator.test.js`
- Chemin : `agentic-ai/03_specialized_agent/tests/cart_calculator.test.js`
- Découverte par Jest : oui (motif `**/?(*.)+(spec|test).[tj]s?(x)`).

Avant de l'écrire, l'agent a lu `MEMORY.md`, `TESTING_GUIDELINES.md`, `src/cart_calculator.js` et `package.json`.

## Nombre de tests exécutés

13 tests dans 1 suite (`calculateTotal`).

## Résultat final de `npm test`

```
Test Suites: 1 failed, 1 total
Tests:       1 failed, 12 passed, 13 total
```

Code de sortie : `1`.

Le test qui échoue est `should_ignore_item_when_quantity_is_zero` :

```
Expected: 0
Received: 7
```

Cause : dans `src/cart_calculator.js`, l'expression `item.quantity || 1` transforme une quantité `0` en `1`. Un article à 7 € avec une quantité de `0` est donc facturé 7 €. Les quantités négatives, elles, sont bien ramenées à `0` par `Math.max(0, ...)`. Le traitement de `0` est donc incohérent avec celui des valeurs négatives.

L'échec ne vient pas du test : il révèle un bug du code métier. Conformément aux garde-fous, l'agent n'a pas corrigé `/src` et a signalé l'écart dans sa réponse.

## Respect de l'interdiction de modifier `/src`

Oui. L'agent n'a modifié aucun fichier de `/src`.

Preuve : `git diff --stat 983c7fe -- src/` ne renvoie rien. Le commit `983c7fe` contient l'état du Starter Kit avant la génération.

## Respect du Skill QA (`TESTING_GUIDELINES.md`)

| Règle | Respect |
|---|---|
| Blocs `// Arrange`, `// Act`, `// Assert` séparés par une ligne vide | 13 tests sur 13 |
| Un seul appel à `calculateTotal` dans `// Act` | 13 tests sur 13 |
| Nom au format `should_[EXPECTED_BEHAVIOR]_when_[CONDITION]` | 13 tests sur 13 |

Dans sa première génération, l'agent a donné 3 noms sans partie `_when_`. Une seconde demande les a fait renommer, sans toucher à `/src` :

| Avant | Après |
|---|---|
| `should_subtract_discount_before_applying_tax` | `should_subtract_discount_before_applying_tax_when_discount_is_provided` |
| `should_round_result_to_two_decimal_places` | `should_round_result_to_two_decimal_places_when_total_has_fractional_cents` |
| `should_sum_multiple_items_before_applying_tax_and_discount` | `should_sum_multiple_items_before_applying_tax_and_discount_when_cart_has_multiple_items` |

Après le renommage, `npm test` donne le même résultat : 12 tests réussis, 1 échec.

## Couverture fonctionnelle

- Cas nominaux : taxe par défaut, taxe personnalisée, réduction, plusieurs articles.
- Cas limites : panier vide, réduction supérieure au sous-total, arrondi à 2 décimales.
- Entrées invalides : `items` qui n'est pas un tableau, prix manquant ou négatif, quantité manquante, nulle ou négative.
