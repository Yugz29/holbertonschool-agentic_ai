# 1. L'Audit du Gouffre (Simulateur FinOps)

## Mesure du System Prompt

| Outil | Tokenizer | Caractères | Tokens |
|---|---|---|---|
| OpenAI Tokenizer | GPT-5.x & O1/3 | 332 | **75** |

## Hypothèses

- System Prompt : 75 tokens
- Fichier de code injecté : 15 000 tokens
- Réponse générée : 500 tokens
- Tarifs : 5 $ / 1M tokens en entrée (0,000005 $/token), 15 $ / 1M tokens en sortie (0,000015 $/token)

## Coût d'une exécution

- Entrée : 75 + 15 000 = 15 075 tokens → 15 075 × 0,000005 = 0,075375 $
- Sortie : 500 tokens → 500 × 0,000015 = 0,0075 $

**Coût d'une exécution : 0,082875 $**

## Boucle d'erreur de 10 itérations

L'historique complet est conservé : à l'itération *k*, l'entrée vaut `15 075 + 500 × (k − 1)` tokens. La sortie reste de 500 tokens (0,0075 $). Chaque itération coûte donc 500 × 0,000005 = 0,0025 $ de plus que la précédente.

Comme le demande l'énoncé, seules les réponses sont ajoutées au contexte. Dans une vraie boucle d'erreur, le message d'erreur renvoyé à chaque tour ferait encore grossir l'entrée.

| Itération | Tokens en entrée | Coût entrée | Coût sortie | Coût itération | Coût cumulé |
|---|---|---|---|---|---|
| 1 | 15 075 | 0,075375 $ | 0,0075 $ | 0,082875 $ | 0,082875 $ |
| 2 | 15 575 | 0,077875 $ | 0,0075 $ | 0,085375 $ | 0,168250 $ |
| 3 | 16 075 | 0,080375 $ | 0,0075 $ | 0,087875 $ | 0,256125 $ |
| 4 | 16 575 | 0,082875 $ | 0,0075 $ | 0,090375 $ | 0,346500 $ |
| 5 | 17 075 | 0,085375 $ | 0,0075 $ | 0,092875 $ | 0,439375 $ |
| 6 | 17 575 | 0,087875 $ | 0,0075 $ | 0,095375 $ | 0,534750 $ |
| 7 | 18 075 | 0,090375 $ | 0,0075 $ | 0,097875 $ | 0,632625 $ |
| 8 | 18 575 | 0,092875 $ | 0,0075 $ | 0,100375 $ | 0,733000 $ |
| 9 | 19 075 | 0,095375 $ | 0,0075 $ | 0,102875 $ | 0,835875 $ |
| 10 | 19 575 | 0,097875 $ | 0,0075 $ | 0,105375 $ | **0,941250 $** |
| **Total** | **173 250** | **0,866250 $** | **0,075 $** | **0,941250 $** | |

## Auto-évaluation

**Vérification du calcul.** Les tokens en entrée forment une suite arithmétique de premier terme 15 075 et de raison 500 :

- Entrée totale = 10 × 15 075 + 500 × (0 + 1 + … + 9) = 150 750 + 500 × 45 = **173 250 tokens** → 0,86625 $
- Sortie totale = 10 × 500 = **5 000 tokens** → 0,075 $
- **Total = 0,94125 $**, identique à la somme des 10 lignes du tableau.

Sans conservation de l'historique, 10 exécutions coûteraient 10 × 0,082875 = 0,82875 $. La croissance du contexte ajoute 22 500 tokens d'entrée, soit **0,1125 $ (+13,6 %)**. L'écart grandit avec le nombre d'itérations : le surcoût de l'historique croît avec le carré du nombre d'itérations, et non linéairement.

**Optimisations pour limiter la croissance du contexte :**

1. **Troncature (fenêtre glissante)** : ne renvoyer que la dernière réponse au lieu de tout l'historique. L'entrée plafonne alors à 15 575 tokens dès la 2ᵉ itération, soit 155 250 tokens au total et **0,85125 $** pour 10 itérations.
2. **Résumé** : remplacer les anciennes réponses par un résumé court des erreurs déjà rencontrées.
3. **Réduire la charge fixe** : le fichier de 15 000 tokens représente 87 % de l'entrée de chaque appel. N'envoyer que la méthode concernée par l'erreur est le levier le plus fort.
4. **Cache de prompt** : la partie identique d'un appel à l'autre (prompt + fichier) peut être facturée à tarif réduit chez les fournisseurs qui le proposent.
5. **Limiter la boucle** : arrêter après 2 ou 3 échecs plutôt que de payer 10 itérations pour une erreur qui ne se résout pas.
