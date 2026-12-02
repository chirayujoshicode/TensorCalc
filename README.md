# TensorCalc — The ML Engineer's Calculator

A full-featured calculator built for machine learning engineers. It combines an
exact symbolic/numeric engine with an AI solver that understands ML math —
gradient derivations, tensor shapes, FLOPs/VRAM estimation, experiment
statistics, and more.

Built with [Lovable](https://lovable.dev).

---

## Features

### 1. AI Solver (default tab)

Ask ML math questions in plain English and get streamed, step-by-step answers.

**Modes:**

| Mode | What it does |
| --- | --- |
| Math solver | Step-by-step symbolic/numeric solutions (gradient descent steps, integrals, optimization) |
| Gradient deriver | Derives gradients/backprop for loss functions with full matrix calculus |
| Shapes & params | Traces tensor shapes and parameter counts through a network architecture |
| Compute & VRAM | Estimates FLOPs, GPU-hours, and memory for training runs |
| Experiment stats | Significance tests, confidence intervals, sample-size questions |
| Concept explainer | Explains ML math concepts with numeric examples |

**Configurable model & thinking depth** — pick the LLM and reasoning effort
per question (persisted in your browser):

- **OpenAI** — GPT-6.1 Sol (default), GPT-6.2 Sol, GPT-6 Luna, GPT-5.5
- **Google** — Gemini 4 Argon
- **Anthropic** — Claude Opus 5.5, Claude Sonnet 5, Claude Haiku 4.5
- Thinking depth: **low / medium / high**

### 2. Scientific

Free-form expression evaluator (powered by [mathjs](https://mathjs.org)) with a
keypad and history.

- Variables (`x = 3`), `ans` reuse, complex numbers, units
- Symbolic: `derivative('x^3','x')`, `simplify(...)`
- Matrices: `[1,2;3,4]`, `inv`, `eigs`, `norm`, `det`
- Special functions: `gamma`, `erf`, `factorial`, `nCr`
- `log` = base 10, `ln` = natural log

### 3. Matrix

Two-matrix workbench: `A × B`, `A + B`, `A − B`, Hadamard product, transpose,
inverse, pseudo-inverse, determinant, trace, Frobenius norm, eigenvalues /
eigenvectors, LU and QR decompositions.

### 4. Statistics

Paste a dataset (comma-separated) and get: n, sum, mean, median, mode, sample
& population variance/std, min/max, quartiles, MAD, L1/L2 norms, z-scores,
min-max scaling. Add a second series for Pearson correlation, dot product,
cosine similarity, and Euclidean distance.

### 5. Activations

Apply every common activation to a vector at once: sigmoid, tanh, ReLU,
Leaky ReLU, GELU, Swish/SiLU, Softplus, softmax (with adjustable temperature),
log-softmax, and softmax entropy in bits.

### 6. Loss

Compare true values vs. predictions: MSE, RMSE, MAE, Huber (δ=1), R², binary
cross-entropy, categorical cross-entropy, and KL divergence.

### 7. Metrics

Confusion-matrix metrics from TP/FP/FN/TN: accuracy, precision, recall, F1,
specificity, MCC — plus learning-rate schedules (exponential decay and cosine
annealing) computed at any step.

---

## Tech Stack

- **Framework:** [TanStack Start](https://tanstack.com/start) v1 (React 19, SSR, file-based routing)
- **Build:** Vite 7, deployed to an edge runtime (Cloudflare Workers / workerd)
- **Math engine:** [mathjs](https://mathjs.org) + custom ML helpers (`src/lib/mlmath.ts`)
- **AI:** [Lovable AI Gateway](https://docs.lovable.dev/features/ai) via the Vercel AI SDK (`ai`, `@ai-sdk/openai`, `@ai-sdk/google`, `@ai-sdk/anthropic`)
- **Styling:** Tailwind CSS v4 + shadcn/ui tokens
- **Tests:** Vitest + Testing Library

## Project Structure

```text
src/
├── routes/
│   ├── __root.tsx          # App shell (fonts, theme, error capture)
│   ├── index.tsx           # The calculator UI — all 7 tabs
│   └── api/solve.ts        # POST /api/solve — streams AI solver answers
├── lib/
│   ├── mlmath.ts           # ML math helpers (activations, losses, metrics)
│   └── ai/
│       ├── models.ts       # Model catalog, default model, effort levels
│       ├── solve.server.ts # Provider routing + streaming (server-only)
│       └── run-id.server.ts
├── test/
│   ├── mlmath.test.ts      # Unit tests for the ML math helpers
│   └── app-routing.test.tsx
└── styles.css              # Tailwind v4 theme tokens
```

## Getting Started

```sh
git clone <your-repo-url>
cd tensor-tinker-math
npm install        # or: bun install
npm run dev        # starts the dev server
```

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `LOVABLE_API_KEY` | Only for the AI Solver tab | Authenticates requests to the Lovable AI Gateway |

The Scientific, Matrix, Statistics, Activations, Loss, and Metrics tabs run
entirely in the browser and need **no** API key. Without `LOVABLE_API_KEY`,
`POST /api/solve` returns an error and the AI Solver tab shows it inline.

When running inside Lovable, the key is provisioned automatically. For a
self-hosted deployment, create a key in your Lovable workspace and set it in
your hosting provider's environment.

### Scripts

```sh
npm run dev        # dev server
npm run build      # production build
npm run test       # run Vitest suites
```

## How the AI Solver works

1. The UI posts `{ prompt, mode, model, effort }` to `/api/solve`.
2. The server route picks the provider from the model id prefix
   (`openai/`, `google/`, `anthropic/`) and builds the right client:
   - OpenAI → Responses API with `reasoningEffort`
   - Google → OpenAI-compatible endpoint
   - Anthropic → extended thinking (budget tokens or adaptive effort)
3. The answer streams back as plain text; errors are appended after an
   `[[ERROR]]` marker so the UI can render them separately.

To add a model, append an entry to `MODELS` in `src/lib/ai/models.ts` — the
dropdown, persistence, and server routing pick it up automatically.

## Testing

```sh
npm run test
```

Covers the ML math helpers (softmax, losses, metrics, parsers) and app
routing. Add tests next to `src/test/` when you change numeric rules.

## Deployment

The app builds to an edge bundle. Inside Lovable, click **Publish**. Outside
Lovable, run `npm run build` and deploy the output to any workerd-compatible
host, remembering to set `LOVABLE_API_KEY` if you want the AI Solver.

## License

This code is yours — push it to GitHub and use it however you like.
