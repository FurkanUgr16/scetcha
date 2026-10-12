---
name: polar
description: Grounded Polar.sh (polar.sh) billing work - @polar-sh/sdk, checkout sessions/links/embed, customer portal, webhooks + polar listen, products, subscriptions, benefits, license keys, meters/usage-based billing, credits, seats, discounts, CLI, OAuth Connect, Stripe migration, Polar CLI and framework adapters (@polar-sh/tanstack-start, @polar-sh/better-auth). Use whenever adding or editing anything that talks to Polar or @polar-sh/* - and never write Polar code from memory: look every API up in the live docs and the installed package first.
---

# Polar.sh - docs + installed package first, memory never

## Non-negotiable rule

**Do not write Polar code from training data.** Polar shipped a breaking SDK/API redesign
that is newer than any model weight: the API is now **date-versioned** (`Polar-Version:
YYYY-MM`, quarterly releases) and the TypeScript SDK is imported **through a versioned
subpath**. Two examples verified in this session against `@polar-sh/sdk@1.0.2` (latest on
npm) - both are things training data, and Polar's own docs pages, still get wrong:

- `import { Polar } from '@polar-sh/sdk'` → **does not exist.** The root export `.` ships
  only error classes (`PolarError`, `PolarRateLimitError`, ...). Current form:
  `import { createPolar } from '@polar-sh/sdk/2026-10'`.
- `import { validateEvent, WebhookVerificationError } from '@polar-sh/sdk/webhooks'` →
  **no `./webhooks` subpath** in the exports map; the class is `PolarWebhookVerificationError`
  and `validateEvent` lives on the `webhooks` namespace of the versioned entry.

**Even the docs lie.** `/docs/features/checkout/session` and
`/docs/integrate/webhooks/delivery` still show the old `new Polar({...})` /
`@polar-sh/sdk/webhooks` snippets; `/docs/integrate/sdk/adapters/better-auth` pins
`@polar-sh/sdk@1.0.0`. So: **docs = concepts, behaviour, semantics, field meaning; the
installed package + the OpenAPI file for your pinned version = import paths, identifier
names, request/response shapes.** When they disagree, the package/schema win and you say so.

If you did not open a source in this session, you do not know the Polar API. Never write
these from memory: SDK import paths and factory names, `polar.<service>.<method>` names,
request body field names, webhook event names / payload fields / error class names,
`Polar-Version` handling, CLI flags, webhook handler option names of any adapter.

There is deliberately **no cached copy of the docs in this repo** - a stale cache is just
someone else's training data. Fetch live, into a temp path, every session.

## Step 0 - pin what you are coding against

```bash
grep -nE '"@polar-sh/' package.json                       # which packages, which majors
grep -m1 '"version"' node_modules/@polar-sh/sdk/package.json
node -p "Object.keys(require('./node_modules/@polar-sh/sdk/package.json').exports).join(' ')"
```

That last line lists the **API versions the installed SDK actually contains** (at 1.0.2:
`./2026-04`, `./2026-10`, `./2027-01`). Polar maintains exactly three at a time - Current /
Deprecated / Next - so check the versioning page and `polar webhooks --api-version` (its
choices list the versions that accept webhooks today) before assuming which is which. Pick
one, use its subpath everywhere, and never mix versions in one app. Also decide, out loud,
in the summary:

- **API version** you pin (default: docs alias `current`). Unpinned requests follow
  Current and break at each quarterly release (first week of Jan/Apr/Jul/Oct).
- **Environment**: `sandbox` (`sandbox.polar.sh`, `sandbox-api.polar.sh`, separate account,
  org, tokens, product IDs - prod tokens do not work there) vs production. Development uses
  sandbox unless the user says otherwise.
- **Webhook endpoint version** is pinned separately (`api_version` on the endpoint,
  reported in the `webhook-api-version` header) - upgrading the SDK does not migrate it.

Not installed yet: `bun add @polar-sh/sdk`, and the CLI for local webhooks
(`bun install -g --trust @polar-sh/cli`, then `polar auth login --sandbox`).

## Step 1 - look it up (three tiers, cheapest that answers)

**Tier 1 - whole docs site, one file, one command.**
`https://polar.sh/docs/llms-full.txt` (~780 KB, ~19.5k lines) is every docs page
concatenated as `# Title` + `Source: <url>`. Download once per session, then grep - never
`cat` it into context:

```bash
PL="${TMPDIR:-/tmp}/polar-llms-full.txt"                 # never commit docs into the repo
curl -fsSL https://polar.sh/docs/llms-full.txt -o "$PL"

grep -n "^Source: " "$PL" | grep -i "checkout/session"    # find a page by slug
grep -n -i "customer_ip_address" "$PL"                    # find an identifier anywhere

# print exactly one page: pass a substring of its Source URL
pl() { awk -v h="$1" '!p && /^Source:/ && index($0,h){p=1; print T; next} p&&/^Source:/{exit} {T=$0; if(p) print}' "$PL"; }
pl "sdk/typescript"
pl "2026-10/versioning"
pl "adapters/tanstack-start"
pl "features/benefits/license-keys"
```

Titles repeat (`Authentication` appears twice, `Create Order` many times) - always address
pages by **Source URL substring**, never by title. Page index with one-line summaries:
`curl -fsSL https://polar.sh/docs/llms.txt`.

The dump is **not exhaustive** - e.g. `/docs/integrate/oat` is linked from the docs and
returns 200 but appears in neither file. Anything linked-and-missing → tier 2.

**Tier 2 - one page, live.** `fetch_content` on `https://polar.sh/docs/<slug>` (all API
reference URLs also work under both `/docs/api-reference/current/...` and
`/docs/api-reference/2026-10/...`; `2027-01` - the "next" contract - has pages too). Quote
what you fetched; do not paraphrase it back into memory.

**Tier 3 - ground truth for the exact installed version** (do this for every import, method
name and payload you write):

```bash
# API versions the installed SDK really ships (see Step 0)
node -p "Object.keys(require('./node_modules/@polar-sh/sdk/package.json').exports).join(' ')"
# public surface of one version: createPolar / createPolarCore / models / errors / webhooks
grep -n "^export" node_modules/@polar-sh/sdk/dist/2026-10/index.d.mts
# is this webhook helper / error class real, and what is its signature?
# (identifiers live in the hashed chunk next to the version entry - grep all of dist)
grep -rn "declare const validateEvent" node_modules/@polar-sh/sdk/dist/*.d.mts
grep -rn "PolarWebhookVerificationError\|WebhookOrderPaidPayload" node_modules/@polar-sh/sdk/dist/*.d.mts | head
# service + method names and the exact model fields for one version
ls node_modules/@polar-sh/sdk/dist/2026-10/ ; grep -rn "checkouts:" node_modules/@polar-sh/sdk/dist/*.d.mts | head
```

Request/response schemas and enums for a pinned API version (no temp file, ~2.5 MB):

```bash
curl -fsSL https://polar.sh/docs/openapi/2026-10.openapi.json | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const s=JSON.parse(d);console.log(Object.keys(s.paths).filter(p=>p.includes('/checkouts')).join('\n'));console.log(Object.keys(s.components.schemas).filter(n=>/Checkout/.test(n)).join('\n'))})"
```

Swap `2026-10` for the version you pinned; `current.openapi.json` does **not** exist.
Upstream: source <https://github.com/polarsource/polar> (`sdk/typescript`), runnable
examples <https://github.com/polarsource/examples> (e.g. `with-tanstack-start`,
`with-nextjs-better-auth-cloudflare-workers` - copy a real one instead of inventing one),
changelog <https://polar.sh/docs/changelog/api> + `/docs/changelog/recent`.

Polar also publishes official agent skills (`polar-integration`, `polar-testing`,
`polar-migration`, `setup-polar`) at <https://github.com/polarsource/skills>, installable
with `npx skills add https://github.com/polarsource/skills --skill <name>`. They are good
for recipes and checklists, **not** for import paths: `polar-integration` still teaches
`import { Polar } from '@polar-sh/sdk'`, which tier 3 proves is gone.

## Step 2 - task → page map (`pl "<substring>"`, or fetch the URL)

| Task                                                                                                                    | Page                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| first product, quick start, what Polar is (MoR, fees)                                                                   | `/docs/introduction`, `/docs/merchant-of-record/fees`                                                                               |
| MCP server (create products/checkouts from the agent)                                                                   | `/docs/integrate/mcp`                                                                                                               |
| tokens, OAT, never leak in client code                                                                                  | `/docs/integrate/authentication`, `/docs/integrate/oat`                                                                             |
| sandbox: test cards, separate tokens                                                                                    | `/docs/integrate/sandbox`                                                                                                           |
| API overview: base URLs, pagination, rate limits                                                                        | `/docs/api-reference/2026-10/introduction`                                                                                          |
| **API versioning / `Polar-Version` / upgrade**                                                                          | `/docs/api-reference/2026-10/versioning`                                                                                            |
| TS SDK install, quickstart, `environment: "sandbox"`                                                                    | `/docs/integrate/sdk/typescript`                                                                                                    |
| adapters: which are current vs deprecated                                                                               | `/docs/integrate/sdk/adapters/introduction`                                                                                         |
| **this project: TanStack Start checkout/portal/webhook**                                                                | `/docs/integrate/sdk/adapters/tanstack-start`                                                                                       |
| **this project: Better Auth polar/checkout/portal/usage plugins**                                                       | `/docs/integrate/sdk/adapters/better-auth`                                                                                          |
| checkout session API (products, ad-hoc prices, external id, IP)                                                         | `/docs/features/checkout/session`                                                                                                   |
| shareable checkout links (vs sessions)                                                                                  | `/docs/features/checkout/links`                                                                                                     |
| embed checkout / payment method on your site                                                                            | `/docs/features/checkout/embed`, `/embed-payment-method`                                                                            |
| customer session → Customer Portal API (self-serve)                                                                     | `/docs/api-reference/2026-10/customer-sessions/create-customer-session` (see "Core API vs Customer Portal API" in the API overview) |
| build your own portal / customer state                                                                                  | `/docs/features/customer-portal/introduction`, `/docs/integrate/customer-state`                                                     |
| webhooks: endpoints, formats, secrets, Standard Webhooks                                                                | `/docs/integrate/webhooks/endpoints`                                                                                                |
| webhooks: verify, parse, redeliver, deliveries                                                                          | `/docs/integrate/webhooks/delivery`                                                                                                 |
| webhook event catalog + payload per event                                                                               | `/docs/integrate/webhooks/events`, `/docs/api-reference/2026-10/order_paid`                                                         |
| local webhooks: `polar listen`, `polar trigger`                                                                         | `/docs/integrate/cli/webhooks`, `/docs/integrate/cli/reference`                                                                     |
| products & pricing models (fixed/custom/free/metered)                                                                   | `/docs/features/products`                                                                                                           |
| orders, invoices, refunds                                                                                               | `/docs/features/orders`, `/docs/features/refunds`                                                                                   |
| subscriptions: lifecycle, manage, proration, trials, dunning                                                            | `/docs/features/subscriptions/introduction`, `/manage`, `/proration`, `/trials`, `/failed-payments`                                 |
| benefits (grant access on purchase): custom, credits, license keys, file downloads, GitHub/Discord/Slack, feature flags | `/docs/features/benefits/introduction` + siblings                                                                                   |
| usage-based billing: meters, event ingestion, strategies, credits                                                       | `/docs/features/usage-based-billing/introduction`, `/meters`, `/event-ingestion`, `/ingestion-strategies/*`, `/credits`             |
| seat-based / unit-based pricing                                                                                         | `/docs/features/seat-based-pricing`, `/docs/features/unit-based-pricing`                                                            |
| discounts, custom fields, tax-inclusive pricing                                                                         | `/docs/features/discounts`, `/docs/features/custom-fields`, `/docs/features/tax-inclusive-pricing`                                  |
| analytics / cost insights (what each metric means)                                                                      | `/docs/features/analytics`, `/docs/features/cost-insights/introduction`                                                             |
| migrate from Stripe                                                                                                     | `/docs/migrate`                                                                                                                     |
| OAuth2 as a provider (partner apps)                                                                                     | `/docs/integrate/oauth2/introduction`, `/setup`, `/connect`                                                                         |

## Known traps (each one was verified this session - re-verify before relying on it)

- **Versioned import path is mandatory**: `@polar-sh/sdk/2026-10`, not `@polar-sh/sdk`
  (root = errors only). The versioned import sets `Polar-Version` for you.
- **`createPolar` (and `createPolarCore` for plugins) are factory functions** - `new Polar()`
  is gone; `Polar` is exported only as a _type_.
- **No `@polar-sh/sdk/webhooks` subpath**; use `webhooks.validateEvent` /
  `webhooks.PolarWebhookVerificationError` from the versioned entry. Adapter packages wrap
  this - prefer the adapter's own `Webhooks` handler in this project.
- **Two APIs, two tokens**: Core API with an Organization Access Token (server only) vs
  Customer Portal API with a customer access token minted server-side via
  `/v1/customer-sessions/`. An OAT in browser code is a security bug, not a shortcut.
- **`external_customer_id` on a checkout disables the email field** on the checkout page -
  intended, so the order always binds to your user.
- **Always pass `customerIpAddress`** when creating a checkout session from a
  server/edge/proxy request - otherwise Polar sees your server's IP and gets currency +
  tax country wrong.
- **Checkout Links ≠ Checkout Sessions**: links are shareable URLs that mint a session;
  in-product checkout for a known user uses `checkouts.create`.
- **Adapters split by deprecation**: current = Next.js, Nuxt, TanStack Start, Laravel,
  Better Auth; deprecated = Astro, Deno, Elysia, Express, Fastify, Hono, Remix, Supabase,
  SvelteKit. npm does **not** mark the deprecated ones as deprecated - only the docs do.
- **Webhook handling contract**: verify `webhook-id` / `webhook-timestamp` /
  `webhook-signature`; 403 on bad signature, and let handler errors fail the request so
  Polar retries. Secrets created on/after 2026-09-08 use Standard Webhooks, older ones
  Polar HMAC. Returning 200 for unknown event types is deliberate (no retry storm).
- **SDK package version ≠ API version** - bumping the package is not an upgrade of the
  contract; changing the import subpath (and the webhook endpoint's `api_version`) is.
- Sandbox and production have **separate accounts, orgs, tokens, product IDs**; the sandbox
  success card is `4242424242424242` (future expiry, any CVC).

## Step 3 - report what you checked

In the summary of any Polar change, list the pages/commands you used (`pl "sdk/typescript"`,
the fetched URL, or the `grep`/OpenAPI command) next to the APIs you used, plus the **API
version + environment** the code targets. A Polar identifier with no source behind it is a
bug in your work - go look it up.

## This project's constraints

- TanStack Start: Polar's route recipes go in file-based routes as
  `createFileRoute('/api/...')({ server: { handlers: { GET/POST } } })`. Read
  `.pi/skills/tanstack-router-best-practices/` (loaders/search params) and
  `.pi/skills/tanstack-start-best-practices/` (server functions vs route handlers, SSR,
  CSRF) before wiring checkout/portal/webhook routes - and never hand-edit
  `src/routeTree.gen.ts`.
- Auth is Better Auth (`src/lib/auth*`, see `.pi/skills/better-auth-best-practices/`), so
  the customer-creation path is the `@polar-sh/better-auth` plugin (`polar`, `checkout`,
  `portal`, `usage`, `webhooks`) with `createPolarCore`. Check its peer requirements
  (better-auth major, Node engine) against this repo before installing.
- Secrets: `POLAR_ACCESS_TOKEN` / `POLAR_WEBHOOK_SECRET` server-side only, via the existing
  env pattern (`bun run dev` reads `.env.local`); keep them out of any client bundle.
  Default to `environment: "sandbox"` in dev.
- Billing-driven app state (entitlements, seats, credits) belongs in the Neon database
  (`src/` + drizzle), updated from webhook events - read-only derived state in the UI, never
  trusted from the client.
- Keep Polar code under `src/features/<feature>/` per the existing layout; adapters'
  handlers stay in `src/routes/api/`.
