# bartoszgrabski.dev

Personal website of Bartosz Grabski. Monorepo with:

- `apps/web`: Next.js static site, served from Cloudflare Workers at https://bartoszgrabski.dev
- `apps/studio`: Sanity Studio (CMS), self-hosted at https://admin.bartoszgrabski.dev
- `apps/deploy-trigger`: Cloudflare cron Worker that rebuilds the site daily

## Development

```bash
nvm use
npm install
npm run dev:web      # localhost:3000
npm run dev:studio   # Sanity Studio
npm test
```

## Deployment

- **Website:** pushing to `main` deploys production automatically (Cloudflare Git integration). Publishing in Sanity and the daily cron also trigger a rebuild.
- **Studio:** not deployed on push. Run `npm run deploy:studio` after changing `apps/studio/`.

Details, env vars and first-time setup: [DEPLOYMENT.md](DEPLOYMENT.md).
