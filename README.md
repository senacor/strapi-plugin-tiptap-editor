<div align="center">
  <picture>
    <img src="https://raw.githubusercontent.com/senacor/strapi-plugin-tiptap-editor/main/assets/notum-tiptap-icon.png" height="250" alt="Notum Tiptap Plugin Logo"/>
  </picture>

  <h1>TipTap Editor Plugin for Strapi V5</h1>
  <p>by<br />
  <a href="https://notum.tech/?utm_source=strapi-plugin&utm_medium=github&utm_campaign=tiptap-readme">
    <img style="margin-top: 0.5rem" src="https://raw.githubusercontent.com/senacor/strapi-plugin-tiptap-editor/main/assets/notum-logo.svg" alt="Notum Technologies" />
  </a>
  </p>

  <p>
    A drop-in TipTap WYSIWYG editor for Strapi v5. <br />
    Rich text, tables, images, and more, configured in minutes.
  </p>

  <!-- Badges -->
  <p>
    <a
      href="https://github.com/senacor/strapi-plugin-tiptap-editor/graphs/contributors"
    >
      <img
        src="https://img.shields.io/github/contributors/senacor/strapi-plugin-tiptap-editor"
        alt="contributors"
      />
    </a>
    <a href="https://github.com/senacor/strapi-plugin-tiptap-editor/commits">
      <img
        src="https://img.shields.io/github/last-commit/senacor/strapi-plugin-tiptap-editor"
        alt="last update"
      />
    </a>
    <a href="https://github.com/senacor/strapi-plugin-tiptap-editor/issues/">
      <img
        src="https://img.shields.io/github/issues/senacor/strapi-plugin-tiptap-editor"
        alt="open issues"
      />
    </a>
    <a
      href="https://github.com/senacor/strapi-plugin-tiptap-editor/blob/main/LICENSE"
    >
      <img
        src="https://img.shields.io/github/license/senacor/strapi-plugin-tiptap-editor"
        alt="license"
      />
    </a>
    <a
      href="https://github.com/senacor/strapi-plugin-tiptap-editor/stargazers"
    >
      <img
        src="https://img.shields.io/github/stars/senacor/strapi-plugin-tiptap-editor"
        alt="stars"
      />
    </a>
  </p>

  <h4>
    <a href="https://github.com/senacor/strapi-plugin-tiptap-editor/issues/"
      >Report Bug or Request Feature</a
    >
  </h4>
</div>

<br />

<!-- Table of Contents -->

# Table of Contents

