import { createAuthClient } from 'better-auth/react'
import type { BetterAuthClientPlugin } from 'better-auth/client'
import { polarClient } from '@polar-sh/better-auth/client'

/**
 * The Polar client plugin, with `getActions` re-typed to what `createAuthClient`
 * asks for.
 *
 * `polarClient()` is declared as
 * `{ id, $InferServerPlugin, getActions: ($fetch: BetterFetch) => … }`, where its
 * `$fetch` parameter is the inline `import('better-auth/client').BetterFetch`
 * form. Since better-auth 1.7.5 (`@better-fetch/fetch` 1.3.2) that signature is no
 * longer assignable to `BetterAuthClientPlugin['getActions']` — a known upstream
 * regression in better-auth's client-plugin inference (better-auth#10515, #10583,
 * #10767; Polar ships `/client` partly as a workaround for it, polar#7956), and
 * the adapter's own README still shows the bare `polarClient()` call.
 *
 * The mismatch is only in that one parameter type, so the cast is limited to
 * `getActions`. Do **not** replace this with `polarClient() as
 * BetterAuthClientPlugin` or a `@ts-expect-error` on the array: the actions
 * `authClient.checkout()` / `.customer.*` / `.usage.*` are not runtime code (the
 * plugin's own `getActions` only adds `checkoutEmbed`) — they are inferred from
 * `$InferServerPlugin`, and anything that discards that property makes every
 * Polar action vanish from the client type.
 */
const polarPlugin = polarClient()

export const authClient = createAuthClient({
  plugins: [
    {
      ...polarPlugin,
      getActions:
        polarPlugin.getActions as BetterAuthClientPlugin['getActions'],
    },
  ],
})
