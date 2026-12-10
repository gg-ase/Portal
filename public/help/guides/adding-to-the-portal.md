# Adding to the portal

You can change what's on the portal in your browser on GitHub. You don't need to install anything. The live site updates by itself a minute or two after you save.

Everything is in the [Portal repository](https://github.com/ggkidsjapan-ASE/Portal). You'll need to be signed in to GitHub with an account that can edit the ggkidsjapan-ASE repos.

## Editing a file on GitHub

1. Open the file on GitHub (the links are in each section below).
2. Click the **pencil icon** (Edit this file) at the top right of the file.
3. Make your change.
4. Click **Commit changes…**, write a short note about what you changed, then click **Commit changes**.

<!-- TODO: add screenshots of the pencil icon and the Commit changes dialog. -->

> **Tip:** Copy an existing entry and change it, rather than typing a new one from scratch. Keep the quote marks, and put a comma between entries.

## Adding a project

Edit [`public/projects.json`](https://github.com/ggkidsjapan-ASE/Portal/blob/main/public/projects.json) and add an entry like this:

```
{
  "title": "Dungeon Delvers",
  "description": "One or two sentences about the project.",
  "url": "https://dungeon-divers.ggkids-japan-428.workers.dev/",
  "tags": ["Game", "Groups of 1–4"]
}
```

The QR code is made from the `url` automatically.

## Adding a tracker or resource

Edit [`public/teachers/links.json`](https://github.com/ggkidsjapan-ASE/Portal/blob/main/public/teachers/links.json). Links are grouped into sections. Add a link to a section, or copy a whole section to make a new one.

Before adding a tracker, check its sharing is set to **Restricted** in Google Sheets.

## Adding a guide

1. Write the guide as a new file in [`public/help/guides`](https://github.com/ggkidsjapan-ASE/Portal/tree/main/public/help/guides), ending in `.md`, for example `my-guide.md`. Use `#` for headings and `-` for bullet points.
2. Upload screenshots to `public/help/guides/images` and add them with a line like `![What the picture shows](images/my-screenshot.jpg)`.
3. Add the guide to [`public/help/guides.json`](https://github.com/ggkidsjapan-ASE/Portal/blob/main/public/help/guides.json). Its `id` must match the file name without `.md`.

## If something breaks

If a page says **Couldn't load…**, there's usually a missing comma or quote mark in the file you just edited. Open the file's history on GitHub to see what changed, fix it, and commit again.
