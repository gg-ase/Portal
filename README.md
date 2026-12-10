# GGkids Portal

One place for our projects and teacher resources.

| Page | Who can open it | What's on it |
| --- | --- | --- |
| **Projects** (`/`) | Anyone with the link | Our games, each with a link and a QR code students can scan |
| **Teachers** (`/teachers/`) | Teachers, after signing in with the GGkids Gmail account | Assessment tracker links and other resources |

The portal is a plain website with no build step. Cloudflare serves the files in `public/`, and every merge to `main` updates the live site automatically.

## Adding or changing things

You only need to edit a JSON file, which you can do on GitHub in the browser.

**Add a project:** edit [`public/projects.json`](public/projects.json) and copy an existing entry:

```json
{
  "title": "Dungeon Delvers",
  "description": "One or two sentences about the project.",
  "url": "https://dungeon-divers.ggkids-japan-428.workers.dev/",
  "tags": ["Game", "Groups of 1–4"]
}
```

The QR code is made from `url` automatically.

**Add a tracker or resource:** edit [`public/teachers/links.json`](public/teachers/links.json). Links are grouped into sections, so you can add a link to an existing section or add a whole new section.

Remember the commas between entries. If a page shows "Couldn't load…", the JSON has a typo.

## Folder layout

```
public/
  index.html           Projects page
  projects.json        The list of projects
  teachers/
    index.html         Teachers page (behind sign-in)
    links.json         Tracker and resource links
  assets/
    style.css          Colours and layout
    portal.js          Builds the pages from the JSON files
  vendor/qrcode.mjs    QR code generator (MIT licence, Kazuhiko Arase)
  404.html             "Page not found"
wrangler.jsonc         Cloudflare settings
docs/                  Setup notes and guides
```

## Previewing on your computer

Open a terminal in this folder and run:

```
python3 -m http.server 8787 --directory public
```

Then go to http://localhost:8787. Sign-in only happens on the live site, so locally the Teachers page opens without it.

## Setup

See [docs/cloudflare-setup.md](docs/cloudflare-setup.md) for connecting the repo to Cloudflare and turning on teacher sign-in.
