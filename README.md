This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Kibana Embedding

An internal Kibana instance can be accessed inside the application (menu item "Kibana"). It is rendered using an iframe at route `/kibana`.

### Configuration

Set an environment variable in `.env.local`:

```
NEXT_PUBLIC_KIBANA_URL=http://localhost:5601
```

Restart the dev server after adding the variable.

### X-Frame-Options / CSP

For Kibana to load inside an iframe, it must allow this application's origin. If you see a blank frame or browser console errors about `X-Frame-Options` or `Content-Security-Policy`, configure your reverse proxy or Kibana to permit framing.

Common Nginx snippet (example - adjust domain):

```
proxy_hide_header X-Frame-Options;
add_header Content-Security-Policy "frame-ancestors 'self' https://your-app-domain.com" always;
```

### Opening in New Tab

The page provides a helper link "Open in new tab" in case users prefer the full Kibana UI outside the embedded frame.

