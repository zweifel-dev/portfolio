# Accordion

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/accordion/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { Accordion } from './components/clever-fox/accordion/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Expand questions one at a time or keep several answers open. A pleated bookmark below each arrow unfolds with the answer. Six hinged faces catch alternating light as their depth changes. The panel, arrow and pleats reverse together, even when an answer resizes midway.

## Usage

```jsx
import { Accordion } from './index.js'

export function TrailGuide() {
  return (
    <Accordion
      headingLevel={2}
      defaultOpen="trail"
      items={[
        { id: 'trail', question: 'Which trail?', answer: 'Take the east trail.' },
        { id: 'hours', question: 'When does it open?', answer: 'At sunrise.' },
      ]}
    />
  )
}
```

| Prop | Behavior |
| --- | --- |
| `items` | Array of objects with a unique, stable `id`, a `question`, an `answer` and optional `disabled`. The question labels a native button. Put links and other controls inside the answer. Defaults to an empty list. |
| `defaultOpen`, `open` | Supply an initial selection or a controlled selection as an ID or array of IDs. Use `[]` to close every panel. Defaults to closed. |
| `multiple` | Allow several open panels. Otherwise the first available ID wins. |
| `onOpenChange(ids)` | Receives an array of proposed open IDs, including in single mode. |
| `headingLevel` | Match the page hierarchy with a heading level from 1 through 6. Defaults to 3. |
| `motion` | Set to false to settle immediately. The system reduced motion preference also skips the transition. |

The ref, class name and native attributes apply to the outer div. Fox UI tokens set surface, type, accent and focus colors. The browser's ResizeObserver tracks the natural answer height. The fallback measures on disclosure and window resize. No optional dependencies are required.

## Interaction and review

Tab moves through enabled headings and controls inside open answers. Enter and Space toggle the focused heading. Up and Down wrap between enabled headings. Home and End jump to the first and last. When a parent collapses an answer containing focus, focus returns to its heading. Closed content stays mounted and leaves the tab order immediately.

In **Demo**, activate Show directions. The arrow tips and the bookmark pleats briefly as the answer grows. Collapse the answer, then press Space before the folds close. Try **Multiple** to keep answers open side by side in the list. **Comparison** presents the same questions using native details elements.

The [UP024 accordion](https://uipeak.github.io/ui/index.html#accordion), [RU012 FAQ](https://rareui.com/components/faq) and [TD026 disclosure motion](https://transitions.dev/transitions/accordion/) briefs share this implementation. FoldList remains available as a separate prototype.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
