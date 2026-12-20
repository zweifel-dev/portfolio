# DisclosurePanel

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/disclosure-panel/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { DisclosurePanel } from './components/clever-fox/disclosure-panel/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

The latch makes a quarter turn and releases a tray from the edge below the trigger. A bright band passes over the surface as it catches the light. The top edge stays pinned. Press again partway through to reverse the hinge and the traveling reflection.

## Usage

```jsx
import { DisclosurePanel } from './index.js'

export function Delivery() {
  return (
    <DisclosurePanel label="Delivery options" summary="Standard">
      <label><input type="checkbox" /> Request a signature</label>
    </DisclosurePanel>
  )
}
```

Give the button a `label` and optional noninteractive `summary`. Use `defaultOpen` for initial local state or `open` and `onOpenChange(next, event)` for controlled state. The forwarded ref points to the native trigger. `disabled` disables requests. Other native attributes go to the wrapper. No optional dependencies are required.

Click, tap, Enter or Space toggle the panel. Tab reaches its controls once open. Escape requests closure. Closing restores focus to the trigger when a descendant had focus. The collapsed region becomes inert and hidden from assistive technology immediately. Children remain mounted, preserving field edits. Reduced motion, forced colors and `motion={false}` skip the 490 ms transition.

In Demo, interrupt the opening, reopen and choose Balance at 50%. Close and check the new reading on the trigger. Comparison uses instant changes.

[TD008 Panel reveal](https://transitions.dev/transitions/panel-reveal/) covers anchored motion and keyboard exclusion.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
