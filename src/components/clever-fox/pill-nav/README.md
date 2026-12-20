# PillNav

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/pill-nav/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { PillNav } from './components/clever-fox/pill-nav/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Each label rolls around a horizontal axis on hover or keyboard focus. The selected route keeps a short underline as the raised plate banks toward its new position. A narrow reflection slides across the surface as the plate accelerates.

## Usage

```jsx
import { PillNav } from './index.js'

export function Sections({ path }) {
  return (
    <PillNav
      label="Sections"
      active={path}
      items={[
        { value: '/', label: 'Work', href: '/' },
        { value: '/about', label: 'About', href: '/about' },
      ]}
    />
  )
}
```

| Prop | Behavior |
| --- | --- |
| `label` | Accessible name for the navigation landmark. Defaults to Navigation. |
| `items` | Array of links with unique `value`, text `label` and native `href`. |
| `active`, `defaultActive` | Controlled or initial route. Uncontrolled navigation defaults to the first item. An unmatched controlled route hides the marker. |
| `onNavigate(value, event)` | Called on ordinary activation. A client router can prevent default navigation here. Modified clicks keep the browser's normal behavior. |
| `motion` | Pass false to skip the roll and place the marker immediately. Reduced motion and forced colors also skip travel. |
| `dir`, `className`, ref | Applied to the navigation element. |

## Review

In **Demo**, hover over Journal or Tab through the links. The current route stays put until activation. Choose Contact then Work before the plate settles. Reversals retain velocity and width. When space is tight, the navigation scrolls horizontally and follows the current link. Try **RightToLeft** for the opposite writing direction. **Comparison** uses plain links for the same task.

Use native Tab and Enter, or tap a route. Each link has a single accessible name and the current destination has `aria-current="page"`. The examples keep navigation local so the gallery stays in place.

## Gooey

Set `gooey` to true to split the highlight into seven droplets. Each retains a different velocity while the SVG mask blends nearby edges. A short move draws a soft bridge between neighbors. A longer jump separates the fastest droplets before the rest of the highlight collects at the link.

In **Gooey**, go from Work to Contact and immediately back to About. The underline identifies the current page throughout the motion. **GooeyComparison** pairs the treatment with plain links. Each instance scopes its own mask, filter and gradient IDs.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