- [Table of Contents](#table-of-contents)
  - [About the Project](#about-the-project)
    - [Features](#features)
    - [Screenshots](#screenshots)
    - [Supported Versions](#supported-versions)
  - [Getting Started](#getting-started)
    - [Installation](#installation)
      - [1. Install the plugin via npm or yarn](#1-install-the-plugin-via-npm-or-yarn)
      - [2. Rebuild Strapi and test the plugin](#2-rebuild-strapi-and-test-the-plugin)
  - [Configuration](#configuration)
    - [Defining Presets](#defining-presets)
    - [Assigning a Preset to a Field](#assigning-a-preset-to-a-field)
    - [Multiple Presets](#multiple-presets)
  - [Placeholders](#placeholders)
    - [Registering a Provider](#registering-a-provider)
    - [Enabling Placeholders in a Preset](#enabling-placeholders-in-a-preset)
    - [Replacing Placeholders on the Frontend](#replacing-placeholders-on-the-frontend)
  - [Available Extensions](#available-extensions)
    - [Inline Formatting](#inline-formatting)
    - [Block Elements](#block-elements)
    - [Headings](#headings)
    - [Links](#links)
    - [Tables](#tables)
    - [Text Alignment](#text-alignment)
    - [Text Color \& Highlight Color](#text-color--highlight-color)
    - [Images](#images)
      - [Rendering images on the frontend](#rendering-images-on-the-frontend)
  - [Theme](#theme)
    - [Colors](#colors)
    - [Custom Stylesheet](#custom-stylesheet)
  - [Spellcheck](#spellcheck)
  - [Configuration Reference](#configuration-reference)
    - [Feature Values](#feature-values)
    - [Full Preset Example](#full-preset-example)
    - [Config Validation](#config-validation)
  - [🤝 Community](#-community)
    - [Maintained by Notum Technologies](#maintained-by-notum-technologies)
      - [Current maintainer](#current-maintainer)
      - [Contributors](#contributors)
    - [Contributing](#contributing)

<!-- About the Project -->

## About the Project

<!-- Features -->

### Features

- **Rich text editing** powered by [TipTap](https://tiptap.dev/) - a modern, extensible WYSIWYG editor built on ProseMirror
- **Headings** (H1–H6), **bold**, **italic**, **underline**, **strikethrough**
- **Ordered & unordered lists**, task lists
- **Links**, **tables**
- **Images** from Strapi Media Library with alt text editing and alignment
- **Code blocks** with syntax highlighting
- **Blockquotes**, **horizontal rules**
- Full **keyboard shortcut** support
- Seamless integration with Strapi's content management system

<!-- Screenshots -->

### Screenshots

<div align="center"> 
  <picture>
    <source srcset="https://raw.githubusercontent.com/senacor/strapi-plugin-tiptap-editor/main/assets/tiptap-plugin-dark.png" media="(prefers-color-scheme: dark)">
    <img src="https://raw.githubusercontent.com/senacor/strapi-plugin-tiptap-editor/main/assets/tiptap-plugin-light.png" alt="Strapi Plugin TipTap Editor Interface" />
  </picture>
</div>

<!-- Supported Versions -->

### Supported Versions

This plugin is compatible with Strapi `v5.x.x` and has been tested on Strapi `v5.34.0`. We expect it should also work on older version of Strapi V5.

| Plugin version | Strapi Version | Full Support |
| -------------- | -------------- | ------------ |
| 1.0.0          | 5.34.0         | ✅           |

<!-- Getting Started -->

## Getting Started

<!-- Installation -->

### Installation

#### 1. Install the plugin via npm or yarn

```bash
# NPM
npm i @senacor/strapi-plugin-tiptap-editor

# Yarn
yarn add @senacor/strapi-plugin-tiptap-editor

```

#### 2. Rebuild Strapi and test the plugin

```bash
  yarn build
  yarn start
```

## Configuration

The plugin uses a **preset** system. A preset is a named configuration that defines which editor tools are available. You define presets in your Strapi plugin config file, then assign them to individual fields via the Content-Type Builder.

### Defining Presets

Create or update the plugin configuration file at `config/plugins.ts` (or `config/plugins.js`):

```ts
// config/plugins.ts

export default () => ({
  'tiptap-editor': {
    config: {
      presets: {
        // Preset name -> feature configuration
        minimal: {
          bold: true,
          italic: true,
          link: true,
        },
      },
    },
  },
});
```

Only features explicitly set to `true` (or an options object) will appear in the toolbar. Any feature not listed, or set to `false`, will be hidden.

### Assigning a Preset to a Field

1. In the Strapi admin, open the **Content-Type Builder**.
2. Add or edit a field and choose the **Rich Text (Tiptap)** custom field type.
3. In the **Advanced Settings** tab, select a preset from the **Editor Preset** dropdown.
4. Save the content type.

The editor for that field will now show only the tools defined in the selected preset.

### Multiple Presets

You can define as many presets as you need. Different fields (even within the same content type) can use different presets:

```ts
// config/plugins.ts

export default () => ({
  'tiptap-editor': {
    config: {
      presets: {
        // A minimal preset for short-form content like titles or captions
        minimal: {
          bold: true,
          italic: true,
          underline: true,
        },

        // A standard preset for blog posts and articles
        standard: {
          bold: true,
          italic: true,
          underline: true,
          strike: true,
          heading: true,
          bulletList: true,
          orderedList: true,
          blockquote: true,
          link: true,
        },

        // A full preset with every feature enabled
        full: {
          bold: true,
          italic: true,
          underline: true,
          strike: true,
          code: true,
          codeBlock: true,
          heading: true,
          blockquote: true,
          bulletList: true,
          orderedList: true,
          link: true,
          table: true,
          textAlign: true,
          superscript: true,
          subscript: true,
          mediaLibrary: true,
        },
      },
    },
  },
});
```

## Placeholders

Placeholders are tokens like `{kennzahl:revenue}` that your frontend replaces with live values at render time. The editor lets authors insert them from a toolbar menu as non-editable chips instead of typing them by hand. The plugin knows nothing about where placeholders come from: your project registers one or more **providers**, and the menu offers whatever they return for the document currently being edited.

### Registering a Provider

Register providers in `src/admin/app.tsx`, inside `register(app)`, before any rich-text field mounts:

```ts
import { registerPlaceholderProvider } from '@senacor/strapi-plugin-tiptap-editor/strapi-admin';

registerPlaceholderProvider({
  id: 'kennzahl',
  label: 'Kennzahlen', // default menu group
  getItems: ({ values }) =>
    (values.kennzahlen as Array<{ name: string }> | undefined)?.flatMap(({ name }) => [
      { key: `kennzahl:${name}`, label: `${name} (Wert)` },
      { key: `kennzahl-datum:${name}`, label: `${name} (Datum)` },
    ]) ?? [],
});
```

- `getItems(ctx)` is synchronous and runs on every form change, so the menu always reflects unsaved edits. `ctx` holds `values` (the whole content-manager form), `fieldName` (the path of the rich-text field, useful inside components and dynamic zones) and `locale`.
- An item's `key` is the text between the braces in the output. It must be unique across providers and must not contain `{`, `}` or whitespace; invalid and duplicate keys are skipped. `label` and `group` only affect the menu.
- A provider that throws is logged and skipped. Registering an existing `id` replaces it.
- The same functions are available as `app.getPlugin('tiptap-editor').apis.placeholders.register` / `.list`.

### Enabling Placeholders in a Preset

```ts
presets: {
  article: {
    bold: true,
    placeholders: true, // or { providers: ['kennzahl'] } to offer only some providers
  },
},
```

The preset only controls the toolbar menu. The `placeholder` node is always part of the editor schema, so content written under another preset keeps its placeholders when saved. A placeholder whose key no provider offers any more (for example a deleted Kennzahl) is shown in red.

### Replacing Placeholders on the Frontend

The stored JSON contains `{ "type": "placeholder", "attrs": { "key": "kennzahl:revenue" } }`. Map that node in your renderer, for example with `@tiptap/static-renderer`:

```ts
nodeMapping: {
  placeholder: ({ node }) => lookupValue(node.attrs.key) ?? `{${node.attrs.key}}`,
},
```

When the content is rendered to HTML or plain text by Tiptap itself, a placeholder comes out as `{key}` (HTML: `<span data-type="placeholder" data-key="key">{key}</span>`), so an existing string-based replacer keeps working.

## Available Extensions

### Inline Formatting

| Key           | Description        | Toolbar      | Keyboard Shortcut      |
| ------------- | ------------------ | ------------ | ---------------------- |
| `bold`        | Bold text          | **B** button | `Ctrl/Cmd + B`         |
| `italic`      | Italic text        | _I_ button   | `Ctrl/Cmd + I`         |
| `underline`   | Underlined text    | **U** button | `Ctrl/Cmd + U`         |
| `strike`      | Strikethrough text | ~~S~~ button | `Ctrl/Cmd + Shift + S` |
| `code`        | Inline code        | `<>` button  | `Ctrl/Cmd + E`         |
| `superscript` | Superscript text   | x^2 button   | `Ctrl/Cmd + .`         |
| `subscript`   | Subscript text     | x_2 button   | `Ctrl/Cmd + ,`         |

**Usage:** Set to `true` to enable with defaults.

```ts
{
  bold: true,
  italic: true,
  underline: true,
  strike: true,
  code: true,
  superscript: true,
  subscript: true,
}
```

### Block Elements

| Key           | Description        | Toolbar                          |
| ------------- | ------------------ | -------------------------------- |
| `blockquote`  | Block quotes       | Quote button                     |
| `codeBlock`   | Fenced code blocks | (via keyboard or markdown input) |
| `bulletList`  | Unordered lists    | Bullet list button               |
| `orderedList` | Numbered lists     | Numbered list button             |

**Usage:** Set to `true` to enable.

```ts
{
  blockquote: true,
  codeBlock: true,
  bulletList: true,
  orderedList: true,
}
```

### Headings

| Key       | Description            | Toolbar                           |
| --------- | ---------------------- | --------------------------------- |
| `heading` | Heading levels (h1-h6) | Style dropdown; optional SEO tag and jump-link controls |

The heading extension provides a style selector for visual heading levels. The SEO tag selector is optional and lets content editors set the semantic HTML tag independently from the visual heading level. It is hidden by default and must be enabled explicitly with `seoTag: true` in the heading options.

**Simple usage** — enables all heading levels (h1-h6):

```ts
{
  heading: true,
}
```

This shows the heading style selector and hides the SEO tag and jump-link controls.

**Custom levels** — restrict which heading levels are available:

```ts
{
  // Only allow h1, h2, and h3 in the style dropdown
  heading: {
    levels: [1, 2, 3],
    seoTag: true,
    jumpLinks: true,
  },
}
```

The `levels` array accepts values from `1` to `6`. Set `seoTag: true` to show the SEO tag dropdown. Omit it or set it to `false` to hide that control. When shown, the SEO tag dropdown offers all six levels (h1-h6) regardless of the visual heading levels.

Existing presets that relied on the previously always-visible SEO tag selector must add `seoTag: true` inside their `heading` options to keep it available. Hiding the selector does not remove SEO tags already stored in heading content.

Set `jumpLinks: true` inside the `heading` options to enable heading anchor IDs and suggestions in the link dialog. Omit it or set it to `false` to hide those controls. Existing IDs remain in stored content when the controls are hidden, and manually entered `#id` links still work.

When enabled, select a heading and use the `#` toolbar button to add, edit, or remove its ID in a dialog. The ID must be unique within that editor field. Surrounding whitespace is trimmed, while spaces within the ID and a leading `#` are rejected. A heading with ID `details` can be linked with `#details`. Copying a heading within the same document clears the copied ID when it would be a duplicate.

The ID is stored as an optional `id` attribute on the heading node in Tiptap JSON. When rendering stored JSON on a frontend, extend the Heading extension to recognize that attribute so the output includes `id="details"`:

```ts
import Heading from '@tiptap/extension-heading';

const HeadingWithAnchor = Heading.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      id: { default: null },
    };
  },
});
```

Use `HeadingWithAnchor` in the frontend renderer's extension list in place of the default Heading extension. Existing content without IDs remains valid.

### Links

| Key    | Description | Toolbar                   |
| ------ | ----------- | ------------------------- |
| `link` | Hyperlinks  | Link button + link dialog |

Links open a dialog where editors can enter a URL. By default, links do not open on click in the editor (to allow editing).

When `heading.jumpLinks` is enabled and headings in the current editor field have anchor IDs, the link dialog suggests them by heading text and ID. Choosing one fills the URL with `#<id>`. Manual URLs, link editing, and link removal remain available. Renaming or removing an anchor does not rewrite existing links.

**Simple usage:**

```ts
{
  link: true,
}
```

**With options:**

```ts
{
  link: {
    openOnClick: true, // Open links on click in the editor (default: false)
    HTMLAttributes: {
      rel: 'noopener noreferrer',
      target: '_blank',
    },
  },
}
```

### Tables

| Key     | Description                    | Toolbar                            |
| ------- | ------------------------------ | ---------------------------------- |
| `table` | Insertable and editable tables | Table button + column/row controls |

Enables table insertion with controls for adding/removing columns and rows. Tables are resizable by default.

```ts
{
  table: true,
}
```

### Text Alignment

| Key         | Description             | Toolbar                              |
| ----------- | ----------------------- | ------------------------------------ |
| `textAlign` | Text alignment controls | Left, Center, Right, Justify buttons |

Enables all four alignment buttons (left, center, right, justify).

```ts
{
  textAlign: true,
}
```

### Text Color & Highlight Color

| Key              | Description                       | Toolbar                |
| ---------------- | --------------------------------- | ---------------------- |
| `textColor`      | Change the color of selected text | Font color picker      |
| `highlightColor` | Apply a background highlight      | Highlight color picker |

Both features use a color picker popover that displays the colors defined in the [theme configuration](#colors). If no colors are configured, the buttons will not appear.

```ts
{
  textColor: true,
  highlightColor: true,
}
```

### Images

| Key            | Description                      | Toolbar                                                   |
| -------------- | -------------------------------- | --------------------------------------------------------- |
| `mediaLibrary` | Images from Strapi Media Library | Image button + alt text popover + alignment + resize handle |

Enables image insertion from the Strapi Media Library. When enabled, the toolbar shows an image button that opens the Media Library picker. After selecting an image:

- The image appears in the editor at its natural size (constrained to editor width)
- Alt text is prefilled from the asset's `alternativeText` metadata
- Clicking a selected image opens a popover with:
  - Three **alignment** buttons (left, center, right)
  - **Width** and **Height** inputs (in pixels) for precise sizing
  - A **reset** button to restore the original dimensions
  - **Alt text** input and a **delete** button
- A **resize handle** (blue dot) appears at the bottom-right corner on hover — drag it to resize the image

The image stores the URL (`src`), Strapi asset ID (`data-asset-id`), alignment (`data-align`), and dimensions (`width`, `height`) in the Tiptap JSON output.

**Content safety:** If you remove `mediaLibrary` from a preset, existing images in content are preserved and rendered read-only — they are never silently deleted.

```ts
{
  mediaLibrary: true,
}
```

**Resize** is configured through the `resize` key inside `mediaLibrary`. The options match the standard `@tiptap/extension-image` `resize` configuration. When `resize` is omitted or set to `false`, the resize handle and dimension controls are hidden.

```ts
{
  mediaLibrary: {
    resize: {
      enabled: true,
      alwaysPreserveAspectRatio: true,
      minWidth: 50,
      minHeight: 50,
    },
  },
}
```

| Option                              | Default | Description                                           |
| ----------------------------------- | ------- | ----------------------------------------------------- |
| `resize`                            | _none_  | Set to `false` or omit to disable resize entirely     |
| `resize.enabled`                    | `true`  | Enable or disable resize when the object is present   |
| `resize.alwaysPreserveAspectRatio`  | `true`  | Lock aspect ratio when resizing or editing dimensions |
| `resize.minWidth`                   | `50`    | Minimum allowed width in pixels                       |
| `resize.minHeight`                  | `50`    | Minimum allowed height in pixels                      |

#### Rendering images on the frontend

The plugin stores content as **Tiptap/ProseMirror JSON**. The `width`, `height`, `src`, `alt`, and `title` attributes are standard and will render automatically with `@tiptap/extension-image`. However, the custom `data-align` and `data-asset-id` attributes require extending the Image extension on your frontend:

```ts
import { generateHTML } from '@tiptap/html';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';

// Extend with the custom attributes used by this plugin
const StrapiImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      'data-align': { default: null },
      'data-asset-id': { default: null },
    };
  },
});

// Convert the JSON from the Strapi API to HTML
const html = generateHTML(apiResponse.content, [
  StarterKit,
  StrapiImage,
  // ...other extensions you use
]);
```

Then add CSS for alignment on your frontend:

```css
img[data-align="center"] {
  display: block;
  margin-left: auto;
  margin-right: auto;
}

img[data-align="right"] {
  display: block;
  margin-left: auto;
  margin-right: 0;
}
```

## Theme

The `theme` key in the plugin config lets you define colors for the color pickers and inject custom CSS into the editor.

### Colors

Define a `colors` array to populate the text color and highlight color pickers. Each entry needs a `label` (shown as a tooltip) and a `color` value (hex, rgb, rgba, hsl, hsla, or CSS variable).

```ts
// config/plugins.ts

export default () => ({
  'tiptap-editor': {
    config: {
      theme: {
        colors: [
          { label: 'Black', color: '#000000' },
          { label: 'Dark gray', color: '#4A4A4A' },
          { label: 'Red', color: '#E53E3E' },
          { label: 'Orange', color: '#DD6B20' },
          { label: 'Blue', color: '#3182CE' },
          { label: 'Green', color: '#38A169' },
          { label: 'Brand primary', color: 'var(--color-primary)' },
        ],
      },
      presets: {
        blog: {
          bold: true,
          italic: true,
          textColor: true,
          highlightColor: true,
        },
      },
    },
  },
});
```

### Custom Stylesheet

You can inject custom CSS to style the editor content area. There are two options — use one or the other, not both.

**Option 1: `css`** — Inline CSS content (recommended for monorepos and production deployments)

Read the file at Strapi startup so the CSS is captured as a string. This works reliably across all environments (local dev, Docker, Azure Container Apps, etc.) because the file is resolved in your app's Node process at boot time.

```ts
// config/plugins.ts
import { readFileSync } from 'fs';

export default () => ({
  'tiptap-editor': {
    config: {
      theme: {
        css: readFileSync(require.resolve('@repo/design-system/strapi-styles.css'), 'utf-8'),
      },
    },
  },
});
```

**Option 2: `stylesheet`** — A URL the browser can fetch directly

Use this when the stylesheet is hosted at a known URL (CDN, public path, etc.).

```ts
// config/plugins.ts

export default () => ({
  'tiptap-editor': {
    config: {
      theme: {
        stylesheet: 'https://cdn.example.com/editor-styles.css',
      },
    },
  },
});
```

## Spellcheck

Browser spellchecking is disabled by default. Enable it per editor preset with `spellcheck: true`:

```ts
export default () => ({
  'tiptap-editor': {
    config: {
      presets: {
        article: {
          bold: true,
          spellcheck: true,
        },
      },
    },
  },
});
```

When enabled, the editor requests the browser's native spellchecking behavior. For localized Strapi content, the active article locale is used as the editor language (for example `de-DE` or `en-GB`). If no valid article locale is available, the browser uses its normal language fallback. Browser support and browser-level spellchecking settings remain authoritative.

Set `spellcheck: false`, omit the option, or use a preset without it to keep spellchecking disabled. The setting only affects the editor at runtime and does not add metadata to the stored TipTap JSON.

## Configuration Reference

### Feature Values

Each feature key in a preset accepts one of these values:

| Value           | Meaning                                                    |
| --------------- | ---------------------------------------------------------- |
| `true`          | Feature enabled with default options                       |
| `false`         | Feature explicitly disabled                                |
| _(key omitted)_ | Feature disabled (absent keys are treated as disabled)     |
| `{ ... }`       | Feature enabled with custom options (merged with defaults) |

### Full Preset Example

Here is a single preset with every available feature enabled and annotated:

```ts
// config/plugins.ts

export default () => ({
  'tiptap-editor': {
    config: {
      presets: {
        everything: {
          // Inline formatting
          bold: true,
          italic: true,
          underline: true,
          strike: true,
          code: true,
          superscript: true,
          subscript: true,

          // Block elements
          blockquote: true,
          codeBlock: true,
          bulletList: true,
          orderedList: true,

          // Headings — all levels, with optional SEO tags and jump links
          heading: {
            levels: [1, 2, 3, 4, 5, 6],
            seoTag: true,
            jumpLinks: true,
          },

          // Links — custom HTML attributes
          link: {
            HTMLAttributes: {
              rel: 'noopener noreferrer',
            },
          },

          // Tables
          table: true,

          // Text alignment (left, center, right, justify)
          textAlign: true,

          // Text and highlight colors (requires theme.colors)
          textColor: true,
          highlightColor: true,

          // Browser-native spellchecking using the active article locale
          spellcheck: true,

          // Images from Strapi Media Library with resize enabled
          mediaLibrary: {
            resize: { enabled: true },
          },
        },
      },
    },
  },
});
```

### Config Validation

The plugin validates your configuration at startup. If a preset contains an invalid feature key, Strapi will throw an error with a message listing the invalid keys and all allowed keys. This prevents typos from silently disabling features.

```ts
// This will throw an error at startup:
{
  presets: {
    blog: {
      bold: true,
      boldd: true,  // Typo! Not a valid feature key
    },
  },
}
```

## 🤝 Community

Fork of [notum-cz/strapi-plugin-tiptap-editor](https://github.com/notum-cz/strapi-plugin-tiptap-editor).
