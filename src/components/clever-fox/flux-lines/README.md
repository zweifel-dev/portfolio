# FluxLines

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/flux-lines/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { FluxLines } from './components/clever-fox/flux-lines/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

```jsx
import { FluxLines } from './index.js'

export function Header() {
  return <FluxLines speed={0.8}><button>Replay</button></FluxLines>
}
```

Two fans of luminous curves split around a spring-mounted eye. Highlights travel in opposite directions along the same geometry. Pointer and touch move the eye, focus opens it and activation widens it. A second activation builds on the current opening.

Pass `paused` to hold the current geometry. For continuous displays include a pause control outside the surface. `speed` scales ambient travel from 0 to 4. Set `interactive={false}` to ignore input. Reduced motion and `motion={false}` keep the printed lines and working foreground controls.

[RB178 Flux Lines](https://reactbits.dev/backgrounds/flux-lines)

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
