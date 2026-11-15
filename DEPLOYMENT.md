# Deployment Guide

Everything runs on Cloudflare Workers:

| App | Worker | URL | Config | Deploys |
|---|---|---|---|---|
| Website (`apps/web`) | `bartoszgrabski` | https://bartoszgrabski.dev | `apps/web/wrangler.jsonc` | **Automatically on push to `main`** (Cloudflare Git integration), on Sanity publish, and daily |
| Sanity Studio (`apps/studio`) | `bartoszgrabski-studio` | https://admin.bartoszgrabski.dev | `apps/studio/wrangler.jsonc` | Manually: `npm run deploy:studio` |
| Daily rebuild cron (`apps/deploy-trigger`) | `bartoszgrabski-deploy-trigger` | — | `apps/deploy-trigger/wrangler.toml` | Manually: `npm run deploy:trigger` |

## Prerequisites

1. Create a Sanity project at https://sanity.io/manage
2. Copy `apps/web/.env.template` → `apps/web/.env` and fill in all values
3. Run the seed script: `npm run seed`
4. Upload a portrait photo via Sanity Studio to the `basics.image` field

All deploy commands need Node 22 (`nvm use`) and a logged-in wrangler (`npx wrangler login`).

## Website

The site is a Next.js static export (`apps/web/out`) served as Worker static assets. Requests to `/api/*` go to the Worker first (`apps/web/worker/index.ts`), which handles the contact form.

### Automatic deploys

The `bartoszgrabski` Worker is connected to the GitHub repo in the Cloudflare dashboard (Workers & Pages → `bartoszgrabski` → Settings → Build). **Every push to `main` builds and deploys production.** Build progress and logs are in the same place.

Because the site is a static export, Sanity content is baked in at build time, so content changes need a rebuild too. Two things trigger that without a push:

- **Sanity webhook:** in Sanity → API → Webhooks, a webhook on the `production` dataset (Create/Update/Delete) calls the Cloudflare deploy hook. The hook URL is kept in `.env` as `CLOUDFLARE_DEPLOY_HOOK_URL` for reference; code doesn't use it.
- **Daily cron:** the `apps/deploy-trigger` Worker calls the same deploy hook every day at 06:00 UTC.

Build environment variables (set in the Cloudflare build settings, mirroring `.env`):

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `SANITY_API_TOKEN`
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`

### Manual deploy (fallback)

Only needed if the Git integration is broken or you want to ship something that isn't on `main`:

```bash
cd apps/web
npm run build
../../node_modules/.bin/wrangler deploy
```

## Sanity Studio

Studio is self-hosted as static assets on the `bartoszgrabski-studio` Worker. It is **not** deployed on push. Redeploy after any change in `apps/studio/` (schemas, branding, config):

```bash
npm run deploy:studio
```

New Studio origins must be added to Sanity CORS: `npx sanity cors add <origin> --credentials`.

The old Sanity-hosted Studio (`bartoszgrabski.sanity.studio`) can still be deployed with `npm run deploy:sanity --workspace=apps/studio`.

## Daily rebuild cron

First-time setup:

1. Deploy the Worker:
   ```bash
   npm run deploy:trigger
   ```
2. Set the deploy hook secret (Cloudflare dashboard → `bartoszgrabski` → Settings → Build → Deploy hooks):
   ```bash
   cd apps/deploy-trigger
   npx wrangler secret put DEPLOY_HOOK_URL
   ```

To change the schedule, edit `crons` in [`apps/deploy-trigger/wrangler.toml`](apps/deploy-trigger/wrangler.toml) and redeploy.

## Local development

```bash
npm run dev:web      # Next.js on localhost:3000
npm run dev:studio   # Sanity Studio
```
