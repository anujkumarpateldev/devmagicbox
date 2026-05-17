# DEV Magic Box — Markdown Viewer & Editor

## Overview

DEV Magic Box is a browser-based single-page application that lets users upload `.md` files, render them with rich formatting, and edit them with a live side-by-side preview — all without a backend.

---

## Project Structure

```
sdtoolkit/
├── agent/
│   └── architecture.md       # This file — project design document
├── public/
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── Editor.tsx         # CodeMirror-based markdown editor (left pane)
│   │   ├── Preview.tsx        # Rendered markdown output (right pane)
│   │   ├── Toolbar.tsx        # Upload, download, clear buttons
│   │   └── SplitPane.tsx      # Resizable left/right layout
│   ├── hooks/
│   │   └── useMarkdown.ts     # State: raw markdown string + file metadata
│   ├── App.tsx                # Root component — wires panes together
│   ├── main.tsx               # Vite entry point
│   └── index.css              # Global styles (Tailwind)
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Architecture

### Pattern: Client-Only SPA

No server. All processing happens in the browser.

```
┌─────────────────────────────────────────────────────┐
│                      Browser                        │
│                                                     │
│  ┌──────────────┐        ┌──────────────────────┐  │
│  │  Editor Pane │        │    Preview Pane       │  │
│  │  (CodeMirror)│──────► │  (react-markdown)     │  │
│  │              │  text  │  + syntax highlight   │  │
│  └──────────────┘        └──────────────────────┘  │
│         ▲                                           │
│         │  FileReader API                           │
│  ┌──────┴──────┐                                   │
│  │  File Input │  (.md upload)                     │
│  └─────────────┘                                   │
│                                                     │
│  State: { markdown: string, filename: string }      │
└─────────────────────────────────────────────────────┘
```

### Data Flow

1. **Upload** — User selects a `.md` file → `FileReader.readAsText()` loads it into state.
2. **Edit** — User types in the editor → state updates on every keystroke.
3. **Preview** — Preview pane re-renders whenever state changes (reactive).
4. **Download** — Current state is serialized to a `Blob` and downloaded via a temp `<a>` tag.

---

## Technology Stack

| Concern            | Technology                        | Reason                              |
|--------------------|-----------------------------------|-------------------------------------|
| Framework          | React 18 + TypeScript             | Component model, strong typing      |
| Build tool         | Vite                              | Fast HMR, zero-config               |
| Markdown render    | `react-markdown` + `remark-gfm`   | GFM tables, strikethrough, task lists |
| Syntax highlight   | `rehype-highlight`                | Code blocks with language detection |
| Editor             | `CodeMirror 6`                    | Line numbers, undo/redo, MD syntax  |
| Split layout       | `react-split`                     | Draggable divider between panes     |
| Styling            | Tailwind CSS                      | Utility-first, no CSS files needed  |
| File I/O           | Native `FileReader` + `Blob` API  | No dependencies, works offline      |

---

## Key Components

### `useMarkdown.ts`
Central state hook. Exposes:
- `markdown` — current raw text
- `setMarkdown(text)` — update from editor
- `loadFile(file: File)` — reads a `.md` file into state
- `downloadFile()` — triggers browser download of current state

### `Editor.tsx`
- Wraps CodeMirror 6 with Markdown language support
- Controlled by `markdown` state, calls `setMarkdown` on change
- Monospace font, line numbers, optional word-wrap

### `Preview.tsx`
- Renders `markdown` string via `<ReactMarkdown>` with GFM and highlight plugins
- Styled with Tailwind `prose` class (typography plugin) for readable output

### `Toolbar.tsx`
- Upload button → triggers hidden `<input type="file" accept=".md">`
- Download button → calls `downloadFile()`
- Filename display, character/word count

### `SplitPane.tsx`
- Horizontal 50/50 split, draggable divider
- Collapses to single-pane (editor or preview only) on mobile

---

## Planned Features

- [ ] Dark mode toggle
- [ ] Table of contents sidebar (auto-generated from headings)
- [ ] Scroll sync between editor and preview
- [ ] Drag-and-drop file upload
- [ ] Local storage persistence (auto-save)
- [ ] Export to HTML / PDF

---

## Non-Goals

- No user accounts or authentication
- No cloud file storage (client-only)
- No real-time collaboration

---

## Getting Started (once scaffolded)

```bash
cd sdtoolkit
npm install
npm run dev        # http://localhost:5173
npm run build      # production bundle → dist/
```
