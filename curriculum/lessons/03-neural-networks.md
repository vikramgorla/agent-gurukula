---
n: 3
slug: neural-networks
title: "Neural networks and deep learning"
part: 0
era: "1943–2012"
hook: "Layers of tiny adjustable units, trained by backpropagation, ignored for decades, until GPUs and ImageNet changed everything in 2012."
minutes: 30
concepts: [neural-network, learning]
needs: [2]
visual: neuron
sources:
  - { title: "Rumelhart, Hinton & Williams, Learning representations by back-propagating errors (Nature, 1986)", url: "https://doi.org/10.1038/323533a0" }
  - { title: "Krizhevsky, Sutskever & Hinton, ImageNet Classification with Deep CNNs (2012)", url: "https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html" }
updated: "2026-12-01"
---
## Story
In 1943 Warren McCulloch and Walter Pitts described an artificial neuron. In 1958 Frank Rosenblatt built the **perceptron**, a machine that learned to classify simple images. Then in 1969 Minsky and Papert showed a single layer cannot even learn XOR, and interest collapsed.

The fix was more layers plus a way to train them. In 1986 Rumelhart, Hinton and Williams popularised **backpropagation**: run the network forward, measure the error, and send it backwards through every layer to tell each weight how to change. Yann LeCun's convolutional networks read handwritten cheques in the 1990s, but most researchers still preferred other methods.

In 2012 AlexNet, trained on two gaming GPUs, won the ImageNet competition with a top-5 error of about 15%, far ahead of the runner-up at about 26%. Deep learning took over vision, then speech, then language.

## Key ideas
- A **neuron** computes a weighted sum and passes it through a non-linear activation.
- **Hidden layers** learn intermediate features nobody designed.
- **Backpropagation** is the chain rule applied layer by layer.
- **Scale** (data plus GPUs) turned an old idea into a revolution.

## See it
Train a tiny network on XOR, the problem that once stalled the field. Watch the decision boundary bend as the hidden neurons learn, and compare with a single neuron that never can.

## Build it
One forward pass of a 2-2-1 network:

```ts
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
export function forward(x: [number, number], W1: number[][], b1: number[], W2: number[], b2: number) {
  const h = W1.map((row, j) => sigmoid(row[0]! * x[0] + row[1]! * x[1] + b1[j]!));
  return sigmoid(h[0]! * W2[0]! + h[1]! * W2[1]! + b2);
}
```

Training repeats: forward, compute error, propagate gradients back, update weights.

## Where it breaks
Networks see pixels well, but words are not pixels. The next square turns words into numbers that carry meaning.
