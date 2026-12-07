# Poorna Chandu Moida · Portfolio

My AI engineering and full-stack portfolio shows my projects, experience, and contact details. The AI Twin can answer questions about my work in chat or voice mode.

## Stack

- Next.js 15 App Router, React 19, TypeScript, and Tailwind CSS 4
- GSAP and Lenis for motion, with Three.js and React Three Fiber for the particle scenes
- Gemini through a server-side route, with browser speech recognition and synthesis for voice mode

## Run locally

```powershell
npm ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm run dev -- --hostname 127.0.0.1
```

Open [127.0.0.1:3000](http://127.0.0.1:3000/). In an existing checkout, keep your current `.env.local` and update its values directly.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Server-side Google AI API key for the AI Twin. Keep it in `.env.local` or Vercel project settings. |
| `GEMINI_MODEL` | Gemini model ID your key can access. Defaults to `gemini-3.5-flash-lite` when blank. |
| `SITE_URL` | Optional canonical production origin, such as `https://your-domain.com`. Vercel's production URL is used automatically when available. |

The portfolio can run without a Gemini key. The chat and voice reply need it. For voice mode, open the site over HTTPS or localhost and allow microphone access in Chrome or Edge.

```powershell
npm run lint
npm run build
npm start -- --hostname 127.0.0.1
```

## Push to GitHub

1. Sign in to GitHub and create an empty repository named `portfolio`. Leave the README, `.gitignore`, and license options unchecked because this checkout already has its own files and history. [GitHub setup guide](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)
2. In this project folder, review the changes and confirm `.env.local` is ignored. Commit the portfolio files when ready.

   ```powershell
   git status --short
   git check-ignore .env.local
   git add -A
   git diff --cached --stat
   git commit -m "Prepare portfolio for deployment"
   ```

3. Copy the new repository’s HTTPS URL. The example below uses `MPoornaChandu` as the owner. Update the URL if you created the repository under a different account.

   ```powershell
   git remote add origin https://github.com/MPoornaChandu/portfolio.git
   git remote -v
   git push -u origin HEAD
   ```

   If an `origin` remote already exists, inspect it with `git remote -v` and use `git remote set-url origin <new-repository-url>` to point it at the new repo.

## Deploy to Vercel

1. In Vercel, choose **Add New → Project**, connect GitHub, and import `portfolio`. Use the Next.js preset and leave the root directory at the repository root. [Vercel Git deployment guide](https://vercel.com/docs/git)
2. Under **Environment Variables**, add `GEMINI_API_KEY` and `GEMINI_MODEL` for **Production**. Add them to **Preview** too if the AI Twin should work in preview deployments. [Vercel environment variable guide](https://vercel.com/docs/environment-variables)
3. Click **Deploy** and open the production URL. If you're using a custom domain, set `SITE_URL` to that origin and redeploy so the sitemap and social links use it.
4. Check the homepage, a project page, `/sitemap.xml`, `/robots.txt`, and one AI Twin reply.
