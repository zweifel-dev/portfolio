# GridPlane

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/grid-plane/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { GridPlane } from './components/clever-fox/grid-plane/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

```jsx
import { GridPlane } from './index.js'

export function Backdrop() {
  return <GridPlane />
}
```

Steer with a pointer or arrow keys and activate with a tap or Space. Pass noninteractive children as an overlay. Pause freezes the field. Set `defaultPaused` to start still. Hidden tabs and offscreen instances stop the clock. Reduced motion, forced colors and `motion={false}` keep immediate placement.

A connected wire mesh catches intermittent points of light. Move to raise the nearest intersections and activate to send a pulse across the surface. The still view keeps the mesh flat and stops automatic illumination. Set `size` between 20 and 100 for the interval between wires in the 800 by 500 raster.

[AB001 Background Grid](https://ui.aceternity.com/blocks/backgrounds/background-grid-with-dots-and-animations)

## Flicker

`<GridPlane variant="flicker" size={32} density={.2} cadence={1400}/>` samples a different set of squares on each beat. Set `density` between 0 and 1 to choose the fraction of lit squares. The interval `cadence` is in milliseconds from 500 through 5000. Shutters crossfade in staggered groups. Pointer highlights temporarily add to the chosen set. The still mode holds the first sample.

[MU051 Flickering Grid](https://magicui.design/docs/components/flickering-grid)

## Pattern

```jsx
<GridPlane variant="pattern" size={54} stroke="#45446e" strokeWidth={1.75}
 cells={[[-1,0],[0,-1],[1,0],[0,1]]} />
```

Pass ordered integer offsets from the center. Positive x goes right and positive y goes down. A repeating lift travels through the cells in array order. `size` sets their pitch. `stroke` accepts a CSS color and `strokeWidth` a width of 0.5 to 6 raster pixels. Tap to lift the surrounding keys. Static mode keeps the colors without relief.

[MU052 Animated Grid Pattern](https://magicui.design/docs/components/animated-grid-pattern)

## Wall

`<GridPlane variant="wall" size={88} />` pans a wall of engraved tiles on a tilted plane. Each face, side and line of artwork is projected through the same camera. The nearest tile catches the light and rises above its neighbors. Tap to push a wave through the surrounding tiles. Use a size from 62 to 100. Reduced motion keeps manual selection with a stationary camera and no lift.

[RB236 Grid Motion](https://reactbits.dev/backgrounds/grid-motion)

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
