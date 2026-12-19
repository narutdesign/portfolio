# React + TypeScript + Vite

## V8 case-study template

The `/v8/work/:slug` pages use the project content in `src/data/content.ts` and
the image galleries in `src/v8/cases.ts`. The header sits on a soft
violet/ember glow. It shows a pill back link, the title and subtitle, and a
frosted details card. The card lists company, year, and role, plus focus areas
as outlined pills. The reading order is hero, challenge, impact, features, and
learnings. Sections meet on flat, full-width seams. Challenge, impact,
features, and learnings share one label/content grid and a reading-focused type
scale. Text columns stack on smaller screens.

Scrolling follows the landing page, with pieces converging as they enter
the view. Section labels and feature copy slide in from the left. Paired
metrics and images travel in from opposite sides and meet in the middle.
Media opens out of a smaller frame while the picture settles inside it, and
the details, quote, learnings, and next-project cards grow into place. The
Challenge and Learnings labels hold in place beside their content on wide
screens. From 1200px, each feature's title and copy stay pinned on the
left while its media scrolls past on the right. Below that, features stack
with full-width media. Reduced-motion settings show everything immediately.

Metrics are frosted cards with a warm-to-violet gradient hairline and plain
values. Impact sits on a glowing dark ground. Quotes, press, and learnings sit
in frosted cards. Media keeps soft corners without shadows, and a single rule
separates feature entries.

The next-project link is a frosted card split evenly between copy (title,
summary, arrow) and its hero image, which stacks above the copy on small
screens. Case studies use `<Contact compact />` for a short contact strip
with pill links; the landing page keeps the full-size contact section.

Projects without a gallery in `cases.ts` (the flagship and personal
projects) render a dummy case study from `src/v8/placeholderCase.ts`. It
fills every module with placeholder copy and images so the full template is
visible until the real write-up lands. Adding the slug to `caseMedia` and
writing its content switches the real page on.

Each project can optionally define `caseStudy.challenge` and `caseStudy.impact`.
Both accept a `heading`, `body` paragraphs, `metrics` (`value` and `label`),
an `image` (`src`, meaningful `alt`, optional `caption`), a `quote` (`text` and
`author`), and `press` entries (`publication`, `title`, `href`, optional `excerpt`).
Use the challenge image for a real screenshot of the previous experience;
do not substitute the proposed design or invent evidence.

Without overrides, the challenge uses `intro`, impact uses `metrics` and
`quote`, features use `sections`, and learnings use `learnt`. Empty optional
sections are omitted. An explicit empty array
or `quote: null` suppresses inherited impact evidence. Keep estimated outcomes
clearly labelled. Case-study styling uses Fluent UI tokens and `makeStyles`,
with a scoped theme that shares the landing page's palette and typography.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
