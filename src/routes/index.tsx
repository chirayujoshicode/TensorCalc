import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { create, all } from "mathjs";
import * as M from "@/lib/mlmath";
import { MODELS, DEFAULT_MODEL, EFFORTS } from "@/lib/ai/models";

const math = create(all!, {});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TensorCalc — ML Engineer's Calculator" },
      { name: "description", content: "Scientific, linear algebra, statistics and ML calculator: activations, losses, metrics, softmax." },
      { property: "og:title", content: "TensorCalc — ML Engineer's Calculator" },
      { property: "og:description", content: "Every formula an ML engineer reaches for, in one calculator." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const fmt = (v: unknown): string => {
  try {
    if (typeof v === "number") return Number.isInteger(v) ? String(v) : v.toPrecision(8).replace(/\.?0+$/, "");
    if (Array.isArray(v)) return JSON.stringify(v.map((x) => (Array.isArray(x) ? x.map((y) => +(+y).toPrecision(6)) : typeof x === "number" ? +x.toPrecision(6) : x)));
    return math.format(v as never, { precision: 8 });
  } catch { return String(v); }
};

const TABS = ["AI Solver", "Scientific", "Matrix", "Statistics", "Activations", "Loss", "Metrics"] as const;
type Tab = (typeof TABS)[number];

function Index() {
  const [tab, setTab] = useState<Tab>("AI Solver");
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <header className="mb-8">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">∇ f(x) · W·x + b</p>
        <h1 className="mt-2 text-4xl font-bold md:text-5xl">Tensor<span className="text-primary">Calc</span></h1>
        <p className="mt-2 text-muted-foreground">The calculator for machine learning engineers.</p>
      </header>
      <nav className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-md border px-4 py-2 font-mono text-sm transition-colors ${tab === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"}`}>
            {t}
          </button>
        ))}
      </nav>
      <section className="rounded-xl border border-border bg-card p-5 shadow-2xl md:p-7">
        {tab === "AI Solver" && <AISolver />}
        {tab === "Scientific" && <Scientific />}
        {tab === "Matrix" && <Matrix />}
        {tab === "Statistics" && <Stats />}
        {tab === "Activations" && <Activations />}
        {tab === "Loss" && <Loss />}
        {tab === "Metrics" && <Metrics />}
      </section>
    </main>
  );
}

const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm text-foreground outline-none focus:border-ring";
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1 block font-mono text-xs uppercase tracking-wider text-muted-foreground">{label}</span>{children}</label>;
}
function Results({ rows }: { rows: [string, unknown][] | string }) {
  if (typeof rows === "string") return <p className="mt-4 font-mono text-sm text-destructive">{rows}</p>;
  return (
    <div className="mt-5 grid gap-2 sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="rounded-md border border-border bg-background px-3 py-2">
          <div className="font-mono text-xs text-muted-foreground">{k}</div>
          <div className="break-all font-mono text-primary">{fmt(v)}</div>
        </div>
      ))}
    </div>
  );
}
const safe = (f: () => [string, unknown][]): [string, unknown][] | string => { try { return f(); } catch (e) { return (e as Error).message; } };

