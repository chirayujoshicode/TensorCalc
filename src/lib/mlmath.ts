export const parseVec = (s: string): number[] =>
  s.split(/[\s,;]+/).filter(Boolean).map(Number);

export const parseMat = (s: string): number[][] =>
  s.trim().split(/\n|;/).map((r) => r.trim()).filter(Boolean).map((r) => r.split(/[\s,]+/).filter(Boolean).map(Number));

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export const relu = (x: number) => Math.max(0, x);
export const leakyRelu = (x: number, a = 0.01) => (x > 0 ? x : a * x);
export const gelu = (x: number) => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3)));
export const softplus = (x: number) => Math.log1p(Math.exp(x));
export const swish = (x: number) => x * sigmoid(x);

export function softmax(v: number[], t = 1): number[] {
  const m = Math.max(...v);
  const e = v.map((x) => Math.exp((x - m) / t));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}

const check = (a: number[], b: number[]) => {
  if (a.length !== b.length || !a.length) throw new Error("Vectors must have equal, non-zero length");
};
export const mse = (y: number[], p: number[]) => (check(y, p), y.reduce((s, v, i) => s + (v - p[i]!) ** 2, 0) / y.length);
export const mae = (y: number[], p: number[]) => (check(y, p), y.reduce((s, v, i) => s + Math.abs(v - p[i]!), 0) / y.length);
export const rmse = (y: number[], p: number[]) => Math.sqrt(mse(y, p));
export function huber(y: number[], p: number[], d = 1) {
  check(y, p);
  return y.reduce((s, v, i) => { const e = Math.abs(v - p[i]!); return s + (e <= d ? 0.5 * e * e : d * (e - 0.5 * d)); }, 0) / y.length;
}
const eps = 1e-12;
export function bce(y: number[], p: number[]) {
  check(y, p);
  return -y.reduce((s, v, i) => { const q = Math.min(Math.max(p[i]!, eps), 1 - eps); return s + v * Math.log(q) + (1 - v) * Math.log(1 - q); }, 0) / y.length;
}
export function crossEntropy(y: number[], p: number[]) {
  check(y, p);
  return -y.reduce((s, v, i) => s + v * Math.log(Math.max(p[i]!, eps)), 0);
}
export function klDiv(p: number[], q: number[]) {
  check(p, q);
  return p.reduce((s, v, i) => (v > 0 ? s + v * Math.log(v / Math.max(q[i]!, eps)) : s), 0);
}
export function r2(y: number[], p: number[]) {
  check(y, p);
  const m = y.reduce((a, b) => a + b, 0) / y.length;
  const ssTot = y.reduce((s, v) => s + (v - m) ** 2, 0);
  const ssRes = y.reduce((s, v, i) => s + (v - p[i]!) ** 2, 0);
  return 1 - ssRes / ssTot;
}

export function classMetrics(tp: number, fp: number, fn: number, tn: number) {
  const precision = tp / (tp + fp);
  const recall = tp / (tp + fn);
  const f1 = (2 * precision * recall) / (precision + recall);
  const accuracy = (tp + tn) / (tp + fp + fn + tn);
  const specificity = tn / (tn + fp);
  const mcc = (tp * tn - fp * fn) / Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn));
  return { accuracy, precision, recall, f1, specificity, mcc };
}

export function cosineSim(a: number[], b: number[]) {
  check(a, b);
  const dot = a.reduce((s, v, i) => s + v * b[i]!, 0);
  const n = (x: number[]) => Math.sqrt(x.reduce((s, v) => s + v * v, 0));
  return dot / (n(a) * n(b));
}
export function entropy(p: number[]) {
  return -p.reduce((s, v) => (v > 0 ? s + v * Math.log2(v) : s), 0);
}
