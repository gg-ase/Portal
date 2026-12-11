# Cloudflare setup

You only do this once. Screenshots will be added to these steps.

## 1. Deploy the portal

1. In the Cloudflare dashboard, go to **Workers & Pages → Create application**, then choose **GitHub**.
2. Pick **gg-ase/Portal**. If it isn't listed, update the Cloudflare GitHub app's access on the gg-ase organisation in GitHub to include the Portal repo.
3. Check the settings:
   - **Project name:** `portal`. This must match `name` in `wrangler.jsonc`, or the deploy fails.
   - **Build command:** leave it empty.
   - **Deploy command:** `npx wrangler deploy` (the default).
   - **Root directory:** leave it empty.
4. Click **Save and Deploy**. The site will be at `https://portal.ggkids-japan-428.workers.dev`.

After this, every merge to `main` deploys the site automatically.

## 2. Turn on teacher sign-in (Cloudflare Access)

Only `/teachers/` needs sign-in. Projects and Help stay open.

### Choose a login method

Go to **Zero Trust → Settings → Authentication → Login methods**.

- **One-time PIN** is the simplest. Teachers type the GGkids Gmail address and Cloudflare emails a code to it. There's nothing else to set up.
- **Google** lets teachers click "Sign in with Google", but it needs a Google Cloud OAuth app set up first.

### Protect the Teachers page

1. Go to **Zero Trust → Access → Applications** (some dashboards call it **Access controls**), then **Add an application → Self-hosted**.
2. Name it `Portal – Teachers`.
3. Add a public hostname:
   - **Subdomain / Domain:** `portal.ggkids-japan-428.workers.dev`
   - **Path:** `teachers/*`
4. Add a policy: **Allow**, Include → **Emails** → the GGkids Gmail address.
5. Choose the login method from above and save.
6. Open `/teachers/` in a private window to check it asks you to sign in. Also check that `/` and `/help/` open without signing in.

**If the Domain box won't accept the workers.dev address:** go to **Workers & Pages → portal → Settings → Domains & Routes**, and turn on **Cloudflare Access** for workers.dev. That protects the whole portal. Then open the new application under **Zero Trust → Access → Applications** and change its path to `teachers/*`. If it won't take a path, keep the whole portal protected. Students don't need the portal itself, because they open games from the QR codes teachers show.

This is free up to 50 users. We use one shared account, so we're well inside that.

## 3. Things to remember

- **Change the Gmail password when a teacher leaves.** Anyone who knows it can sign in.
- **Keep every tracker's sharing set to Restricted** in Google Sheets. Sign-in protects the links on the portal, not the sheets themselves.
- **The repo is public,** so anyone can read the tracker links on GitHub. That's safe only while the sheets are Restricted. Making the repo private removes the risk. Private repos are free on GitHub, and Cloudflare still deploys from them.
- Project pages (the games) live in their own repos and their own Workers. The portal only links to them.
