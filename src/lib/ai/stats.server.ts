// Anonymous aggregate usage stats — the numbers behind TensorCalc's impact
// (NIW evidence: how many problems engineers actually solved with it).
//
// Privacy: ONLY counts are stored. No IPs, no user IDs, no cookies, no
// fingerprints, no prompts, no results. One KV key per UTC day:
//   stats:YYYY-MM-DD -> { total, errors, byModel, byMode, byEffort }
// Counts are approximate under heavy concurrency (read-modify-write), which
// is fine for impact reporting. Stats must never break a solve: every
// failure here is swallowed.
//
// How the Worker env is reached: Nitro's Cloudflare preset augments the
// incoming Request — `request.runtime.cloudflare.env` holds the bindings
// (incl. STATS_KV) and `request.waitUntil` keeps the isolate alive for the
// KV write after the response. (TanStack Start's server entry receives only
// the request, so the env is NOT available via its fetch args or process.env.)

type DayStats = {
  total: number;
  errors: number;
  byModel: Record<string, number>;
  byMode: Record<string, number>;
  byEffort: Record<string, number>;
};

// Minimal structural type for the KV binding (no @cloudflare/workers-types dep).
type KVNamespaceLike = {
  get(key: string, type: "json"): Promise<unknown>;
  put(key: string, value: string): Promise<void>;
  list(opts: { prefix: string; cursor?: string }): Promise<{
    keys: { name: string }[];
    list_complete: boolean;
    cursor?: string;
  }>;
};

function emptyDay(): DayStats {
  return { total: 0, errors: 0, byModel: {}, byMode: {}, byEffort: {} };
}

type CfAccess = {
  kv?: KVNamespaceLike;
  waitUntil?: (p: Promise<unknown>) => void;
};

export function getCloudflareAccess(request: Request): CfAccess {
  const r = request as unknown as {
    runtime?: { cloudflare?: { env?: Record<string, unknown> } };
    waitUntil?: (p: Promise<unknown>) => void;
  };
  const kv = r.runtime?.cloudflare?.env?.STATS_KV as KVNamespaceLike | undefined;
  return { kv, waitUntil: r.waitUntil?.bind(request) };
}

export type SolveStat = { model: string; mode: string; effort: string; ok: boolean };

export function recordSolve(stat: SolveStat, request: Request): void {
  try {
    const { kv, waitUntil } = getCloudflareAccess(request);
    if (!kv) return;
    const p = (async () => {
      const day = new Date().toISOString().slice(0, 10);
      const key = `stats:${day}`;
      const cur = ((await kv.get(key, "json")) as DayStats | null) ?? emptyDay();
      cur.total += 1;
      if (!stat.ok) cur.errors += 1;
      cur.byModel[stat.model] = (cur.byModel[stat.model] ?? 0) + 1;
      cur.byMode[stat.mode] = (cur.byMode[stat.mode] ?? 0) + 1;
      cur.byEffort[stat.effort] = (cur.byEffort[stat.effort] ?? 0) + 1;
      await kv.put(key, JSON.stringify(cur));
    })();
    // Don't block the response on the KV write; keep it alive past the response.
    if (waitUntil) waitUntil(p.catch(() => {}));
    else void p.catch(() => {});
  } catch {
    // Stats must never break a solve.
  }
}

export type StatsSummary = {
  total: number;
  errors: number;
  solved: number;
  byModel: Record<string, number>;
  byMode: Record<string, number>;
  byEffort: Record<string, number>;
  days: { date: string; total: number; solved: number }[];
};

function addInto(dst: DayStats, src: DayStats): void {
  dst.total += src.total;
  dst.errors += src.errors;
  for (const [k, v] of Object.entries(src.byModel)) dst.byModel[k] = (dst.byModel[k] ?? 0) + v;
  for (const [k, v] of Object.entries(src.byMode)) dst.byMode[k] = (dst.byMode[k] ?? 0) + v;
  for (const [k, v] of Object.entries(src.byEffort)) dst.byEffort[k] = (dst.byEffort[k] ?? 0) + v;
}

export async function getStats(request: Request): Promise<StatsSummary> {
  const totals = emptyDay();
  const days: { date: string; total: number; solved: number }[] = [];
  try {
    const { kv } = getCloudflareAccess(request);
    if (!kv) return { ...totals, solved: 0, days };
    let cursor: string | undefined;
    const names: string[] = [];
    for (let i = 0; i < 10; i++) {
      const page = await kv.list({ prefix: "stats:", cursor });
      names.push(...page.keys.map((k) => k.name));
      if (page.list_complete) break;
      cursor = page.cursor;
    }
    for (const name of names.sort()) {
      const day = ((await kv.get(name, "json")) as DayStats | null) ?? emptyDay();
      addInto(totals, day);
      days.push({ date: name.replace("stats:", ""), total: day.total, solved: day.total - day.errors });
    }
  } catch {
    // Return whatever was accumulated; stats must never break the page.
  }
  return { ...totals, solved: totals.total - totals.errors, days };
}
