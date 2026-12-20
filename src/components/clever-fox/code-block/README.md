# CodeBlock

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/code-block/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { CodeBlock } from './components/clever-fox/code-block/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

A language-labelled, horizontally scrollable snippet. When the browser confirms a copy, translucent strips lift from the visible rows, fold and converge on the copy control. Original text and selection remain in place.

## Usage

```jsx
import { CodeBlock } from './index.js'

export function Example({ source }) {
  return (
    <CodeBlock
      code={source}
      language="JavaScript"
      highlightLines={[2, 3]}
    />
  )
}
```

| Prop | Behavior |
| --- | --- |
| `code` | Plain string. Empty snippets disable the copy button. |
| `language` | Visible language and code metadata. Defaults to Text. JavaScript, TypeScript, JSX, TSX and JSON receive basic line-local token coloring. |
| `label` | Accessible name of the keyboard-scrollable region. Defaults to Code snippet. |
| `highlightLines` | Array of one-based line numbers. Missing rows are ignored. |
| `onCopied(text)`, `onCopyError(error)` | Report success or failure from ClipboardButton. |
| `motion` | Set false to disable motion. Reduced motion and forced colors also skip the folding strips. |
| `className`, ref | Applied to the outer block. |

## Review

In **Demo**, scroll horizontally and copy. The ClipboardButton writes the original string with its whitespace and line endings. The line numbers stay out of the copied value. Tab into the region and use the arrow keys to scroll. **Multiline** includes blank rows. **Comparison** pairs a plain snippet and button with the same operation.

The Clipboard API requires a secure context. If permission is denied or the API is unavailable, the copy control announces a failure and permits retry. The source remains selectable. Token coloring is a small visual aid for common literals and keywords. It does not parse or run the snippet.

## Installed source

This component shares `button`, `clipboard-button` with other components in this folder. Keep those sibling folders alongside this one.

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