const KEYS = ["7","8","9","/","sin(","cos(","tan(","4","5","6","*","log(","ln(","sqrt(","1","2","3","-","^","exp(","abs(","0",".","(",")","+","pi","e","!","%","factorial(","nCr("];
function Scientific() {
  const [expr, setExpr] = useState("");
  const [hist, setHist] = useState<{ e: string; r: string }[]>([]);
  const [scope] = useState<Record<string, unknown>>({});
  const run = () => {
    if (!expr.trim()) return;
    let r: string;
    try {
      const src = expr.replace(/\blog\(/g, "log10(").replace(/\bln\(/g, "log(").replace(/nCr\(/g, "combinations(");
      const val = math.evaluate(src, scope);
      scope["ans"] = val;
      r = fmt(val);
    } catch (e) { r = "Error: " + (e as Error).message; }
    setHist((h) => [{ e: expr, r }, ...h].slice(0, 30));
  };
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_280px]">
      <div>
        <input className={`${inputCls} py-4 text-lg`} value={expr} onChange={(e) => setExpr(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run()} placeholder="e.g. x = 3; derivative('x^2', 'x'); det([1,2;3,4])" />
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-7">
          {KEYS.map((k) => (
            <button key={k} onClick={() => setExpr((s) => s + k)} className="rounded-md bg-secondary py-3 font-mono text-xs text-secondary-foreground hover:bg-muted sm:text-sm">{k === "factorial(" ? "fact" : k.replace("(", "") || "("}</button>
          ))}
          <button onClick={() => setExpr((s) => s.slice(0, -1))} className="rounded-md bg-secondary py-3 font-mono text-sm">⌫</button>
          <button onClick={() => setExpr("")} className="rounded-md bg-destructive py-3 font-mono text-sm text-destructive-foreground">C</button>
          <button onClick={run} className="col-span-2 rounded-md bg-primary py-3 font-mono font-bold text-primary-foreground">=</button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Supports variables, complex numbers, units, <code>derivative('x^3','x')</code>, <code>simplify</code>, matrices <code>[1,2;3,4]</code>, <code>inv</code>, <code>eigs</code>, <code>norm</code>, <code>gamma</code>, <code>erf</code>, and more. <code>log</code> = base 10, <code>ln</code> = natural.</p>
      </div>
      <div className="max-h-96 overflow-auto rounded-md border border-border bg-background p-3">
        <div className="mb-2 font-mono text-xs uppercase text-muted-foreground">History</div>
        {hist.length === 0 && <p className="text-sm text-muted-foreground">Nothing yet.</p>}
        {hist.map((h, i) => (
          <button key={i} onClick={() => setExpr(h.e)} className="block w-full border-b border-border py-2 text-left font-mono text-xs">
            <div className="text-muted-foreground">{h.e}</div><div className="break-all text-primary">= {h.r}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Matrix() {
  const [a, setA] = useState("2 1\n1 3");
  const [b, setB] = useState("1 0\n0 1");
  const [out, setOut] = useState<[string, unknown][] | string>([]);
  const A = () => M.parseMat(a), B = () => M.parseMat(b);
  const ops: [string, () => [string, unknown][]][] = [
    ["A × B", () => [["A × B", math.multiply(A(), B())]]],
    ["A + B", () => [["A + B", math.add(A(), B())]]],
    ["A − B", () => [["A − B", math.subtract(A(), B())]]],
    ["A ⊙ B", () => [["Hadamard", math.dotMultiply(A(), B())]]],
    ["Aᵀ", () => [["Aᵀ", math.transpose(A())]]],
    ["A⁻¹", () => [["A⁻¹", math.inv(A())]]],
    ["det, trace, rank", () => [["det(A)", math.det(A())], ["trace(A)", math.trace(A())], ["Frobenius ‖A‖", math.norm(A(), "fro")], ["shape", math.size(A())]]],
    ["Eigen", () => { const r = math.eigs(A()); return [["eigenvalues", r.values], ["eigenvectors", r.eigenvectors.map((e) => e.vector)]]; }],
    ["LU", () => { const r = math.lup(A()); return [["L", r.L], ["U", r.U]]; }],
    ["QR", () => { const r = math.qr(A()); return [["Q", r.Q], ["R", r.R]]; }],
    ["Pseudo-inverse", () => [["A⁺", math.pinv(A())]]],
  ];
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Matrix A (rows on new lines)"><textarea rows={5} className={inputCls} value={a} onChange={(e) => setA(e.target.value)} /></Field>
        <Field label="Matrix B"><textarea rows={5} className={inputCls} value={b} onChange={(e) => setB(e.target.value)} /></Field>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {ops.map(([n, f]) => <button key={n} onClick={() => setOut(safe(f))} className="rounded-md bg-secondary px-3 py-3 font-mono text-sm hover:bg-muted">{n}</button>)}
      </div>
      <Results rows={out} />
    </div>
  );
}

function Stats() {
  const [x, setX] = useState("2, 4, 4, 4, 5, 5, 7, 9");
  const [y, setY] = useState("1, 3, 2, 5, 4, 6, 8, 9");
  const rows = safe(() => {
    const v = M.parseVec(x), w = M.parseVec(y);
    const r: [string, unknown][] = [
      ["n", v.length], ["sum", math.sum(v)], ["mean", math.mean(v)], ["median", math.median(v)],
      ["mode", math.mode(v)], ["variance (sample)", math.variance(v)], ["std (sample)", math.std(v)],
      ["std (population)", math.std(v, "uncorrected")], ["min", math.min(v)], ["max", math.max(v)],
      ["Q1 / Q3", [math.quantileSeq(v, 0.25), math.quantileSeq(v, 0.75)]], ["MAD", math.mad(v)],
      ["L1 norm", math.norm(v, 1)], ["L2 norm", math.norm(v, 2)],
      ["z-scores", v.map((t) => (t - (math.mean(v) as number)) / (math.std(v) as unknown as number))],
      ["min-max scaled", v.map((t) => (t - Math.min(...v)) / (Math.max(...v) - Math.min(...v)))],
    ];
    if (w.length === v.length) r.push(["Pearson corr(X,Y)", math.corr(v, w)], ["dot(X,Y)", math.dot(v, w)], ["cosine sim", M.cosineSim(v, w)], ["euclidean dist", math.distance(v, w)]);
    return r;
  });
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Data X"><input className={inputCls} value={x} onChange={(e) => setX(e.target.value)} /></Field>
        <Field label="Data Y (optional, same length)"><input className={inputCls} value={y} onChange={(e) => setY(e.target.value)} /></Field>
      </div>
      <Results rows={rows} />
    </div>
  );
}

function Activations() {
  const [x, setX] = useState("-2, -0.5, 0, 1, 3");
  const [t, setT] = useState("1");
  const rows = safe(() => {
    const v = M.parseVec(x);
    const map = (f: (n: number) => number) => v.map(f);
    return [
      ["sigmoid", map(M.sigmoid)], ["tanh", map(Math.tanh)], ["ReLU", map(M.relu)],
      ["Leaky ReLU (0.01)", map((n) => M.leakyRelu(n))], ["GELU", map(M.gelu)], ["Swish / SiLU", map(M.swish)],
      ["Softplus", map(M.softplus)], [`softmax (T=${t})`, M.softmax(v, Number(t) || 1)],
      ["log-softmax", M.softmax(v, Number(t) || 1).map(Math.log)], ["entropy of softmax (bits)", M.entropy(M.softmax(v))],
    ];
  });
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-[1fr_160px]">
        <Field label="Input logits / values"><input className={inputCls} value={x} onChange={(e) => setX(e.target.value)} /></Field>
        <Field label="Temperature"><input className={inputCls} value={t} onChange={(e) => setT(e.target.value)} /></Field>
      </div>
      <Results rows={rows} />
    </div>
  );
}

function Loss() {
  const [y, setY] = useState("1, 0, 1, 1");
  const [p, setP] = useState("0.9, 0.2, 0.7, 0.6");
  const rows = safe(() => {
    const a = M.parseVec(y), b = M.parseVec(p);
    return [
      ["MSE", M.mse(a, b)], ["RMSE", M.rmse(a, b)], ["MAE", M.mae(a, b)], ["Huber (δ=1)", M.huber(a, b)],
      ["R²", M.r2(a, b)], ["Binary cross-entropy", M.bce(a, b)],
      ["Categorical cross-entropy", M.crossEntropy(a, b)], ["KL(y ‖ p)", M.klDiv(a, b)],
    ];
  });
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="True values y"><input className={inputCls} value={y} onChange={(e) => setY(e.target.value)} /></Field>
        <Field label="Predictions ŷ"><input className={inputCls} value={p} onChange={(e) => setP(e.target.value)} /></Field>
      </div>
      <Results rows={rows} />
    </div>
  );
}

function Metrics() {
  const [c, setC] = useState({ tp: "80", fp: "10", fn: "20", tn: "90" });
  const [lr, setLr] = useState({ lr: "0.001", decay: "0.96", step: "100" });
  const rows = safe(() => {
    const m = M.classMetrics(+c.tp, +c.fp, +c.fn, +c.tn);
    return [["Accuracy", m.accuracy], ["Precision", m.precision], ["Recall / TPR", m.recall], ["F1 score", m.f1], ["Specificity / TNR", m.specificity], ["MCC", m.mcc],
      [`LR after ${lr.step} steps (exp decay)`, +lr.lr * Math.pow(+lr.decay, +lr.step)],
      [`LR cosine at step ${lr.step}/1000`, 0.5 * +lr.lr * (1 + Math.cos((Math.PI * +lr.step) / 1000))]];
  });
  return (
    <div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {(["tp", "fp", "fn", "tn"] as const).map((k) => (
          <Field key={k} label={k.toUpperCase()}><input className={inputCls} value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value })} /></Field>
        ))}
        {(["lr", "decay", "step"] as const).map((k) => (
          <Field key={k} label={k === "lr" ? "Base learning rate" : k}><input className={inputCls} value={lr[k]} onChange={(e) => setLr({ ...lr, [k]: e.target.value })} /></Field>
        ))}
      </div>
      <Results rows={rows} />
    </div>
  );
}

