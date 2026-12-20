# Iconary

Iconary is a VitePress site that tells people what every icon in our apps means, where it's used, and which look-alikes mean something else. It's styled with the IMIN design system, its header is Trenchcoat's Header Nav, and its icons are Lucide.

```sh
GITHUB_PACKAGES_TOKEN=$(gh auth token) npm install
npm run dev      # preview while editing
npm run check    # find mistakes in the entries
npm run build    # build the site into docs/.vitepress/dist
```

Each icon is one file in `docs/icons/`. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to edit entries, record meaning changes, add apps, list an icon's variants and update the icon shapes.

The sample apps and meaning changes are placeholders until the interface inventory has real data.
