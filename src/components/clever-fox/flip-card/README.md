# FlipCard

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/flip-card/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { FlipCard } from './components/clever-fox/flip-card/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

A two-sided panel turns around its vertical axis. The paper edge becomes visible at the midpoint, the reflection crosses the surface and the panel settles against its stop. Catch it halfway through to reverse the turn.

```jsx
import { FlipCard } from './index.js'

export function Pass({ artwork, schedule }) {
  return <FlipCard front={artwork} back={schedule} backLabel="Show schedule" />
}
```

Both faces remain mounted so form values survive a turn. The larger side reserves the card's height. The hidden face becomes inert and hidden from assistive technology. Focus returns to the flip button when a focused face turns away. Reserve space at the lower right for the button's emblem. Keep each side's actionable content in native controls.

Use `defaultFlipped` for local state or `flipped` and `onFlippedChange(next)` for controlled behavior. `frontLabel` and `backLabel` name the actions that reveal each face. The ref points to the button. Class and style size the wrapper. Tap an empty area, press Enter or Space, or drag roughly 30% of the panel width. Right selects the back and Left the front. Escape cancels a drag.

The default `duration` is 620 ms. Reduced motion, forced colors and `motion={false}` select the destination directly. [RB141 Flip Card](https://reactbits.dev/micro/flip-card) covers press, drag and focus exclusion.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
