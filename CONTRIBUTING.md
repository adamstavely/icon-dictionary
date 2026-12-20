# How to update Iconary

Every entry in the dictionary comes from a small text file. To change what the site says, change the file, then check it.

## Where everything lives

| What | File |
| --- | --- |
| One icon’s entry | `docs/icons/<name>.md`, for example `docs/icons/star.md` |
| The apps the dictionary covers | `docs/data/apps.yaml` |
| The “By shape” and “By task” groups | `docs/data/groups.yaml` |
| The icon shapes themselves | [Lucide](https://lucide.dev/icons), from the `lucide` package |
| The signed-in person shown in the header | `user` in `docs/.vitepress/config.mjs` (a placeholder until SSO is hooked up) |

The file name is how the site refers to the icon: a link to `docs/icons/star.md` is `/?icon=star`, and look-alikes are listed by file name.

## Edit an icon

Open its file and change the text between the two `---` lines:

```yaml
---
name: "Favorite"
glyph: star
shape: marks
task: keep-track
definition: "Adds it to your favorites so it’s one click away. Only you see your favorites."
use_it_to: "find it again quickly"
how_to_spot_it: "Five points. Fills in gold when on."
apps: all
not_to_be_confused_with: [bookmark, flag, pin]
meaning_changes:
  - app: mcaap
    changed: 2026-12-10
    used_to_mean: "High priority"
    now_find_it_under: "Priority marker"
    now_icon: chevron-up
---
```

| Field | What it is |
| --- | --- |
| `name` | What people call it. Shown as the card title. |
| `glyph` | The icon’s Lucide name, as on [lucide.dev/icons](https://lucide.dev/icons), such as `star` or `circle-check`. |
| `shape` | Which “By shape” group it’s in. Must be an `id` from `groups.yaml`. |
| `task` | Which “By task” group it’s in. Must be an `id` from `groups.yaml`. |
| `definition` | What it means, in one or two plain sentences. |
| `use_it_to` | Finishes the sentence “I want to …”. Starts lower case. |
| `how_to_spot_it` | What it looks like, so people can tell it from look-alikes. |
| `apps` | `all`, or a list of app `id`s from `apps.yaml`, like `[imin, mcaap]`. |
| `not_to_be_confused_with` | Optional. Other icons, by file name, that look similar but mean something else. |
| `added` | Optional. The date the icon joined the dictionary, like `2026-12-08`. For 90 days after this date the icon shows under **New**. |
| `variants` | Optional. Other forms of the icon people come across, shown in its panel under “Other ways you’ll see it”. See below. |
| `meaning_changes` | Optional. Apps where this icon used to mean something else. Each one adds a row to “What’s changing”, and the badge to the card for 90 days. |

## Add an icon

1. Copy an existing file in `docs/icons/` and rename it, for example `docs/icons/share.md`.
2. Fill in every field. Each Lucide icon can only have one entry: one meaning per icon.
3. Set `added` to today’s date, so people can find it under **New**. It drops out of New by itself after 90 days; you don’t need to remove the date.
4. Run the check (below).

## Record a meaning that’s changing

Add an entry under `meaning_changes` in the icon’s file:

- `app`: the app where it meant something else
- `changed`: the date the meaning changed, like `2026-12-01`
- `used_to_mean`: the old meaning, as people knew it
- `now_find_it_under`: the name of the icon that does that old job now. Only needed when that icon has no entry of its own; when it has one, Iconary uses that entry's name
- `now_icon`: the Lucide name of the icon that does the old job now

The card shows the badge, and the icon appears under **Changed**, for 90 days after the latest `changed` date. After that the badge goes away by itself. The change stays on “What’s changing” and in the icon’s panel, so people can still look up an old meaning. Delete the entry only if you want it gone from the site completely.

## Add an app

Add it to `docs/data/apps.yaml` with a short `id` (lower case, no spaces) and its `name`. Then list its `id` in the `apps` field of each icon it uses. Give it a `url` too, and the app picker in the header links to it.

## Show the other ways people see an icon

The panel always shows the usual outline. Under `variants`, list any other form the apps use, with when it appears:

```yaml
variants:
  - label: "Filled"
    filled: true
    seen_when: "It’s in your favorites."
  - label: "Crossed out"
    icon: bell-off
    seen_when: "Notifications are muted."
```

- `label`: what to call this form
- `filled: true`: the same icon, filled in. Use it only for shapes with nothing drawn inside them (a star, a flag), or the detail disappears.
- `icon`: or another Lucide icon that’s a version of this one, such as `bell-dot`, `eye-off` or `lock-open`
- `seen_when`: when people see it this way

## Update the icon shapes

The shapes come from the `lucide` package. To pick up new or redrawn icons, update it with `npm install lucide@latest`, then run the check: it flags any icon name Lucide no longer has.

## Check your changes

```sh
npm run check
```

This lists any mistakes, such as an app that doesn’t exist, a look-alike with no file, an icon name Lucide doesn’t have, or two entries for the same icon. The site won’t build until they’re fixed.

## Preview and build

The header uses Trenchcoat, which is on GitHub Packages, so installing needs a GitHub token that can read packages. With the GitHub CLI signed in:

```sh
GITHUB_PACKAGES_TOKEN=$(gh auth token) npm install   # first time, and after package changes
npm run dev        # preview at http://localhost:5173 while you edit
npm run build      # makes the finished site in docs/.vitepress/dist
```

Publishing is switched off for now. The repository has a GitHub workflow (`.github/workflows/pages.yml`) that checks the dictionary, builds the site and puts it on GitHub Pages, but it is disabled in the repository's Actions settings. Turn it back on there when the site should go live.

To host it somewhere else, publish the `docs/.vitepress/dist` folder to any static web host. If the site lives under a sub-path, build with `BASE=/that-path/ npm run build`.

## Report a mismatch

If an app shows an icon with a different meaning from this dictionary, open an issue in this repository (the **Report a mismatch** button does this): say which app, which screen, the icon, and what it did there. To send these reports somewhere else, change `reportUrl` in `docs/.vitepress/config.mjs`.
