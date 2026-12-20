# FocusRing

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/focus-ring/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { FocusRing } from './components/clever-fox/focus-ring/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Wrap a region of controls to give them a shared focus indicator. A two-tone outline appears immediately inside the focused control. Two light traces start on the edge nearest the previous target, travel in opposite directions and meet across the perimeter. Moving again puts the outline on the new target immediately.

[TD050 · Focus ring](https://transitions.dev/transitions/focus-ring/)

## Usage

FocusRing uses the native focus order and adds no tab stops.

```jsx
import { FocusRing } from './index.js'

export function Search() {
  return (
    <FocusRing as="form" role="search">
      <label>
        Station
        <input name="station" style={{ padding: 12 }} />
      </label>
      <button type="submit">Find trains</button>
    </FocusRing>
  )
}
```

## API

| Prop | Default | Behavior |
| --- | --- | --- |
| `as` | `div` | Wrapper element. Use `form` for a form or `span` for a single inline control. |
| `always` | `false` | By default the browser's `:focus-visible` determines when the ring appears. Enable for all focus events, including pointer focus. |
| `motion` | `true` | Set to false to omit both traveling highlights. The static outline remains. |
| `children` | — | Native or custom controls with their own accessible labels and keyboard behavior. |

The forwarded ref, class name and remaining attributes belong to the wrapper. Preserve its positioning context and allow room for the inset indicator inside each control. The decorative frame ignores pointer events. It uses the visible control's bounds and corner radius. Give a small or visually hidden input a larger visible target by marking an enclosing surface with `data-focus-ring-target`.

```jsx
<FocusRing>
  <label data-focus-ring-target="" style={{ display: 'block', padding: 12 }}>
    <input type="checkbox" name="alerts" /> Arrival alerts
  </label>
</FocusRing>
```

## Review

In **Demo**, Tab from From to To, then onto Reverse and Use route. Shift-Tab to retrace the route. Both inputs sit inside clipped containers. The outline stays inside their bounds during focus, scrolling and resize. Demo enables pointer focus for preview. **Keyboard** uses the browser's default focus-visible behavior. **Comparison** shows the same form with and without the wrapper.

The outline uses the theme focus and background tokens. Reduced motion omits the traces. Forced colors switches to the system highlight and canvas colors. The component leaves the underlying controls' own focus rules in place, so controls with an outer outline can show both inside and outside indicators. For accurate alignment, use rectangular controls within the wrapper's DOM subtree. Portaled controls and rotated targets are outside the supported geometry.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
