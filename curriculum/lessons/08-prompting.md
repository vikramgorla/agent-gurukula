---
n: 8
slug: prompting
title: "Prompt engineering"
part: 1
era: "2020–2024"
hook: "The same model can be brilliant or useless depending on the words you give it. Examples, structure and room to think."
minutes: 25
concepts: [prompt, chat, reasoning]
needs: [7]
ladder: { to: 17, why: "\"Let's think step by step\" was a prompt trick. Reasoning models made it part of the model itself." }
visual:
  kind: compare
  caption: "A vague prompt and a structured one for the same task."
  left:
    title: "Vague"
    lines: ["Summarise this contract."]
  right:
    title: "Structured"
    lines: ["You review contracts for a small business owner.", "<contract>…</contract>", "List: parties, term, fees, termination, anything unusual.", "Quote the clause for each point. Say \"not found\" if absent.", "Answer in plain English, under 150 words."]
sources:
  - { title: "Anthropic, Prompt engineering overview", url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview" }
  - { title: "Wei et al., Chain-of-Thought Prompting Elicits Reasoning (2022)", url: "https://arxiv.org/abs/2201.11903" }
  - { title: "Kojima et al., Large Language Models are Zero-Shot Reasoners (2022)", url: "https://arxiv.org/abs/2205.11916" }
quiz:
  - q: "Few-shot prompting means\u2026"
    a: ["Asking several models", "Including worked examples in the prompt", "Limiting the answer length", "Training on few GPUs"]
    c: 1
    why: "The model copies the pattern from your examples."
  - q: "Why wrap a document in tags like <contract>\u2026</contract>?"
    a: ["It looks nicer", "It separates data from instructions", "It makes the model faster", "Tags are required by the API"]
    c: 1
    why: "Clear separation helps the model, and helps against prompt injection."
  - q: "'Let's think step by step' is an example of\u2026"
    a: ["Chain-of-thought prompting", "Fine-tuning", "Quantization", "Tool calling"]
    c: 0
    why: "Giving room to reason improves hard tasks."
updated: "2026-12-01"
---
## Story
GPT-3's paper showed **few-shot prompting**: put a few worked examples in the prompt and the model copies the pattern. In 2022 Wei and colleagues found **chain-of-thought** prompting, showing the model worked reasoning before the answer, dramatically improved maths and logic. Kojima and colleagues then found that simply adding "Let's think step by step" helped too.

Prompting grew into a craft with stable principles: give the model a role and the audience, be explicit about the task and the format, separate instructions from data (XML-style tags work well with Claude), give examples, and let it think before it answers. These still matter, even as models get better at guessing what you meant.

## Key ideas
- **Be explicit**: task, audience, format, length, what to do when unsure.
- **Few-shot examples** teach the pattern faster than descriptions.
- **Separate data from instructions** with tags, which also helps against prompt injection.
- **Room to think** before answering improves hard tasks.

## See it
A vague prompt next to a structured one for the same contract-review job. Notice everything the second one decides that the first leaves to chance.

## Build it
A reusable prompt template:

```ts
export const reviewPrompt = (contract: string) => `You review contracts for a small business owner.
<contract>
${contract}
</contract>
List the parties, term, fees and termination rules. Quote the clause for each point.
If something is missing, write "not found". Plain English, under 150 words.`;
```

Keep templates in version control and test them with evals (square 16) like any other code.

## Where it breaks
The model only knows what was in its training data and your prompt. Ask about your own documents and it may confidently invent an answer. The next square gives it your documents.
