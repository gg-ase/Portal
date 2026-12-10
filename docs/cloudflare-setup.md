# Cloudflare setup

You only do this once. Screenshots will be added to these steps.

## 1. Connect the repo to Cloudflare

1. In the Cloudflare dashboard, go to **Workers & Pages → Create → Import a repository**.
2. Pick **ggkidsjapan-ASE/Portal**.
3. Leave the build command empty. Set the deploy command to `npx wrangler deploy`.
4. Save and deploy. The site will be at `https://portal.ggkids-japan-428.workers.dev`.

After this, every merge to `main` deploys the site automatically.

## 2. Turn on teacher sign-in (Cloudflare Access)

The whole site stays public except `/teachers/`.

1. Go to **Zero Trust → Settings → Authentication** and add **Google** as a login method.
2. Go to **Zero Trust → Access → Applications → Add an application → Self-hosted**.
3. Name it `Portal – Teachers`. Add a public hostname:
   - Domain: `portal.ggkids-japan-428.workers.dev`
   - Path: `teachers`
4. Add a policy: **Allow**, Include → **Emails** → the GGkids Gmail address.
5. Save, then open `/teachers/` in a private window to check it asks you to sign in.

This is free up to 50 users. We're using one shared account, so we're well inside that.

## 3. Things to remember

- **Change the Gmail password when a teacher leaves.** Anyone who knows it can sign in.
- **The repo should be private.** The tracker links in `public/teachers/links.json` are protected on the live site, but anyone can read them on GitHub while the repo is public. Cloudflare still deploys from a private repo, and private repos are free on GitHub.
- Project pages (the games) live in their own repos and their own Workers. The portal only links to them.