const AI_MODES = [
  { id: "solver", label: "Math solver", ex: "Find the minimum of f(x,y) = x^2 + 3y^2 - 2xy + 4x using gradient descent with lr=0.1 for 3 steps from (0,0)." },
  { id: "derive", label: "Gradient deriver", ex: "Derive dL/dW for L = mean((softmax(XW + b) - Y)^2), X is (N,D), W is (D,K)." },
  { id: "shapes", label: "Shapes & params", ex: "Input 3x224x224 -> Conv(64,k7,s2,p3) -> MaxPool(3,s2) -> Conv(128,k3,p1) -> GAP -> Linear(1000)." },
  { id: "compute", label: "Compute & VRAM", ex: "7B parameter transformer trained on 1T tokens with AdamW in bf16 on A100s. FLOPs, GPU-hours, VRAM per GPU?" },
  { id: "stats", label: "Experiment stats", ex: "Model A accuracy 0.912 on 5000 samples, model B 0.905 on 5000. Is the difference significant at 95%?" },
  { id: "explain", label: "Concept explainer", ex: "Explain why KL divergence is asymmetric with a numeric example." },
];

function AISolver() {
  const [mode, setMode] = useState("solver");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [effort, setEffort] = useState("medium");
  useEffect(() => {
    const m = localStorage.getItem("tc-model"); const e = localStorage.getItem("tc-effort");
    if (m && MODELS.some((x) => x.id === m)) setModel(m);
    if (e) setEffort(e);
  }, []);
  useEffect(() => { localStorage.setItem("tc-model", model); localStorage.setItem("tc-effort", effort); }, [model, effort]);
  const [prompt, setPrompt] = useState("");
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  const [ctrl, setCtrl] = useState<AbortController | null>(null);
  const [solved, setSolved] = useState<number | null>(null);
  useEffect(() => {
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => { if (s && typeof s.solved === "number") setSolved(s.solved); })
      .catch(() => {});
  }, []);
  const current = AI_MODES.find((m) => m.id === mode)!;
  const run = async () => {
    if (!prompt.trim() || busy) return;
    const ac = new AbortController();
    setCtrl(ac); setBusy(true); setOut("");
    try {
      const res = await fetch("/api/solve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, mode, model, effort }), signal: ac.signal });
      if (!res.ok || !res.body) { setOut("[[ERROR]] " + (await res.text())); return; }
      const reader = res.body.getReader(); const dec = new TextDecoder();
      for (;;) { const { done, value } = await reader.read(); if (done) break; setOut((o) => o + dec.decode(value, { stream: true })); }
    } catch (e) { if ((e as Error).name !== "AbortError") setOut((o) => o + "\n\n[[ERROR]] " + (e as Error).message); }
    finally { setBusy(false); setCtrl(null); }
  };
  const [text, err] = out.split("[[ERROR]]");
  return (
    <div>
      <div className="mb-4 grid gap-3 rounded-md border border-border bg-background p-3 md:grid-cols-[1fr_auto]">
        <Field label="Model">
          <select className={inputCls} value={model} onChange={(e) => setModel(e.target.value)}>
            {(["google", "groq", "openrouter"] as const).map((p) => (
              <optgroup key={p} label={p === "google" ? "Google" : p === "groq" ? "Groq" : "OpenRouter"}>
                {MODELS.filter((m) => m.provider === p).map((m) => <option key={m.id} value={m.id}>{m.label} — {m.note}</option>)}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field label="Thinking depth">
          <div className="flex gap-1">
            {EFFORTS.map((e) => (
              <button key={e} onClick={() => setEffort(e)} className={`rounded-md px-3 py-2 font-mono text-sm capitalize ${effort === e ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>{e}</button>
            ))}
          </div>
        </Field>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {AI_MODES.map((m) => (
          <button key={m.id} onClick={() => setMode(m.id)} className={`rounded-full border px-3 py-1.5 text-sm ${mode === m.id ? "border-accent bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>{m.label}</button>
        ))}
      </div>
      <textarea rows={4} className={inputCls} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={current.ex}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) run(); }} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={run} disabled={busy} className="rounded-md bg-primary px-5 py-2 font-mono font-bold text-primary-foreground disabled:opacity-50">{busy ? "Solving…" : "Solve ⌘↵"}</button>
        {busy && <button onClick={() => ctrl?.abort()} className="rounded-md border border-border px-4 py-2 font-mono text-sm">Stop</button>}
        <button onClick={() => setPrompt(current.ex)} className="rounded-md bg-secondary px-4 py-2 font-mono text-sm">Try example</button>
      </div>
      {(text || err) && (
        <div className="mt-5 rounded-md border border-border bg-background p-4">
          <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-foreground">{text}</pre>
          {err && <p className="mt-2 font-mono text-sm text-destructive">{err.trim()}</p>}
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">AI-powered. Double-check important results with the exact calculators in the other tabs.{solved !== null && solved > 0 ? ` ${solved.toLocaleString()} problems solved by engineers so far — counted anonymously, no personal data.` : ""}</p>
    </div>
  );
}
