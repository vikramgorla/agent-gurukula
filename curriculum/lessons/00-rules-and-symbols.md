---
n: 0
slug: rules-and-symbols
title: "Rules and symbols"
part: 0
era: "1956–1980s"
hook: "Can a machine think if we write down every rule? The first AI tried, and a chatbot from 1966 still fools people today."
minutes: 20
concepts: [rules, chat]
needs: []
ladder: { to: 19, why: "ELIZA was the first chat interface. Leap ahead to see how today's streaming chat works." }
visual: eliza
sources:
  - { title: "McCarthy et al., A Proposal for the Dartmouth Summer Research Project on AI (1955)", url: "http://jmc.stanford.edu/articles/dartmouth/dartmouth.pdf" }
  - { title: "Weizenbaum, ELIZA (Communications of the ACM, 1966)", url: "https://dl.acm.org/doi/10.1145/365153.365168" }
quiz:
  - q: "What did ELIZA's DOCTOR script actually do?"
    a: ["Matched patterns and filled templates", "Understood emotions with a neural network", "Searched a medical database", "Learned from each conversation"]
    c: 0
    why: "It matched phrases like 'I feel X' and echoed them back. No understanding, yet people confided in it."
  - q: "Why did expert systems struggle?"
    a: ["Computers were too fast", "Rules were brittle and costly to maintain", "They needed GPUs", "They could only speak French"]
    c: 1
    why: "Rules cover only what their authors foresaw, and maintaining thousands of them was expensive."
  - q: "The 1955 Dartmouth proposal is famous for\u2026"
    a: ["Inventing the transistor", "Coining the term 'artificial intelligence'", "Building the first chatbot", "Training the first neural network"]
    c: 1
    why: "McCarthy, Minsky, Rochester and Shannon named the field in that proposal."
updated: "2026-12-01"
---
## Story
In the summer of 1956 a small group met at Dartmouth College around a bold proposal written the year before by John McCarthy, Marvin Minsky, Nathaniel Rochester and Claude Shannon: that every feature of intelligence "can in principle be so precisely described that a machine can be made to simulate it." That proposal gave the field its name, artificial intelligence.

For thirty years the main approach was **symbolic**: write the knowledge down as rules and let the computer apply them. In 1966 Joseph Weizenbaum at MIT published ELIZA. Its famous DOCTOR script imitated a therapist by matching patterns like "I feel X" and answering "Why do you feel X?". It understood nothing, yet people confided in it, which troubled Weizenbaum deeply.

The 1970s and 80s brought **expert systems**: MYCIN suggested treatments for blood infections, and DEC's XCON configured computer orders using thousands of rules. They worked inside narrow walls, were expensive to maintain, and broke on anything their authors had not foreseen. Hype outran results, funding collapsed, and the field went through its "AI winters."

## Key ideas
- **Symbolic AI** represents knowledge as explicit rules and symbols a person can read.
- **Pattern matching** (ELIZA) can feel intelligent without any understanding: a lesson every chatbot designer relearns.
- **Expert systems** captured specialist knowledge as if-then rules and inference engines.
- **Brittleness**: rules cover only what their authors imagined.

## See it
Talk to a tiny ELIZA. Every reply comes from a handful of patterns you can read beside the chat, so you can watch the trick being performed.

## Build it
An ELIZA is a list of patterns and templates. The whole engine fits in a few lines:

```ts
const rules: [RegExp, string][] = [
  [/i feel (.*)/i, "Why do you feel $1?"],
  [/i am (.*)/i, "How long have you been $1?"],
  [/because (.*)/i, "Is that the real reason?"],
  [/(.*)/, "Please, tell me more."],
];
export function eliza(input: string) {
  for (const [re, reply] of rules) {
    const m = input.match(re);
    if (m) return reply.replace("$1", m[1] ?? "");
  }
}
```

Add a rule that swaps pronouns ("my" becomes "your") and notice how quickly the rules multiply.

## Where it breaks
Rules cannot learn. Every new situation needs a person to write a new rule, and the rules start contradicting each other. The next square asks: what if knowledge could be uncertain, and machines could reason with "partly true"?
