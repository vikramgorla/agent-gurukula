---
n: 2
slug: machine-learning
title: "Machine learning"
part: 0
era: "1959–2000s"
hook: "Stop writing rules. Show the machine examples and let it find the rule itself by shrinking its own mistakes."
minutes: 25
concepts: [learning, probability]
needs: [1]
visual: linefit
sources:
  - { title: "Samuel, Some Studies in Machine Learning Using the Game of Checkers (1959)", url: "https://doi.org/10.1147/rd.33.0210" }
  - { title: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course" }
quiz:
  - q: "What does gradient descent do?"
    a: ["Adds more data", "Nudges parameters to reduce the loss", "Draws the decision boundary by hand", "Removes outliers"]
    c: 1
    why: "Measure the error, step the parameters downhill, repeat."
  - q: "A learning rate that is too large will\u2026"
    a: ["Train faster and better", "Overshoot and can diverge", "Never change the weights", "Make the model smaller"]
    c: 1
    why: "Big steps jump past the minimum; try it in the line-fitting visual."
  - q: "Overfitting means the model\u2026"
    a: ["Is too simple", "Memorised the training data instead of the pattern", "Has no parameters", "Runs out of memory"]
    c: 1
    why: "Always check on held-out data the model never saw."
updated: "2026-12-01"
---
## Story
In 1959 Arthur Samuel at IBM described a checkers program that improved by playing against itself, and used the phrase **machine learning** for "the field of study that gives computers the ability to learn without being explicitly programmed." The idea flips programming around: instead of writing the rule, you provide examples of inputs and correct outputs, and an algorithm searches for a rule that fits.

The workhorse is **gradient descent**. Start with a guess, measure how wrong it is with a loss function, nudge the parameters in the direction that reduces the loss, repeat. From the 1990s to the 2010s this powered spam filters, credit scoring, recommendation engines and search ranking, usually with features that people still designed by hand.

## Key ideas
- **Training data** of inputs and labels replaces hand-written rules.
- **Loss** measures how wrong the model is; **gradient descent** reduces it step by step.
- **Learning rate**: too small is slow, too large overshoots and diverges.
- **Overfitting**: memorising the training set instead of the pattern. Always test on held-out data.

## See it
Drag the points. A line learns to fit them live, one gradient step at a time. Push the learning rate too high and watch it explode.

## Build it
Fitting y = w·x + b with gradient descent:

```ts
export function fit(xs: number[], ys: number[], lr = 0.01, steps = 1000) {
  let w = 0, b = 0;
  for (let s = 0; s < steps; s++) {
    let dw = 0, db = 0;
    xs.forEach((x, i) => { const err = w * x + b - ys[i]!; dw += err * x; db += err; });
    w -= (lr * dw) / xs.length;
    b -= (lr * db) / xs.length;
  }
  return { w, b };
}
```

## Where it breaks
A straight line, or any model with hand-picked features, cannot see a face in pixels. The next square lets the model learn its own features.
