# Frontend Overview

Use this when you forget where something belongs or how to style it.

## How the app starts

```text
index.html → main.tsx → App.tsx → page
```

- `index.html` gives React a root element.
- `main.tsx` loads fonts and CSS, then mounts `App`.
- `App.tsx` owns shared layout and routes.

## Structure

```text
src/
├── assets/       Images and icons
├── components/
│   ├── layout/   Shared application frame
│   └── ui/       Reusable UI pieces
├── features/     Code for one product area
├── pages/        Route-level pages
├── App.tsx       Routes and shared layout
├── index.css     Tailwind theme and recipes
└── main.tsx      React entry point
```

## How the pieces fit together

```text
App → layout + pages
page → features + UI
feature → UI
layout → UI
```

## When you feel lost

Ask one question at a time.

- Screen with a URL, such as Home or Profile → `pages/`
- Code for users, messages or sessions → `features/`
- Reusable button, field or popup → `components/ui/`
- Navigation, header, sidebar or footer → `components/layout/`
- Image or icon → `assets/`
- Route → `App.tsx`
- Application startup code → `main.tsx`

Still unsure? Keep the code close to where it is used. It is okay to move it later.

Extract a component when:

- it is reused;
- it has one clear responsibility; or
- the current file is becoming difficult to understand.

Do not create a component only because some markup is small.

## Styling: start here

Choose the first option that fits:

- Button, field or popup → use a component from `components/ui/`.
- Title, page layout or repeated style → use an existing recipe.
- Small one-off layout → use Tailwind classes in the TSX.
- New project-wide color, font or text size → use `@theme` in `index.css`.

```tsx
// Shared component
<Button>Save</Button>

// Existing recipes
<main className="page-layout">
  <h1 className="page-title">Profile</h1>
</main>

// One-off Tailwind layout
<div className="grid gap-4 sm:grid-cols-2">
```

Existing recipes are in `index.css`:

```text
page-title    section-title    intro-text    page-layout
button-text   label-text       field-input   focus-ring   option-list
```

- Repeated meaningful style → add a recipe.
- One-off layout → keep it in the TSX.
- Shared color, font or text size → add it to `@theme` first.
- Do not put raw color values in TSX.

## Before committing

```bash
docker compose exec frontend pnpm format:check
docker compose exec frontend pnpm lint
docker compose exec frontend pnpm build
```
