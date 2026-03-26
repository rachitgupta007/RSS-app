# RSS Shakha Connect Frontend

A static, interactive frontend prototype for a Shakha-focused RSS app.

## Run locally

```bash
python3 -m http.server 4173
```

Open: `http://localhost:4173`

## Live hosting (recommended): GitHub Pages via Actions

This repo now includes `.github/workflows/deploy-pages.yml` for automatic live hosting.

### One-time setup

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Ensure your default branch is `main` (or update the workflow branch list).

### Deploy

Every push to `main` automatically publishes the site.
Your live URL will be:

```text
https://<your-github-username>.github.io/<repo-name>/
```

## Deploy on Vercel (alternative)

```bash
npm i -g vercel
vercel login
vercel --prod
```

## Deploy on Netlify (alternative)

```bash
npm i -g netlify-cli
netlify login
netlify deploy --prod --dir .
```
