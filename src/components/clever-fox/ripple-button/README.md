# RippleButton

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/ripple-button/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { RippleButton } from './components/clever-fox/ripple-button/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

A press sends two bright fronts across the surface. Each burst has its own origin and lifetime. Tap alternating edges and watch the waves cross without restarting each other. The distance to the farthest corner determines the final radius.

## Usage

```jsx
import { RippleButton } from './index.js'

export function Transmit({ send }) {
  return <RippleButton onClick={send} duration={760}>Send a pulse</RippleButton>
}
```

## Interaction

Pointer input starts at the contact point on press. Space, Enter and virtual clicks originate at the center. The wave acknowledges contact. The native click handler owns activation, so a press that ends outside the button can be cancelled.

All Button props apply, including ref, size, emphasis, pending and disabled. The duration is in milliseconds and defaults to 760. Set it to zero for a still surface. Set `--fox-ripple-ink` on the button to tint the wave. The label stays above both wavefronts. Reduced motion keeps the pressed color and skips the wave. Forced colors retain the system face and focus ring.

The effect uses the Web Animations API and the native Button component. It needs no animation package. If animation support is absent, the button still fires. A maximum of ten simultaneous bursts is retained.

[MU050 brief](https://magicui.design/docs/components/ripple-button)

## Installed source

This component shares `button` with other components in this folder. Keep those sibling folders alongside this one.

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
