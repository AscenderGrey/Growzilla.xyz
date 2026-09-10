# RetailOS Landing Page

A modern Next.js landing page for RetailOS - an AI-native operating system for digital retail.

## Getting Started

First, install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

Then, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Production deployment (Cloudflare)

`growzilla.xyz` and `www.growzilla.xyz` are served by the `growzilla` Cloudflare
Worker configured in `wrangler.jsonc`. A GitHub push alone does not publish the
site. Use Node.js 22 or later and an authenticated Wrangler session:

```bash
npm run cf:deploy
```

After deploying, verify both domains show the GrowzillaBot homepage and load the
green bot images. `public/.assetsignore` excludes the original oversized precall
recording; the current pages use the compressed `growth.mp4`.

## Optional Vercel deployment

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Simply:
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy automatically

Check out the [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Heroicons** - Icons
- **Vercel** - Deployment platform

## Pages

- `/` - Redirects to RetailOS page
- `/retailos` - Main RetailOS landing page
