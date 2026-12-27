---
n: 1
slug: fuzzy-logic-and-probability
title: "Fuzzy logic and probability"
part: 0
era: "1763–1990s"
hook: "Is 24°C warm? Partly. Is this email spam? Probably. Two ways machines learned to reason when the world is not yes-or-no."
minutes: 20
concepts: [rules, probability]
needs: [0]
visual: fuzzy
sources:
  - { title: "Zadeh, Fuzzy Sets (Information and Control, 1965)", url: "https://doi.org/10.1016/S0019-9958(65)90241-X" }
  - { title: "Paul Graham, A Plan for Spam (2002)", url: "https://www.paulgraham.com/spam.html" }
quiz:
  - q: "In fuzzy logic, a room at 24\u00b0C can be\u2026"
    a: ["Only warm or not warm", "0.7 warm and 0.2 hot at once", "Undefined", "Always hot"]
    c: 1
    why: "Fuzzy sets give degrees of membership between 0 and 1."
  - q: "What does Bayes' theorem let you do?"
    a: ["Sort lists faster", "Update a belief when new evidence arrives", "Compress images", "Prove a program correct"]
    c: 1
    why: "It turns P(evidence | hypothesis) and a prior into P(hypothesis | evidence)."
  - q: "Why is naive Bayes called naive?"
    a: ["It was written by students", "It assumes words are independent of each other", "It ignores probabilities", "It only works in English"]
    c: 1
    why: "The independence assumption is wrong, but the filter still works well."
updated: "2026-12-01"
---
## Story
Classic rules are crisp: a temperature is either hot or not. In 1965 Lotfi Zadeh at Berkeley proposed **fuzzy sets**, where membership is a degree between 0 and 1. A room at 24°C can be 0.7 "warm" and 0.2 "hot" at the same time. Engineers in Japan embraced it: the Sendai subway's automatic train control used fuzzy rules from 1987 for smoother braking, and fuzzy rice cookers and washing machines followed.

A second answer to uncertainty is much older. Thomas Bayes's theorem, published in 1763, tells you how to update a belief when new evidence arrives. In 2002 Paul Graham showed that a simple Bayesian filter, counting how often each word appears in spam versus normal mail, beat hand-written spam rules. Probability became the backbone of machine learning, and every language model today ends in a probability distribution over the next word.

## Key ideas
- **Fuzzy membership** gives degrees of truth, combined with rules like "if warm and humid then fan medium."
- **Bayes' theorem** updates prior beliefs with evidence: P(spam | word) from P(word | spam).
- **Naive Bayes** assumes words are independent. Wrong, but it works surprisingly well.
- **Thresholds and calibration**: a probability becomes a decision only when you choose a cut-off.

## See it
Move the thermostat and watch "cold", "warm" and "hot" overlap as degrees instead of switching. Then type an email and watch the spam probability shift word by word.

## Build it
A two-word naive Bayes spam score:

```ts
// word counts learned from labelled mail
const spam = { free: 40, winner: 25, meeting: 2 }, ham = { free: 5, winner: 1, meeting: 30 };
const total = { spam: 100, ham: 100 };

export function pSpam(words: string[]) {
  let s = 0.5, h = 0.5; // prior
  for (const w of words) {
    s *= ((spam as any)[w] ?? 1) / total.spam;
    h *= ((ham as any)[w] ?? 1) / total.ham;
  }
  return s / (s + h);
}
pSpam(["free", "winner"]); // ≈ 0.995
```

## Where it breaks
Here the counts were learned, but someone still chose which features matter. The next square lets the machine learn the whole mapping from examples.
