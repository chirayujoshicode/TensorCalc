# TensorCalc — Launch Kit

Copy-paste ready. Launch order: Product Hunt goes live 12:01 AM PT (Tue–Thu is best) → Show HN ~9 AM PT the same day → LinkedIn late morning → Reddit in the afternoon. Reply to every comment on day one.

Live URL: https://app.tensorcalc.workers.dev

---

## 1. Product Hunt

**Name:** TensorCalc

**Tagline (55 chars):** The free calculator for ML engineers, with an AI solver

**Description (under the 500-character limit):**
> TensorCalc is a free calculator for people who do ML math every day. Seven tools in one place: scientific, matrix ops, statistics, activations, loss functions, and metrics — plus an AI Solver that works through derivations step by step. It runs in the browser, installs on your phone, no account needed. The AI runs on free-tier models from Google, Groq, and OpenRouter.

**Topics:** Artificial Intelligence, Developer Tools, Free

**Maker's first comment (post this right after launch):**
> Hey Product Hunt — I'm Chirayu, a data engineer. I built TensorCalc because I was tired of jumping between a notebook, a matrix calculator, and three docs pages just to check a loss function or a tensor shape. So I put the seven calculations I actually use into one fast, free tool, and added an AI Solver that shows its work instead of just giving an answer. It's free, no signup, works on your phone as an installable app. I'd love your feedback — especially what calculation you wish it had. What's the one ML formula you always have to look up?

**Assets needed:**
- Logo 240×240 (resize `public/icon-512.png`)
- 2–3 screenshots: desktop AI Solver tab, mobile view, one calculator tab
- 30-second screen recording (GIF or video) of solving a problem in the AI tab

---

## 2. Hacker News — Show HN

**Title:** Show HN: TensorCalc – free calculator for ML engineers (matrices, losses, AI solver)

**Post:**
> Hi HN — I built TensorCalc (https://app.tensorcalc.workers.dev), a free calculator for ML engineers. It has seven tools: scientific, matrix operations, statistics, activation functions, loss functions, and evaluation metrics — plus an AI Solver that derives gradients and explains the math step by step.
>
> The AI runs on free-tier models (Gemini, Groq GPT-OSS, OpenRouter) with a thinking-depth control, and there's no account or signup. It installs as a PWA on mobile. Stack: TanStack Start on Cloudflare Workers, Vercel AI SDK.
>
> Built it for my own daily work; happy to hear what's missing or wrong. What calculation do you end up re-deriving most often?

**Tips:** Post on a weekday morning PT. Don't ask friends to upvote in a coordinated way — HN detects it. Answer technical questions in the thread; the discussion matters more than the link.

---

## 3. LinkedIn

**Post (copy-paste):**
> Every ML engineer has a tab open right now with a half-finished calculation.
>
> The part nobody posts about: the math isn't the hard part. The hard part is the context-switching — notebook for the derivation, a matrix calculator for the shapes, docs for the loss function, and by the time you've checked everything, you've lost the thread of the actual problem.
>
> I got tired of that loop, so I built TensorCalc — a free calculator for ML engineers. Seven tools in one place: scientific, matrix, statistics, activations, loss functions, metrics — plus an AI Solver that shows every step of a derivation instead of just handing you an answer. No account, no paywall, installs on your phone.
>
> Three things I learned building it:
> 1. The best tool is the one that's open before you need it.
> 2. An AI answer without the working is just a guess with confidence.
> 3. Free-tier models are good enough now that "free" doesn't have to mean "toy."
>
> It's live here: https://app.tensorcalc.workers.dev
>
> What's the one ML formula you still have to look up every time?

**Tips:** Post Tue–Thu, late morning PT. Pin it to your profile for the launch week. Reply to every comment the same day — comments drive reach more than likes.

---

## Launch-day checklist

- [ ] Screenshots + 30-sec screen recording ready
- [ ] Product Hunt listing submitted (goes live 12:01 AM PT)
- [ ] Maker comment posted, reply to every PH comment
- [ ] Show HN posted ~9 AM PT
- [ ] LinkedIn post up late morning, pinned for the week
- [ ] Reddit: r/MachineLearning, r/learnmachinelearning (afternoon, story framing, not an ad)
- [ ] Next day: note which channel brought the most visits, double down there

---

## Step-by-step launch plan (with links)

### Before launch day

1. **Product Hunt account** — create a personal account at [producthunt.com](https://www.producthunt.com/) and verify the email. It must be at least 1 week old before you can post a product, so do this now even if launch day is later.
2. **Hacker News account** — sign up at [news.ycombinator.com](https://news.ycombinator.com/) (login link top right), add your email to your profile, and use the account a little before posting.
3. **Assets** — logo 240×240 (resize `public/icon-512.png`), 2–3 gallery images 1270×760 (desktop AI Solver tab, mobile view, one calculator tab), 30-sec screen recording of solving a problem.
4. **Smoke-test the app** in a clean browser: open https://app.tensorcalc.workers.dev, solve one problem in the AI tab, check the other tabs load.

### Launch day — pick a Tue, Wed, or Thu

5. **Product Hunt — schedule ahead, goes live 12:01 AM PT.** Open [producthunt.com/posts/new](https://www.producthunt.com/posts/new), paste the app URL, click Get started. Fill in name, tagline (≤60 chars), description (≤500 chars — the one in section 1 above), logo, gallery images, up to 3 tags, role "I made this". Paste the maker comment from section 1, then Schedule launch (up to 30 days ahead). On launch day: reply to every comment; share the page link, but never ask anyone to upvote — PH bans for that.
6. **Show HN — ~9 AM PT.** Open [news.ycombinator.com/submit](https://news.ycombinator.com/submit), title `Show HN: TensorCalc – free calculator for ML engineers (matrices, losses, AI solver)`, URL `https://app.tensorcalc.workers.dev`. Right after posting, add the first comment (the story from section 2). Rules: [news.ycombinator.com/showhn.html](https://news.ycombinator.com/showhn.html) — no signup wall (we have none), be around to discuss, don't ask friends to upvote.
7. **LinkedIn — late morning.** Post from [linkedin.com/feed](https://www.linkedin.com/feed/) using the post in section 3, then pin it to your profile for the week. Reply to every comment the same day.
8. **Reddit — afternoon.** Post in [r/MachineLearning](https://www.reddit.com/r/MachineLearning/submit) and [r/learnmachinelearning](https://www.reddit.com/r/learnmachinelearning/submit) with the story framing from the Show HN post — "I built this for my own work" — not an ad. Answer questions in the threads.
9. **Evening — close the loop.** Reply to every comment everywhere. Check visits in the Cloudflare dashboard and solves at `https://app.tensorcalc.workers.dev/api/stats`.

### After launch day

10. **Directories (one-time, 15 min).** Submit at [alternativeto.net](https://alternativeto.net/) and [saashub.com](https://www.saashub.com/) — they send a slow trickle forever.
11. **Next day.** Note which channel brought the most visits and solves; double down there with a follow-up post or demo clip. Keep one short demo a week going (LinkedIn, X, YouTube Shorts).

---

## About me — Product Hunt bio (final)

> Tech leader and enthusiast who loves making complex things feel simple.
> I care about systems that hold up at scale — and answers you can actually trust.
> Curious by default: always learning, always experimenting.
> Think native, think weird. Building in public from California.
