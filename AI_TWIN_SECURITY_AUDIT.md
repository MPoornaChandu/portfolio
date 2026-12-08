# AI Twin Security Audit (`/api/twin`)

**Audit Date:** 2026-12-08  
**Scope:** Static code review of [app/api/twin/route.ts](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/app/api/twin/route.ts), [components/twin/request-twin.ts](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/twin/request-twin.ts), and [data/profile.ts](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/data/profile.ts).  
**Change Policy:** Read-only security audit per instruction (`"Do not introduce paid infrastructure or modify JARVIS functionality without owner approval"`). No modifications were made to `/api/twin/route.ts`.

---

## 1. Existing Controls Observed in Code

| Control Area | Implementation Verified (`app/api/twin/route.ts`) | Effectiveness |
|---|---|---|
| **API Key Isolation** | `export const runtime = "nodejs"`; `process.env.GEMINI_API_KEY` read only on the server | **Strong** — secret never reaches browser JS bundles |
| **Per-IP Rate Limiting** | Sliding window (`requestLimit = 10`, `windowMs = 60_000`) stored in `visits` `Map` with stale sweep and `Retry-After` `429` response | **Basic / Single-Instance** |
| **Input Validation** | `content-length > 8192` header rejection, JSON parse `try/catch`, required non-empty `body.message` string trimmed `<= 500` chars | **Good** (with header caveat below) |
| **Output & Cost Guardrails** | `maxOutputTokens: 256` in Gemini config + hard streaming word truncation at `maxWords = 79` words | **Strong** |
| **Client Abort Forwarding** | Passes `abortSignal: request.signal` into `generateContentStream` and cancels stream reader on disconnect | **Good** |
| **Grounding & Role Guardrails** | `buildInstructions()` restricts profile facts strictly to JSON `profile.ts`, injects live server `Asia/Kolkata` timestamp, and instructs model to treat user prompts strictly as questions | **Moderate** |

---

## 2. Identified Weaknesses & Risk Assessment

1. **In-Memory `visits` `Map` Does Not Persist Across Serverless Instances (Medium)**
   - **Location:** `app/api/twin/route.ts#L11-L68`
   - **Finding:** On Vercel serverless deployments, horizontal scaling or cold starts create separate Node isolates, each with an empty `visits` `Map`. Distributed bursts or requests routed across multiple warm lambdas bypass the strict `10 req/min` ceiling.
2. **`Content-Length` Header Bypass With `Transfer-Encoding: chunked` (Low–Medium)**
   - **Location:** `app/api/twin/route.ts#L76-L85`
   - **Finding:** `Number(request.headers.get("content-length"))` evaluates to `0` when a client omits `Content-Length` (e.g., chunked POST body). `await request.json()` will parse the streamed payload into memory before `body.message.length > 500` runs.
3. **Global `"unknown"` IP Bucket Collision & Non-Vercel Header Trust (Medium)**
   - **Location:** `app/api/twin/route.ts#L45-L50`
   - **Finding:** Any request without a valid `isIP()` header falls into a shared `"unknown"` key (one attacker can exhaust quota for all requests missing proxy headers). Outside Vercel (`!process.env.VERCEL`), raw `x-forwarded-for` is client-spoofable unless scrubbed by a trusted reverse proxy.
4. **No Global Concurrency Semaphore or Aggregate Daily Quota Cap (Medium)**
   - **Location:** `app/api/twin/route.ts#L95-L108`
   - **Finding:** Even with `10 req/min` per IP, `N` distributed IPs can trigger unbounded simultaneous `generateContentStream` calls against one `GEMINI_API_KEY`, exhausting free/tier Gemini RPM/TPM limits and causing `502` responses for legitimate visitors.
5. **Missing `Origin` / `Content-Type` Validation Against Cross-Site Posts (Low)**
   - **Location:** `app/api/twin/route.ts#L80-L82`
   - **Finding:** `request.json()` parses JSON payloads regardless of `Content-Type` (`text/plain` cross-origin `<form>` posts do not trigger CORS preflight) and does not check `Origin` / `Sec-Fetch-Site`.
6. **Prompt Injection Is Guarded Only at Instruction Level (Low Impact)**
   - **Location:** `app/api/twin/route.ts#L31-L37`
   - **Finding:** User prompt (`body.message.trim()`) is passed directly as `contents` alongside system instructions. Because `/api/twin` is completely stateless, executes zero server tools/DB writes, and only reads public `profile.ts` data, successful jailbreaks cannot access secrets or mutate state, though adversarial inputs can still waste Gemini output tokens (`maxOutputTokens: 256`).

---

## 3. Recommended Solutions (Zero/Low-Cost Implementation Options)

1. **Enforce Streamed Byte Cap Before `JSON.parse` (Free, Code-Only):**
   - Replace `request.json()` with a bounded stream/text reader that aborts cleanly if received UTF-8 bytes exceed `8192` bytes, independent of `Content-Length`.
2. **Validate `Content-Type` and Same-Origin Requests (Free, Code-Only):**
   - Reject non-`application/json` `Content-Type` headers (`415`) and verify `Origin` matches `SITE_URL` / localhost in production (`Sec-Fetch-Site === "cross-site"` guard -> `403`).
3. **Add In-Process Concurrency & Daily Circuit Breaker (Free, Code-Only):**
   - Track active in-flight Gemini streams (e.g. `MAX_CONCURRENT_STREAMS = 6`) and an hourly/daily global cap per instance, returning graceful `503` fallback with `profile.contact.email` during spikes.
4. **Harden Rate Limiting for Serverless Production (Vercel Edge / Free Tier):**
   - Keep zero-cost Vercel Firewall rate-limiting rule on `/api/twin`, or plug in Upstash Redis free tier (`@upstash/ratelimit`) when cross-instance enforcement is needed without adding paid infrastructure now.
5. **Structure User Input Boundary & Strip Sensitive Patterns (Free, Code-Only):**
   - Wrap user `contents` in explicit XML boundary tags (`<visitor_question>...</visitor_question>`) and reject obvious high-entropy / oversized repeated-token abuse before calling `generateContentStream`.
