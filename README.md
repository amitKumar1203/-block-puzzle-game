# Block Puzzle

A professional, interactive block puzzle game built with **Next.js**, TypeScript, and Tailwind CSS.

## How to play

- **Place blocks** on the 9×9 grid by clicking a cell or dragging the current piece onto the grid.
- **Clear rows and columns** — when a full row or column is filled, it clears and you earn bonus points.
- **Rotate** the current piece with the Rotate button.
- **Don’t get stuck** — when no piece can be placed, the game is over.

## Run locally

```bash
cd block-puzzle
npm install   # if you haven’t already
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Run a Cloudflare Tunnel (share locally)

Expose your local dev server to the internet with a temporary public URL:

1. **Install cloudflared** (one-time, if needed):
   ```bash
   # Linux (Debian/Ubuntu)
   sudo apt-get update && sudo apt-get install -y cloudflared
   # Or download from: https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
   ```

2. **Start the app** in one terminal:
   ```bash
   cd block-puzzle && npm run dev
   ```

3. **Run the tunnel** in another terminal:
   ```bash
   cloudflared tunnel --url http://localhost:3000
   ```
   You’ll get a URL like `https://random-name.trycloudflare.com` — open it to share your local game.

## Build for production

```bash
npm run build
```

Static files are in the `out/` folder (for Cloudflare Pages, Netlify, or any static host).

## Deploy on Cloudflare Pages

1. Push your code to GitHub (repo root = this folder with `package.json`).
2. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create application** → **Pages**.
3. Click **Import an existing Git repository** and connect your GitHub repo.
4. **Build settings:**
   - **Framework preset:** Next.js (Static HTML Export)
   - **Build command:** `npx next build`
   - **Build output directory:** `out`
   - **Root directory:** leave empty if the repo is this app; otherwise set to the folder that contains `package.json`.
5. Click **Save and Deploy**. Your game will be live at `https://<your-project>.pages.dev`.

## Deploy on Vercel

The easiest way to deploy is with [Vercel](https://vercel.com).

### Option 1: Deploy with Vercel CLI

From the `block-puzzle` folder:

```bash
cd block-puzzle
npm install -g vercel   # one-time (or use npx)
npx vercel
```

Follow the prompts (log in if needed, link to a project or create new). You’ll get a preview URL.

To deploy to production:

```bash
npm run deploy:vercel
# or: npx vercel --prod
```

### Option 2: Deploy with GitHub + Vercel

1. Push this project to a GitHub repository (push the **contents of the `block-puzzle` folder** so that `package.json` is at the repo root).
2. Go to [vercel.com](https://vercel.com) → **Add New** → **Project**.
3. Import your GitHub repo. Vercel will detect Next.js and use default settings.
4. Click **Deploy**. Your game will be live in about a minute.

## Tech stack

- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS 4**
