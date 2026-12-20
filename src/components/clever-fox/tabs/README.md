# Tabs

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/tabs/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { Tabs } from './components/clever-fox/tabs/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

A glass plate tips toward its destination. Two narrow rails follow at different speeds and line up under the selected label. Reverse direction mid-slide and each part turns from its current position. The associated panel is available immediately.

## Usage

```jsx
import { Tabs } from './index.js'

export function Review({ notes, revisions }) {
  return (
    <Tabs
      label="Review"
      items={[
        { value: 'notes', label: 'Notes', panel: notes },
        { value: 'history', label: 'Revision history', panel: revisions },
      ]}
    />
  )
}
```

| Prop | Behavior |
| --- | --- |
| `label` | Accessible name for the horizontal tab list. Defaults to Sections. |
| `items` | Array of objects with a unique stable string `value`, short `label`, React `panel` and optional `disabled`. |
| `value`, `defaultValue` | Controlled or initial selection. If unavailable, the first enabled item is shown. Without enabled items all panels remain hidden. |
| `onChange(value)` | Receives a newly requested value. For controlled use, update the parent selection here. |
| `dir` | Inherits the surrounding writing direction by default. Supply `rtl` for a right-to-left layout. |
| `motion` | Defaults to true. Pass false for immediate alignment. Reduced motion and forced colors disable animated travel. |
| `className`, ref | Applied to the outer container. |

## Navigation

Tab enters the list at its selection. Left and Right follow the visual order, skip disabled items and wrap at the ends. Home and End select the first and last enabled items. Tab again to reach the panel. Every tab references its own panel and the panel takes its name from the tab. Inactive panels stay mounted and retain local edits.

The list scrolls horizontally when labels need more room. A resize observer remeasures all tab widths, so changing an earlier label can shift the active plate without changing selection.

## Review

In **Demo**, press End then Home before the two rails arrive. Open **Sizing**, expand the middle label and narrow the viewport. **RightToLeft** skips the disabled middle item. Compare the same chart with plain buttons in **Comparison**.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
