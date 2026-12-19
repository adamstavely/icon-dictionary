---
title: How to update this dictionary
---

# How to update this dictionary

Every entry in the dictionary comes from a small text file. To change what the site says, change the file, then check and publish it.

## Where everything lives

| What | File |
| --- | --- |
| One icon’s entry | `docs/icons/<name>.md`, for example `docs/icons/star.md` |
| The apps the dictionary covers | `docs/data/apps.yaml` |
| The “By shape” and “By task” groups | `docs/data/groups.yaml` |
| The icon shapes themselves | `docs/.vitepress/glyphs.json`, copied from the IMIN design system |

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
    used_to_mean: "High priority"
    now_find_it_under: "Priority marker"
    now_icon: chevron_up
---
```

| Field | What it is |
| --- | --- |
| `name` | What people call it. Shown as the card title. |
| `glyph` | The icon’s name in the IMIN design system (`<Icon name="star"/>`). |
| `shape` | Which “By shape” group it’s in. Must be an `id` from `groups.yaml`. |
| `task` | Which “By task” group it’s in. Must be an `id` from `groups.yaml`. |
| `definition` | What it means, in one or two plain sentences. |
| `use_it_to` | Finishes the sentence “I want to …”. Starts lower case. |
| `how_to_spot_it` | What it looks like, so people can tell it from look-alikes. |
| `apps` | `all`, or a list of app `id`s from `apps.yaml`, like `[imin, mcaap]`. |
| `not_to_be_confused_with` | Optional. Other icons, by file name, that look similar but mean something else. |
| `added` | Optional. The date the icon joined the dictionary, like `2026-12-08`. For 90 days after this date the icon shows under **New**. |
| `meaning_changes` | Optional. Apps where this icon used to mean something else. Each one adds a row to “What’s changing”, and the badge to the card for 90 days. |

## Add an icon

1. Copy an existing file in `docs/icons/` and rename it, for example `docs/icons/share.md`.
2. Fill in every field. Each IMIN icon can only have one entry: one meaning per icon.
3. Set `added` to today’s date, so people can find it under **New**. It drops out of New by itself after 90 days; you don’t need to remove the date.
4. Run the check (below).

## Record a meaning that’s changing

Add an entry under `meaning_changes` in the icon’s file:

- `app`: the app where it meant something else
- `changed`: the date the meaning changed, like `2026-12-01`
- `used_to_mean`: the old meaning, as people knew it
- `now_find_it_under`: where that old job lives now
- `now_icon`: the IMIN icon that does the old job now

The card shows the badge, and the icon appears under **Changed**, for 90 days after the latest `changed` date. After that the badge goes away by itself. The change stays on “What’s changing” and in the icon’s panel, so people can still look up an old meaning. Delete the entry only if you want it gone from the site completely.

## Add an app

Add it to `docs/data/apps.yaml` with a short `id` (lower case, no spaces) and its `name`. Then list its `id` in the `apps` field of each icon it uses.

## Update the icon shapes

When the IMIN design system adds or redraws icons, copy the shapes again:

```sh
npm run sync-glyphs -- ../bookish-octo-fiesta/icons.jsx
```

## Check your changes

```sh
npm run check
```

This lists any mistakes, such as an app that doesn’t exist, a look-alike with no file, an icon name IMIN doesn’t have, or two entries for the same icon. The site won’t build until they’re fixed.

## Preview and publish

```sh
npm install        # first time only
npm run dev        # preview at http://localhost:5173 while you edit
npm run build      # makes the finished site in docs/.vitepress/dist
```

Changes to the `main` branch publish themselves: GitHub checks the dictionary, builds the site and puts it on GitHub Pages. If the check finds a mistake, nothing is published and the run shows what to fix. A pull request runs the same check, so mistakes show up before they are merged.

To host it somewhere else, publish the `docs/.vitepress/dist` folder to any static web host. If the site lives under a sub-path, build with `BASE=/that-path/ npm run build`.

## Report a mismatch

If an app shows an icon with a different meaning from this dictionary, open an issue in this repository (the **Report a mismatch** button does this): say which app, which screen, the icon, and what it did there. To send these reports somewhere else, change `reportUrl` in `docs/.vitepress/config.mjs`.
