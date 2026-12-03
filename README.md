# Aether documentation

Source of the documentation site for [Aether](https://github.com/DanteDev2102/aether), a type-safe web framework for Go built on `net/http`.

Published at **https://dantedev2102.github.io/aether-docs/**.

## Contents

- **Getting started**: introduction, quick start and configuration.
- **Guides**: routing, request binding, responses, middleware, server lifecycle, caching, cron jobs, real-time, logging and testing.
- **Reference**: default responses and an API overview.
- **Design decisions**: Architecture Decision Records explaining why Aether is built the way it is.
- **Performance**: benchmark methodology, results and the profiling case study.

## Development

Built with [Starlight](https://starlight.astro.build/). Requires Node 22.

```bash
npm install
npm run dev      # http://localhost:4321/aether-docs/
npm run build    # static site in dist/
```

Pages live in `src/content/docs/`. Each folder is a sidebar section.

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). In the repository settings, set **Pages → Source** to **GitHub Actions**.
