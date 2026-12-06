# Assets

Static brand imagery that components reference by URL (`/assets/...`).

- `logo/` — app logo (wordmark, icon mark, favicon source)
- `avatars/` — avatar images (user profile, team, mascot)

Fonts, lucide icons and design tokens live in `src/` — only binary/image
assets belong here. Files referenced from `public/` are served at the site
root, e.g. `public/assets/logo/unibridge-logo.png` → `/assets/logo/unibridge-logo.png`.
