# Frontend Guide

Use this when you forget where something belongs.

## How the app starts

```text
index.html → main.tsx → App.tsx → page
```

- `index.html`: gives React a root element.
- `main.tsx`: loads fonts/CSS and mounts `App`.
- `App.tsx`: owns shared layout and routes.

## Structure

```text
src/
├── assets/       Images and icons
├── components/
│   ├── layout/   Shared application frame
│   └── ui/       Reusable UI pieces
├── features/     Code for one feature
├── pages/        Route-level pages
├── App.tsx       Routes and shared layout
├── index.css     Tailwind theme and recipes
└── main.tsx      React entry point
```

## Tailwind rules

Tailwind is the only styling system.

### Shared values

Put shared colors, fonts and text sizes in `index.css` under `@theme`.

```text
--color-page-bg → bg-page-bg
--font-title    → font-title
--text-body     → text-body
```

### Shared recipes

Use the existing short recipes:

```text
page-title      section-title    intro-text
button-text     label-text       field-input
focus-ring      page-layout      option-list
```

Create a recipe when the same meaningful style group repeats.

### One-off layout

Keep simple local layout in TSX:

```tsx
<div className="grid gap-4 sm:grid-cols-2">
```

### Shared components

Prefer:

```tsx
<Button>Save</Button>
<InputField label="Email" />
<Popup title="Messages" onClose={onClose}>...</Popup>
```

Do not repeat their long markup in feature files.
